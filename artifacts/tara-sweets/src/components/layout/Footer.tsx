import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-foreground text-background py-12 mt-auto">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="font-serif text-2xl font-bold mb-4 text-primary">Tara Sweets</h3>
          <p className="text-background/80 mb-4 max-w-sm">
            Crafting authentic Indian sweets since 1993. Made with care, warmth, and traditional recipes passed down through generations.
          </p>
        </div>
        <div>
          <h4 className="font-serif text-xl font-semibold mb-4 text-primary">Quick Links</h4>
          <ul className="space-y-2">
            <li>
              <Link href="/menu" className="text-background/80 hover:text-primary transition-colors">
                Our Menu
              </Link>
            </li>
            <li>
              <Link href="/order-status" className="text-background/80 hover:text-primary transition-colors">
                Track Order
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-background/80 hover:text-primary transition-colors">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-serif text-xl font-semibold mb-4 text-primary">Visit Us</h4>
          <address className="text-background/80 not-italic space-y-2">
            <p>Nariwal Adda, Thriya Road</p>
            <p>Bareilly, Uttar Pradesh</p>
            <p>Phone: +91 98765 43210</p>
            <p>Email: tarasweets1993@gmail.com</p>
          </address>
        </div>
      </div>
      <div className="container mx-auto px-4 mt-8 pt-8 border-t border-background/20 text-center text-background/60 text-sm">
        <p>&copy; {new Date().getFullYear()} Tara Sweets. All rights reserved.</p>
        <div className="mt-2">
          <Link href="/admin/login" className="hover:text-primary transition-colors">Admin Login</Link>
        </div>
      </div>
    </footer>
  );
}
