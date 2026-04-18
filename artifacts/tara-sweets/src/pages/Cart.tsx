import { useCart } from "@/lib/cart";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const FREE_DELIVERY_THRESHOLD = 599;
const DELIVERY_CHARGE = 10;

export default function Cart() {
  const { items, updateQuantity, removeItem, totalPrice, totalItems } = useCart();
  const deliveryCharge = totalPrice >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  const grandTotal = totalPrice + deliveryCharge;
  const amountToFreeDelivery = FREE_DELIVERY_THRESHOLD - totalPrice;

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 min-h-[70vh] flex flex-col items-center justify-center text-center">
        <div className="w-24 h-24 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-12 h-12" />
        </div>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">Your Cart is Empty</h1>
        <p className="text-muted-foreground max-w-md mb-8 text-lg">
          Looks like you haven't added any of our delicious sweets to your cart yet.
        </p>
        <Link href="/menu">
          <Button size="lg" className="px-8 font-medium" data-testid="btn-cart-to-menu">
            Browse Menu
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 min-h-[80vh]">
      <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-8">Your Cart ({totalItems} items)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-muted/50 border-b border-border text-sm font-medium text-muted-foreground uppercase tracking-wider">
              <div className="col-span-6">Product</div>
              <div className="col-span-3 text-center">Quantity</div>
              <div className="col-span-2 text-right">Price</div>
              <div className="col-span-1"></div>
            </div>
            
            <div className="divide-y divide-border">
              {items.map((item) => (
                <div key={item.sweetId} className="p-4 sm:p-6 flex flex-col sm:grid sm:grid-cols-12 gap-4 sm:items-center">
                  <div className="sm:col-span-6 flex flex-col justify-center">
                    <h3 className="font-bold text-lg text-foreground">{item.sweetName}</h3>
                    <p className="text-muted-foreground text-sm">₹{item.price} each</p>
                  </div>
                  
                  <div className="sm:col-span-3 flex items-center sm:justify-center">
                    <div className="flex items-center border border-border rounded-md overflow-hidden bg-background">
                      <button 
                        className="px-3 py-2 hover:bg-muted transition-colors text-foreground"
                        onClick={() => updateQuantity(item.sweetId, item.quantity - 1)}
                        data-testid={`btn-decrease-${item.sweetId}`}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center font-medium" data-testid={`text-quantity-${item.sweetId}`}>
                        {item.quantity}
                      </span>
                      <button 
                        className="px-3 py-2 hover:bg-muted transition-colors text-foreground"
                        onClick={() => updateQuantity(item.sweetId, item.quantity + 1)}
                        data-testid={`btn-increase-${item.sweetId}`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="sm:col-span-2 flex justify-between sm:justify-end items-center">
                    <span className="sm:hidden text-muted-foreground">Total:</span>
                    <span className="font-bold text-primary text-lg" data-testid={`text-item-total-${item.sweetId}`}>
                      ₹{item.price * item.quantity}
                    </span>
                  </div>
                  
                  <div className="sm:col-span-1 flex justify-end">
                    <button 
                      className="text-muted-foreground hover:text-destructive transition-colors p-2"
                      onClick={() => removeItem(item.sweetId)}
                      data-testid={`btn-remove-${item.sweetId}`}
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-between items-center">
            <Link href="/menu" className="text-primary hover:underline font-medium inline-flex items-center gap-2">
              Continue Shopping
            </Link>
          </div>
        </div>

        <div className="lg:col-span-1">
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

            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>₹{totalPrice}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery</span>
                {deliveryCharge === 0 ? (
                  <span className="text-green-600 font-semibold">FREE</span>
                ) : (
                  <span>₹{deliveryCharge}</span>
                )}
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-xl text-foreground">
                <span>Total</span>
                <span data-testid="text-cart-total">₹{grandTotal}</span>
              </div>
            </div>
            
            <Link href="/checkout">
              <Button size="lg" className="w-full text-lg gap-2 h-14" data-testid="btn-checkout">
                Proceed to Checkout <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
