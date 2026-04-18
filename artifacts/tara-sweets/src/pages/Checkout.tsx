import { useState } from "react";
import { useLocation } from "wouter";
import { useCart } from "@/lib/cart";
import { usePlaceOrder } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CheckCircle2, MapPin, Mail } from "lucide-react";
import { Link } from "wouter";
import { Separator } from "@/components/ui/separator";

const FREE_DELIVERY_THRESHOLD = 599;
const DELIVERY_CHARGE = 10;

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { items, totalPrice, totalItems, clearCart } = useCart();
  const { toast } = useToast();
  const deliveryCharge = totalPrice >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  const grandTotal = totalPrice + deliveryCharge;
  const amountToFreeDelivery = FREE_DELIVERY_THRESHOLD - totalPrice;
  
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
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
        description: "Please fill in your name, phone and address.",
        variant: "destructive"
      });
      return;
    }

    placeOrderMutation.mutate(
      {
        data: {
          customerName: formData.customerName,
          customerPhone: formData.customerPhone,
          customerEmail: formData.customerEmail || undefined,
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
        onError: () => {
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
    <div className="flex flex-col min-h-screen">
      {/* Delivery Area Notice */}
      <div className="bg-amber-50 border-b-2 border-amber-400 px-4 py-3">
        <div className="container mx-auto flex items-center justify-center gap-2 text-center">
          <MapPin className="w-4 h-4 text-amber-700 shrink-0" />
          <p className="text-amber-800 font-semibold text-sm md:text-base">
            We deliver only in <span className="font-bold underline">Thiriya</span> and <span className="font-bold underline">Mohanpur</span>. Please ensure your address is within this area.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 flex-1">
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
                  <Label htmlFor="customerName">Full Name <span className="text-destructive">*</span></Label>
                  <Input
                    id="customerName"
                    name="customerName"
                    placeholder="Your full name"
                    value={formData.customerName}
                    onChange={handleChange}
                    required
                    data-testid="input-customer-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Phone Number <span className="text-destructive">*</span></Label>
                  <Input
                    id="customerPhone"
                    name="customerPhone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={formData.customerPhone}
                    onChange={handleChange}
                    required
                    data-testid="input-customer-phone"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerEmail">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      Email Address
                      <span className="text-muted-foreground text-xs font-normal">(optional — for order confirmation)</span>
                    </span>
                  </Label>
                  <Input
                    id="customerEmail"
                    name="customerEmail"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.customerEmail}
                    onChange={handleChange}
                    data-testid="input-customer-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerAddress">Delivery Address <span className="text-destructive">*</span></Label>
                  <Textarea
                    id="customerAddress"
                    name="customerAddress"
                    placeholder="House/Shop No, Street, Thiriya or Mohanpur area"
                    rows={4}
                    value={formData.customerAddress}
                    onChange={handleChange}
                    required
                    data-testid="input-customer-address"
                  />
                  <p className="text-xs text-amber-700 font-medium flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    Delivery available only in Thiriya and Mohanpur.
                  </p>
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

              {amountToFreeDelivery > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-xs text-amber-800 font-medium text-center">
                  Add ₹{amountToFreeDelivery} more for free delivery!
                </div>
              )}
              {amountToFreeDelivery <= 0 && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 text-xs text-green-800 font-medium text-center">
                  You qualify for free delivery!
                </div>
              )}
              
              <div className="space-y-4 mb-6 max-h-[35vh] overflow-y-auto pr-2">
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
                  <span>Subtotal ({totalItems} items)</span>
                  <span>₹{totalPrice}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery</span>
                  {deliveryCharge === 0 ? (
                    <span className="text-green-600 font-semibold">FREE</span>
                  ) : (
                    <span className="text-muted-foreground">₹{deliveryCharge}</span>
                  )}
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-bold text-xl text-foreground">
                  <span>Total to pay</span>
                  <span className="text-primary" data-testid="text-checkout-total">₹{grandTotal}</span>
                </div>
              </div>
              
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg flex items-start gap-3 mb-3">
                <MapPin className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-800 leading-relaxed font-medium">
                  Delivery only in Thiriya and Mohanpur.
                </p>
              </div>

              <div className="bg-secondary/50 p-4 rounded-lg flex items-start gap-3">
                <div className="text-primary mt-0.5 text-sm font-bold shrink-0">i</div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Payment collected upon delivery. We accept cash and UPI.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
