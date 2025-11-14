import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/utils";
import { Search, ShoppingCart, Plus, Minus, Trash2, Package, AlertTriangle } from "lucide-react";
import type { Product } from "@shared/schema";
import { useLocation } from "wouter";

interface CartItem {
  product: Product;
  quantity: number;
}

export default function POS() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerPhone, setCustomerPhone] = useState("+91");
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    if (!searchQuery.trim()) return products;
    
    const query = searchQuery.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.sku?.toLowerCase().includes(query)
    );
  }, [products, searchQuery]);

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + Number(item.product.sellingPrice) * item.quantity, 0);
  }, [cart]);

  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const addToCart = (product: Product) => {
    if (product.stockQuantity <= 0) {
      toast({
        title: "Out of Stock",
        description: "This product is currently out of stock.",
        variant: "destructive",
      });
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stockQuantity) {
          toast({
            title: "Stock Limit Reached",
            description: `Only ${product.stockQuantity} units available`,
            variant: "destructive",
          });
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      const updated = prev.map((item) => {
        if (item.product.id === productId) {
          const newQuantity = item.quantity + delta;
          if (newQuantity <= 0) return null;
          if (newQuantity > item.product.stockQuantity) {
            toast({
              title: "Stock Limit",
              description: `Only ${item.product.stockQuantity} units available`,
              variant: "destructive",
            });
            return item;
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(Boolean) as CartItem[];
      return updated;
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Please add items to cart before checkout",
        variant: "destructive",
      });
      return;
    }

    if (!customerPhone.match(/^\+91\d{10}$/)) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid 10-digit phone number with +91",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    try {
      const saleData = {
        customerPhone,
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      };

      const response = await apiRequest("POST", "/api/sales", saleData);
      const result = await response.json();
      
      toast({
        title: "Sale Completed!",
        description: `Invoice ${result.invoiceNumber} created successfully`,
      });

      setCart([]);
      setCustomerPhone("+91");
      setShowCheckout(false);
      
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sales/recent"] });

      setLocation(`/invoice/${result.id}`);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to process sale",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="lg:grid lg:grid-cols-[1fr_400px] h-screen">
        <div className="p-4 md:p-6 pb-32 lg:pb-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight" data-testid="text-pos-title">
                Point of Sale
              </h1>
              <p className="text-muted-foreground">Select products to add to cart</p>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products by name, category, or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-products"
              />
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-48" />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <Card className="p-8 text-center">
                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No products found</p>
                <p className="text-muted-foreground">Try adjusting your search or add new products</p>
              </Card>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredProducts.map((product) => (
                  <Card
                    key={product.id}
                    className="hover-elevate overflow-hidden"
                    data-testid={`product-card-${product.id}`}
                  >
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-sm line-clamp-2">{product.name}</CardTitle>
                        {product.stockQuantity <= product.lowStockThreshold && (
                          <Badge variant="destructive" className="shrink-0">
                            {product.stockQuantity <= 0 ? "Out" : "Low"}
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0 space-y-3">
                      <div>
                        <p className="text-xs text-muted-foreground">{product.category}</p>
                        {product.size && product.color && (
                          <p className="text-xs text-muted-foreground">
                            {product.size} • {product.color}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-lg font-bold">{formatCurrency(Number(product.sellingPrice))}</p>
                        <p className="text-xs text-muted-foreground">Stock: {product.stockQuantity}</p>
                      </div>
                      <Button
                        size="sm"
                        className="w-full"
                        onClick={() => addToCart(product)}
                        disabled={product.stockQuantity <= 0}
                        data-testid={`button-add-${product.id}`}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add to Cart
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="hidden lg:block border-l bg-card">
          <div className="p-6 h-full flex flex-col">
            <div className="flex-1">
              <h2 className="text-xl font-bold mb-4">Cart ({cartCount})</h2>
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Cart is empty</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <Card key={item.product.id} data-testid={`cart-item-${item.product.id}`}>
                      <CardContent className="p-3">
                        <div className="flex justify-between items-start mb-2">
                          <p className="font-medium text-sm line-clamp-2 flex-1">{item.product.name}</p>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-6 w-6 shrink-0"
                            onClick={() => removeFromCart(item.product.id)}
                            data-testid={`button-remove-${item.product.id}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-7 w-7"
                              onClick={() => updateQuantity(item.product.id, -1)}
                              data-testid={`button-decrease-${item.product.id}`}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="font-medium w-8 text-center" data-testid={`text-quantity-${item.product.id}`}>
                              {item.quantity}
                            </span>
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-7 w-7"
                              onClick={() => updateQuantity(item.product.id, 1)}
                              data-testid={`button-increase-${item.product.id}`}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          <p className="font-bold">
                            {formatCurrency(Number(item.product.sellingPrice) * item.quantity)}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
            <div className="border-t pt-4 space-y-3">
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span data-testid="text-cart-total">{formatCurrency(cartTotal)}</span>
              </div>
              <Button
                size="lg"
                className="w-full"
                onClick={() => setShowCheckout(true)}
                disabled={cart.length === 0}
                data-testid="button-checkout"
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                Checkout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t p-4 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-muted-foreground">Total ({cartCount} items)</p>
            <p className="text-xl font-bold" data-testid="text-mobile-cart-total">{formatCurrency(cartTotal)}</p>
          </div>
          <Button
            size="lg"
            onClick={() => setShowCheckout(true)}
            disabled={cart.length === 0}
            data-testid="button-mobile-checkout"
          >
            <ShoppingCart className="h-5 w-5 mr-2" />
            Checkout
          </Button>
        </div>
      </div>

      <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
        <DialogContent data-testid="dialog-checkout">
          <DialogHeader>
            <DialogTitle>Complete Sale</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="phone">Customer Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91XXXXXXXXXX"
                data-testid="input-customer-phone"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Invoice will be sent via WhatsApp
              </p>
            </div>
            <div className="border rounded-lg p-4 space-y-2">
              <p className="font-medium">Order Summary</p>
              {cart.map((item) => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <span>{item.product.name} x{item.quantity}</span>
                  <span>{formatCurrency(Number(item.product.sellingPrice) * item.quantity)}</span>
                </div>
              ))}
              <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                <span>Total:</span>
                <span>{formatCurrency(cartTotal)}</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCheckout(false)}>
              Cancel
            </Button>
            <Button onClick={handleCheckout} disabled={isProcessing} data-testid="button-confirm-payment">
              {isProcessing ? "Processing..." : "Confirm Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
