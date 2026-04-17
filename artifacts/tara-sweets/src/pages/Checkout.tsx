import { useState } from "react";
import { useLocation } from "wouter";
import { useCart } from "@/lib/cart";
import { usePlaceOrder } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { Separator } from "@/components/ui/separator";

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { items, totalPrice, totalItems, clearCart } = useCart();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerAddress: "",
  });

  const placeOrderMutation = usePlaceOrder();

  if (items.length === 0) {
    setLocation("/cart");
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.customerName || !formData.customerPhone || !formData.customerAddress) {
      toast({
        title: "Missing fields",
        description: "Please fill in all the required fields.",
        variant: "destructive"
      });
      return;
    }

    placeOrderMutation.mutate(
      {
        data: {
          customerName: formData.customerName,
          customerPhone: formData.customerPhone,
          customerAddress: formData.customerAddress,
          items: items.map(item => ({
            sweetId: item.sweetId,
            sweetName: item.sweetName,
            quantity: item.quantity,
            price: item.price
          }))
        }
      },
      {
        onSuccess: (data) => {
          clearCart();
          setLocation(`/order-success?orderId=${data.orderId}`);
        },
        onError: (error) => {
          toast({
            title: "Order Failed",
            description: "There was an error placing your order. Please try again.",
            variant: "destructive"
          });
        }
      }
    );
  };

  return (
    <div className="container mx-auto px-4 py-12 min-h-[80vh]">
      <div className="mb-8">
        <Link href="/cart" className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors mb-4" data-testid="link-back-to-cart">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Cart
        </Link>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground">Checkout</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <div className="bg-card border border-border rounded-xl shadow-sm p-6 md:p-8">
            <h2 className="font-serif text-2xl font-bold mb-6">Delivery Details</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="customerName">Full Name</Label>
                <Input
                  id="customerName"
                  name="customerName"
                  placeholder="John Doe"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                  data-testid="input-customer-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerPhone">Phone Number</Label>
                <Input
                  id="customerPhone"
                  name="customerPhone"
                  placeholder="+91 98765 43210"
                  value={formData.customerPhone}
                  onChange={handleChange}
                  required
                  data-testid="input-customer-phone"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerAddress">Delivery Address</Label>
                <Textarea
                  id="customerAddress"
                  name="customerAddress"
                  placeholder="123 Street Name, Apartment/Suite, City, Postal Code"
                  rows={4}
                  value={formData.customerAddress}
                  onChange={handleChange}
                  required
                  data-testid="input-customer-address"
                />
              </div>
              
              <Button 
                type="submit" 
                size="lg" 
                className="w-full text-lg h-14 mt-4" 
                disabled={placeOrderMutation.isPending}
                data-testid="btn-place-order"
              >
                {placeOrderMutation.isPending ? (
                  "Processing..."
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" /> Place Order
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-card border border-border rounded-xl shadow-sm p-6 sticky top-28">
            <h2 className="font-serif text-2xl font-bold mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
              {items.map((item) => (
                <div key={item.sweetId} className="flex justify-between items-center text-sm">
                  <div className="flex flex-col">
                    <span className="font-medium text-foreground">{item.sweetName}</span>
                    <span className="text-muted-foreground">Qty: {item.quantity}</span>
                  </div>
                  <span className="font-semibold text-foreground" data-testid={`text-checkout-item-total-${item.sweetId}`}>
                    ₹{item.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>
            
            <Separator className="my-4" />
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-muted-foreground text-sm">
                <span>Items ({totalItems})</span>
                <span>₹{totalPrice}</span>
              </div>
              <div className="flex justify-between text-muted-foreground text-sm">
                <span>Delivery</span>
                <span>Free</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-xl text-foreground">
                <span>Total to pay</span>
                <span className="text-primary" data-testid="text-checkout-total">₹{totalPrice}</span>
              </div>
            </div>
            
            <div className="bg-secondary/50 p-4 rounded-lg flex items-start gap-3">
              <div className="text-primary mt-0.5">ℹ️</div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Payment will be collected upon delivery. We accept cash, UPI, and major cards at the time of delivery.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
