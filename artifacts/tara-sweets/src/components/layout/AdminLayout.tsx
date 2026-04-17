import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Package, CakeSlice, LogOut, Menu, X } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState, useEffect } from "react";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout, isLoading } = useAuth();
  const [location, setLocation] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && location !== "/admin/login") {
      setLocation("/admin/login");
    }
  }, [isAuthenticated, isLoading, location, setLocation]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Orders", icon: Package },
    { href: "/admin/sweets", label: "Sweets Inventory", icon: CakeSlice },
  ];

  const handleLogout = () => {
    logout();
    setLocation("/admin/login");
  };

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`flex flex-col gap-2 ${mobile ? "mt-8" : ""}`}>
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = location === link.href;
        return (
          <Link key={link.href} href={link.href} onClick={() => mobile && setIsOpen(false)}>
            <Button
              variant={isActive ? "secondary" : "ghost"}
              className={`w-full justify-start gap-3 ${isActive ? "bg-primary/10 text-primary hover:bg-primary/20" : ""}`}
              data-testid={`admin-nav-${link.label.toLowerCase().replace(" ", "-")}`}
            >
              <Icon className="w-5 h-5" />
              {link.label}
            </Button>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 flex-col bg-card border-r border-border min-h-screen p-4 sticky top-0">
        <div className="mb-8 px-4">
          <h2 className="font-serif text-2xl font-bold text-primary">Tara Sweets</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold mt-1">Admin Panel</p>
        </div>
        
        <NavLinks />
        
        <div className="mt-auto pt-4 border-t border-border">
          <Button variant="ghost" className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={handleLogout} data-testid="btn-admin-logout">
            <LogOut className="w-5 h-5" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-card border-b border-border sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="btn-admin-mobile-menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-4 flex flex-col">
                <div className="mb-6 px-4">
                  <h2 className="font-serif text-2xl font-bold text-primary">Tara Sweets</h2>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold mt-1">Admin</p>
                </div>
                <NavLinks mobile />
                <div className="mt-auto pt-4 border-t border-border">
                  <Button variant="ghost" className="w-full justify-start gap-3 text-destructive" onClick={handleLogout}>
                    <LogOut className="w-5 h-5" />
                    Logout
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
            <h2 className="font-serif text-xl font-bold text-primary">Admin</h2>
          </div>
        </header>

        <div className="p-4 md:p-8 flex-1 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
