import { useGetFeaturedSweets, getGetFeaturedSweetsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ShoppingBag, ArrowRight, Heart, Star } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";
import heroBg from "@assets/hero-bg.png";

export default function Home() {
  const { data: featuredSweets, isLoading } = useGetFeaturedSweets({
    query: {
      queryKey: getGetFeaturedSweetsQueryKey()
    }
  });

  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = (sweet: any) => {
    addItem({
      sweetId: sweet.id,
      sweetName: sweet.name,
      price: sweet.price,
      quantity: 1,
    });
    toast({
      title: "Added to cart",
      description: `${sweet.name} has been added to your cart.`,
    });
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${heroBg})` }}
        />
        <div className="absolute inset-0 bg-foreground/60 z-10" />
        
        <div className="container mx-auto px-4 relative z-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl mx-auto"
          >
            <h1 className="font-serif text-5xl md:text-7xl font-bold text-background mb-6 drop-shadow-md">
              A Taste of Tradition,<br />
              <span className="text-primary">Crafted with Love</span>
            </h1>
            <p className="text-lg md:text-xl text-background/90 mb-10 max-w-2xl mx-auto">
              Since 1993, Tara Sweets has been bringing you authentic Indian mithai, made fresh daily with pure ingredients and heritage recipes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/menu">
                <Button size="lg" className="text-lg px-8 py-6 w-full sm:w-auto" data-testid="btn-hero-menu">
                  Explore Menu
                </Button>
              </Link>
              <Link href="/order-status">
                <Button size="lg" variant="outline" className="text-lg px-8 py-6 w-full sm:w-auto bg-background/10 text-background border-background/30 hover:bg-background/20" data-testid="btn-hero-track">
                  Track Order
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Sweets Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">Our Signature Sweets</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-6"></div>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Handpicked favorites loved by our community. Perfect for celebrations, gifting, or treating yourself.
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse flex flex-col gap-4">
                  <div className="bg-muted rounded-xl h-64 w-full"></div>
                  <div className="bg-muted h-6 w-3/4 rounded"></div>
                  <div className="bg-muted h-4 w-1/2 rounded"></div>
                  <div className="bg-muted h-10 w-full rounded mt-2"></div>
                </div>
              ))}
            </div>
          ) : featuredSweets && featuredSweets.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredSweets.slice(0, 4).map((sweet, index) => (
                <motion.div
                  key={sweet.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  className="bg-card rounded-xl overflow-hidden border border-border shadow-sm hover:shadow-md transition-shadow group"
                >
                  <div className="relative h-64 overflow-hidden bg-muted">
                    {sweet.imageUrl ? (
                      <img 
                        src={sweet.imageUrl} 
                        alt={sweet.name} 
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        No image available
                      </div>
                    )}
                    {sweet.featured && (
                      <div className="absolute top-4 right-4 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                        <Star className="w-3 h-3 fill-current" /> Featured
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-serif text-xl font-bold text-foreground">{sweet.name}</h3>
                      <span className="font-semibold text-primary">₹{sweet.price}</span>
                    </div>
                    <p className="text-muted-foreground text-sm mb-6 line-clamp-2">{sweet.description}</p>
                    <Button 
                      className="w-full gap-2" 
                      onClick={() => handleAddToCart(sweet)}
                      disabled={!sweet.inStock}
                      data-testid={`btn-add-featured-${sweet.id}`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {sweet.inStock ? "Add to Cart" : "Out of Stock"}
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-12">
              No featured sweets available at the moment.
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/menu">
              <Button variant="outline" size="lg" className="gap-2" data-testid="btn-view-all">
                View All Sweets <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-secondary/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 text-primary font-medium px-4 py-2 bg-primary/10 rounded-full">
                <Heart className="w-4 h-4" /> Our Story
              </div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
                From Our Grandmother's Kitchen to Your Home
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                What started as a small family kitchen in 1993 has grown into a beloved neighborhood mithai shop. At Tara Sweets, we believe that true taste lies in tradition.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                We never compromise on ingredients. Our sweets are made fresh daily using pure ghee, rich saffron, premium nuts, and recipes that have stood the test of time. Every bite is a celebration of our heritage.
              </p>
              <div className="pt-4">
                <Link href="/contact">
                  <Button variant="secondary" size="lg" data-testid="btn-contact-us">
                    Get in Touch
                  </Button>
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-2 gap-4"
            >
              <div className="space-y-4">
                <div className="bg-card rounded-2xl p-6 shadow-sm border border-border aspect-square flex flex-col items-center justify-center text-center">
                  <span className="text-4xl font-serif font-bold text-primary mb-2">30+</span>
                  <span className="text-muted-foreground font-medium">Years of Legacy</span>
                </div>
                <div className="bg-primary rounded-2xl p-6 shadow-sm text-primary-foreground aspect-square flex flex-col items-center justify-center text-center">
                  <span className="text-4xl font-serif font-bold mb-2">100%</span>
                  <span className="font-medium opacity-90">Pure Ingredients</span>
                </div>
              </div>
              <div className="space-y-4 mt-8">
                <div className="bg-secondary rounded-2xl p-6 shadow-sm border border-border aspect-square flex flex-col items-center justify-center text-center">
                  <span className="text-4xl font-serif font-bold text-foreground mb-2">50+</span>
                  <span className="text-muted-foreground font-medium">Sweet Varieties</span>
                </div>
                <div className="bg-card rounded-2xl p-6 shadow-sm border border-border aspect-square flex flex-col items-center justify-center text-center">
                  <span className="text-4xl font-serif font-bold text-primary mb-2">Daily</span>
                  <span className="text-muted-foreground font-medium">Fresh Prepared</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
