import { Link, useLocation } from "wouter";
import { ShoppingBag, Menu, Lock, MapPin } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";

export function Navbar() {
  const [location] = useLocation();
  const { totalItems } = useCart();
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { href: "/", label: "Home" },
    { href: "/menu", label: "Menu" },
    { href: "/order-status", label: "Track Order" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <>
      {/* Delivery Area Notice Banner */}
      <div className="w-full bg-amber-600 text-white text-center py-2 px-4 text-xs md:text-sm font-semibold">
        <span className="inline-flex items-center justify-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          Delivery available only in{" "}
          <strong className="underline underline-offset-2">Thiriya</strong> and{" "}
          <strong className="underline underline-offset-2">Mohanpur</strong>
        </span>
      </div>

      <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon" data-testid="btn-mobile-menu">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <div className="flex flex-col gap-6 py-6">
                  <Link href="/" className="font-serif text-2xl font-bold text-primary" onClick={() => setIsOpen(false)}>
                    Tara Sweets
                  </Link>
                  <div className="flex flex-col gap-4">
                    {links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={`text-lg font-medium transition-colors hover:text-primary ${
                          location === link.href ? "text-primary" : "text-muted-foreground"
                        }`}
                        onClick={() => setIsOpen(false)}
                        data-testid={`link-mobile-${link.label.toLowerCase().replace(" ", "-")}`}
                      >
                        {link.label}
                      </Link>
                    ))}
                    <Link
                      href="/admin/login"
                      className="text-lg font-medium text-primary flex items-center gap-2"
                      onClick={() => setIsOpen(false)}
                      data-testid="link-mobile-admin"
                    >
                      <Lock className="h-4 w-4" />
                      Admin Login
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <Link href="/" className="font-serif text-2xl md:text-3xl font-bold tracking-tight text-primary flex items-center gap-2" data-testid="link-home-logo">
              Tara Sweets
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-8">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location === link.href ? "text-primary" : "text-muted-foreground"
                }`}
                data-testid={`link-desktop-${link.label.toLowerCase().replace(" ", "-")}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link href="/admin/login" data-testid="link-admin-login">
              <Button variant="outline" size="sm" className="hidden lg:flex items-center gap-1.5 border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground">
                <Lock className="h-3.5 w-3.5" />
                Admin
              </Button>
            </Link>
            <Link href="/cart" data-testid="link-cart">
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingBag className="h-5 w-5" />
                {totalItems > 0 && (
                  <Badge
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 rounded-full bg-primary text-primary-foreground"
                    data-testid="badge-cart-count"
                  >
                    {totalItems}
                  </Badge>
                )}
                <span className="sr-only">Cart</span>
              </Button>
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
}
