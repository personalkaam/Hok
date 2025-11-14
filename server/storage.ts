import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, desc, gte, sql } from "drizzle-orm";
import * as schema from "@shared/schema";
import type { InsertProduct, Product, InsertSale, Sale, InsertSaleItem, SaleItem } from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const client = neon(process.env.DATABASE_URL);
export const db = drizzle(client, { schema });

export interface IStorage {
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  
  getSales(limit?: number): Promise<Sale[]>;
  getSale(id: string): Promise<Sale | undefined>;
  getSaleWithItems(id: string): Promise<(Sale & { items: SaleItem[] }) | undefined>;
  createSale(sale: InsertSale, items: Omit<InsertSaleItem, "saleId">[]): Promise<Sale & { items: SaleItem[] }>;
  deleteSale(id: string): Promise<void>;
  
  getDashboardStats(): Promise<{
    todaySales: number;
    todayRevenue: number;
    todayProfit: number;
    weekSales: number;
    weekRevenue: number;
    weekProfit: number;
    lowStockCount: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getProducts(): Promise<Product[]> {
    return await db.select().from(schema.products).orderBy(desc(schema.products.createdAt));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const results = await db.select().from(schema.products).where(eq(schema.products.id, id)).limit(1);
    return results[0];
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const results = await db.insert(schema.products).values(product).returning();
    return results[0];
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product> {
    const results = await db
      .update(schema.products)
      .set(product)
      .where(eq(schema.products.id, id))
      .returning();
    
    if (!results[0]) {
      throw new Error("Product not found");
    }
    return results[0];
  }

  async deleteProduct(id: string): Promise<void> {
    const result = await db
      .delete(schema.products)
      .where(eq(schema.products.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error("Product not found");
    }
  }

  async getSales(limit: number = 10): Promise<Sale[]> {
    return await db
      .select()
      .from(schema.sales)
      .orderBy(desc(schema.sales.createdAt))
      .limit(limit);
  }

  async getSale(id: string): Promise<Sale | undefined> {
    const results = await db.select().from(schema.sales).where(eq(schema.sales.id, id)).limit(1);
    return results[0];
  }

  async getSaleWithItems(id: string): Promise<(Sale & { items: SaleItem[] }) | undefined> {
    const sale = await this.getSale(id);
    if (!sale) return undefined;

    const items = await db
      .select()
      .from(schema.saleItems)
      .where(eq(schema.saleItems.saleId, id));

    return { ...sale, items };
  }

  async createSale(
    saleData: InsertSale,
    items: Omit<InsertSaleItem, "saleId">[]
  ): Promise<Sale & { items: SaleItem[] }> {
    const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    let totalAmount = 0;
    let totalPurchaseCost = 0;

    for (const item of items) {
      const product = await this.getProduct(item.productId);
      if (!product) {
        throw new Error(`Product ${item.productId} not found`);
      }
      if (product.stockQuantity < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`);
      }

      const sellingPrice = Number(product.sellingPrice);
      const purchasePrice = Number(product.purchasePrice);
      const subtotal = sellingPrice * item.quantity;
      const cost = purchasePrice * item.quantity;

      totalAmount += subtotal;
      totalPurchaseCost += cost;
    }

    const profit = totalAmount - totalPurchaseCost;

    const [sale] = await db
      .insert(schema.sales)
      .values({
        ...saleData,
        invoiceNumber,
        totalAmount: totalAmount.toString(),
        totalPurchaseCost: totalPurchaseCost.toString(),
        profit: profit.toString(),
      })
      .returning();

    const saleItems: SaleItem[] = [];
    for (const item of items) {
      const product = await this.getProduct(item.productId);
      if (!product) continue;

      const sellingPrice = Number(product.sellingPrice);
      const purchasePrice = Number(product.purchasePrice);
      const subtotal = sellingPrice * item.quantity;

      const [saleItem] = await db
        .insert(schema.saleItems)
        .values({
          saleId: sale.id,
          productId: item.productId,
          productName: product.name,
          quantity: item.quantity,
          purchasePrice: purchasePrice.toString(),
          sellingPrice: sellingPrice.toString(),
          subtotal: subtotal.toString(),
        })
        .returning();

      saleItems.push(saleItem);

      await db
        .update(schema.products)
        .set({ stockQuantity: product.stockQuantity - item.quantity })
        .where(eq(schema.products.id, item.productId));
    }

    return { ...sale, items: saleItems };
  }

  async deleteSale(id: string): Promise<void> {
    const result = await db
      .delete(schema.sales)
      .where(eq(schema.sales.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error("Sale not found");
    }
  }

  async getDashboardStats() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const todaySalesResult = await db
      .select({
        count: sql<number>`count(*)::int`,
        revenue: sql<number>`COALESCE(sum(${schema.sales.totalAmount}::numeric), 0)`,
        profit: sql<number>`COALESCE(sum(${schema.sales.profit}::numeric), 0)`,
      })
      .from(schema.sales)
      .where(gte(schema.sales.createdAt, todayStart));

    const weekSalesResult = await db
      .select({
        count: sql<number>`count(*)::int`,
        revenue: sql<number>`COALESCE(sum(${schema.sales.totalAmount}::numeric), 0)`,
        profit: sql<number>`COALESCE(sum(${schema.sales.profit}::numeric), 0)`,
      })
      .from(schema.sales)
      .where(gte(schema.sales.createdAt, weekStart));

    const lowStockResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.products)
      .where(sql`${schema.products.stockQuantity} <= ${schema.products.lowStockThreshold}`);

    return {
      todaySales: todaySalesResult[0]?.count || 0,
      todayRevenue: Number(todaySalesResult[0]?.revenue || 0),
      todayProfit: Number(todaySalesResult[0]?.profit || 0),
      weekSales: weekSalesResult[0]?.count || 0,
      weekRevenue: Number(weekSalesResult[0]?.revenue || 0),
      weekProfit: Number(weekSalesResult[0]?.profit || 0),
      lowStockCount: lowStockResult[0]?.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
