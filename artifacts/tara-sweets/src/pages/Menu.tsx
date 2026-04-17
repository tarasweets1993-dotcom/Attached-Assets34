import { useState } from "react";
import { useListSweets, getListSweetsQueryKey, useGetSweetCategories, getGetSweetCategoriesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";
import { Search, ShoppingBag, Filter } from "lucide-react";
import { motion } from "framer-motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function Menu() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");

  const { data: categories } = useGetSweetCategories({
    query: {
      queryKey: getGetSweetCategoriesQueryKey(),
    }
  });

  const { data: sweets, isLoading } = useListSweets(
    { 
      search: search || undefined, 
      category: category !== "all" ? category : undefined 
    },
    {
      query: {
        queryKey: getListSweetsQueryKey({ search: search || undefined, category: category !== "all" ? category : undefined })
      }
    }
  );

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
    <div className="container mx-auto px-4 py-12 min-h-[80vh]">
      <div className="text-center mb-12">
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">Our Menu</h1>
        <div className="w-24 h-1 bg-primary mx-auto mb-6"></div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Explore our wide selection of authentic Indian sweets. Freshly prepared every day with love and tradition.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-10 items-center justify-between bg-card p-4 rounded-xl border border-border shadow-sm">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search sweets..."
            className="pl-10 bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-menu"
          />
        </div>
        
        <div className="w-full md:w-auto flex items-center gap-3">
          <Filter className="h-4 w-4 text-muted-foreground hidden md:block" />
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-full md:w-[200px] bg-background" data-testid="select-category">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories?.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="animate-pulse flex flex-col gap-4 bg-card rounded-xl p-4 border border-border">
              <div className="bg-muted rounded-lg h-48 w-full"></div>
              <div className="bg-muted h-6 w-3/4 rounded"></div>
              <div className="bg-muted h-4 w-1/2 rounded"></div>
              <div className="bg-muted h-10 w-full rounded mt-4"></div>
            </div>
          ))}
        </div>
      ) : sweets && sweets.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {sweets.map((sweet, index) => (
            <motion.div
              key={sweet.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="bg-card rounded-xl overflow-hidden border border-border shadow-sm flex flex-col group hover:shadow-md transition-shadow"
            >
              <div className="relative h-56 overflow-hidden bg-muted">
                {sweet.imageUrl ? (
                  <img 
                    src={sweet.imageUrl} 
                    alt={sweet.name} 
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    No image
                  </div>
                )}
                {!sweet.inStock && (
                  <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center">
                    <Badge variant="destructive" className="text-sm font-bold px-3 py-1">Out of Stock</Badge>
                  </div>
                )}
                <div className="absolute top-3 left-3">
                  <Badge variant="secondary" className="bg-background/80 backdrop-blur-md text-foreground">
                    {sweet.category}
                  </Badge>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2 gap-2">
                  <h3 className="font-serif text-lg font-bold text-foreground leading-tight">{sweet.name}</h3>
                  <span className="font-semibold text-primary whitespace-nowrap">₹{sweet.price}</span>
                </div>
                <p className="text-muted-foreground text-sm mb-6 flex-1">{sweet.description}</p>
                <Button 
                  className="w-full gap-2 mt-auto" 
                  onClick={() => handleAddToCart(sweet)}
                  disabled={!sweet.inStock}
                  data-testid={`btn-add-menu-${sweet.id}`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  {sweet.inStock ? "Add to Cart" : "Out of Stock"}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-xl border border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-serif font-bold mb-2">No sweets found</h3>
          <p className="text-muted-foreground mb-6">We couldn't find any sweets matching your criteria.</p>
          <Button variant="outline" onClick={() => { setSearch(""); setCategory("all"); }} data-testid="btn-clear-filters">
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
