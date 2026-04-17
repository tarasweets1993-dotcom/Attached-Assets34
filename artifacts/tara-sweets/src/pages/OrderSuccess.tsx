import { Link, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Package, ArrowRight, Home } from "lucide-react";

export default function OrderSuccess() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const orderId = searchParams.get("orderId");

  return (
    <div className="container mx-auto px-4 py-20 min-h-[80vh] flex flex-col items-center justify-center text-center">
      <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-8 shadow-sm">
        <CheckCircle2 className="w-12 h-12" />
      </div>
      
      <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">Order Placed Successfully!</h1>
      
      <p className="text-muted-foreground max-w-md mb-2 text-lg">
        Thank you for choosing Tara Sweets. Your authentic Indian sweets are being prepared with love.
      </p>
      
      {orderId && (
        <div className="bg-secondary/30 border border-border rounded-lg p-6 my-8 max-w-sm w-full">
          <p className="text-sm text-muted-foreground mb-1">Your Order ID is:</p>
          <p className="font-mono text-2xl font-bold text-primary tracking-widest" data-testid="text-success-order-id">
            {orderId}
          </p>
          <p className="text-xs text-muted-foreground mt-4">
            Please save this ID to track your order status.
          </p>
        </div>
      )}
      
      <div className="flex flex-col sm:flex-row gap-4 mt-4">
        <Link href={`/order-status${orderId ? `?orderId=${orderId}` : ""}`}>
          <Button size="lg" className="w-full sm:w-auto gap-2" data-testid="btn-track-order">
            <Package className="w-4 h-4" /> Track Order
          </Button>
        </Link>
        <Link href="/">
          <Button variant="outline" size="lg" className="w-full sm:w-auto gap-2" data-testid="btn-return-home">
            <Home className="w-4 h-4" /> Return to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
