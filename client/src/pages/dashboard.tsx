import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, TrendingUp, Package, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

interface DashboardStats {
  todaySales: number;
  todayRevenue: number;
  todayProfit: number;
  weekSales: number;
  weekRevenue: number;
  weekProfit: number;
  lowStockCount: number;
}

interface Sale {
  id: string;
  invoiceNumber: string;
  customerPhone: string;
  totalAmount: string;
  profit: string;
  createdAt: string;
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: recentSales, isLoading: salesLoading } = useQuery<Sale[]>({
    queryKey: ["/api/sales/recent"],
  });

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 pb-20 md:pb-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight" data-testid="text-dashboard-title">
              Dashboard
            </h1>
            <p className="text-muted-foreground">
              Overview of your garments business
            </p>
          </div>
          <Link href="/pos">
            <Button size="lg" data-testid="button-new-sale">
              New Sale
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card data-testid="card-today-sales">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className="text-2xl font-bold" data-testid="text-today-sales">
                    {stats?.todaySales || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatCurrency(Number(stats?.todayRevenue || 0))} revenue
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card data-testid="card-today-profit">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Profit</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className="text-2xl font-bold text-green-600 dark:text-green-500" data-testid="text-today-profit">
                    {formatCurrency(Number(stats?.todayProfit || 0))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Net profit from sales
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card data-testid="card-week-sales">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Weekly Sales</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className="text-2xl font-bold" data-testid="text-week-sales">
                    {stats?.weekSales || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatCurrency(Number(stats?.weekRevenue || 0))} revenue
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card data-testid="card-low-stock">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className="text-2xl font-bold text-amber-600 dark:text-amber-500" data-testid="text-low-stock-count">
                    {stats?.lowStockCount || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Products need restock
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <Card data-testid="card-recent-sales">
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
          </CardHeader>
          <CardContent>
            {salesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : !recentSales || recentSales.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No sales yet. Start by creating a new sale!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentSales.map((sale) => (
                  <div
                    key={sale.id}
                    className="flex items-center justify-between p-3 border rounded-md hover-elevate"
                    data-testid={`sale-${sale.id}`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium" data-testid={`text-invoice-${sale.id}`}>
                          {sale.invoiceNumber}
                        </p>
                        <Badge variant="secondary" className="text-xs">
                          {sale.customerPhone}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {new Date(sale.createdAt).toLocaleDateString()} at{" "}
                        {new Date(sale.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold" data-testid={`text-amount-${sale.id}`}>
                        {formatCurrency(Number(sale.totalAmount))}
                      </p>
                      <p className="text-sm text-green-600 dark:text-green-500">
                        +{formatCurrency(Number(sale.profit))} profit
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
