import { useState, useEffect } from "react";
import { useSearch } from "wouter";
import { useGetOrderStatus, getGetOrderStatusQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Package, CheckCircle2, Clock, Truck } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function OrderStatus() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const initialOrderId = searchParams.get("orderId") || "";
  
  const [searchInput, setSearchInput] = useState(initialOrderId);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(initialOrderId || null);

  const { data: order, isLoading, isError } = useGetOrderStatus(activeOrderId as string, {
    query: {
      enabled: !!activeOrderId,
      queryKey: getGetOrderStatusQueryKey(activeOrderId as string),
      retry: false,
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setActiveOrderId(searchInput.trim());
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Pending": return <Clock className="w-6 h-6" />;
      case "Preparing": return <Package className="w-6 h-6" />;
      case "Delivered": return <CheckCircle2 className="w-6 h-6" />;
      default: return <Truck className="w-6 h-6" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending": return "text-amber-500 bg-amber-50 border-amber-200";
      case "Preparing": return "text-blue-500 bg-blue-50 border-blue-200";
      case "Delivered": return "text-green-600 bg-green-50 border-green-200";
      default: return "text-muted-foreground bg-muted border-border";
    }
  };

  let parsedItems = [];
  try {
    if (order?.items) {
      parsedItems = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
    }
  } catch (e) {
    console.error("Failed to parse items", e);
  }

  return (
    <div className="container mx-auto px-4 py-12 min-h-[80vh]">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">Track Your Order</h1>
          <p className="text-muted-foreground">
            Enter your order ID below to check the current status of your delivery.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 mb-12">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Enter Order ID (e.g., TS-XXXX)"
            className="h-12 text-lg font-mono"
            data-testid="input-order-id-search"
          />
          <Button type="submit" size="lg" className="h-12 px-8" data-testid="btn-search-order">
            <Search className="w-5 h-5 mr-2" /> Track
          </Button>
        </form>

        {isLoading && (
          <div className="bg-card border border-border rounded-xl p-8 flex flex-col items-center justify-center text-center animate-pulse">
            <div className="w-12 h-12 bg-muted rounded-full mb-4"></div>
            <div className="h-6 w-1/3 bg-muted rounded mb-2"></div>
            <div className="h-4 w-1/2 bg-muted rounded"></div>
          </div>
        )}

        {isError && activeOrderId && !isLoading && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-8 text-center text-destructive">
            <h3 className="font-bold text-lg mb-2">Order Not Found</h3>
            <p>We couldn't find an order with the ID "{activeOrderId}". Please check the ID and try again.</p>
          </div>
        )}

        {order && !isLoading && !isError && (
          <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
            <div className={`p-6 border-b flex items-center justify-between ${getStatusColor(order.status).split(' ').slice(1).join(' ')}`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full bg-background/50 ${getStatusColor(order.status).split(' ')[0]}`}>
                  {getStatusIcon(order.status)}
                </div>
                <div>
                  <p className="text-sm font-medium opacity-80 uppercase tracking-wider">Current Status</p>
                  <p className="font-bold text-xl" data-testid="text-order-status-value">{order.status}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium opacity-80 uppercase tracking-wider">Order ID</p>
                <p className="font-mono font-bold text-lg" data-testid="text-order-id-display">{order.orderId}</p>
              </div>
            </div>

            <div className="p-6 md:p-8">
              <h3 className="font-serif text-xl font-bold mb-4">Order Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Customer</p>
                  <p className="font-medium text-foreground">{order.customerName}</p>
                  <p className="text-foreground">{order.customerPhone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Delivery Address</p>
                  <p className="text-foreground">{order.customerAddress}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Order Date</p>
                  <p className="text-foreground">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>

              <Separator className="my-6" />
              
              <h3 className="font-serif text-xl font-bold mb-4">Items</h3>
              <div className="space-y-4 mb-6">
                {parsedItems.map((item: any, index: number) => (
                  <div key={index} className="flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">{item.sweetName}</span>
                      <span className="text-sm text-muted-foreground">{item.quantity} × ₹{item.price}</span>
                    </div>
                    <span className="font-semibold text-foreground">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              
              <Separator className="my-4" />
              
              <div className="flex justify-between items-center font-bold text-xl text-foreground">
                <span>Total Paid</span>
                <span className="text-primary">₹{order.totalPrice}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
