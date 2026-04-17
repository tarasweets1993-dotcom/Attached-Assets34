import { useState } from "react";
import { useSendContactMessage } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import heroBg from "@assets/hero-bg.png";

export default function Contact() {
  const { toast } = useToast();
  const sendMessageMutation = useSendContactMessage();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.message) {
      toast({
        title: "Missing fields",
        description: "Please fill in all the required fields.",
        variant: "destructive"
      });
      return;
    }

    sendMessageMutation.mutate(
      {
        data: formData
      },
      {
        onSuccess: () => {
          toast({
            title: "Message Sent!",
            description: "We've received your message and will get back to you shortly.",
          });
          setFormData({ name: "", email: "", message: "" });
        },
        onError: () => {
          toast({
            title: "Failed to send message",
            description: "There was an error sending your message. Please try again later.",
            variant: "destructive"
          });
        }
      }
    );
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header Banner */}
      <div className="bg-primary/10 py-16 md:py-24 relative overflow-hidden border-b border-border">
        <div 
          className="absolute inset-0 opacity-[0.03] z-0"
          style={{ backgroundImage: `url(${heroBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">Contact Us</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Have a question about our sweets, bulk orders, or corporate gifting? We'd love to hear from you.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Contact Information */}
          <div className="space-y-10">
            <div>
              <h2 className="font-serif text-3xl font-bold text-foreground mb-6">Get In Touch</h2>
              <p className="text-muted-foreground leading-relaxed mb-8">
                Whether you're looking to place a large order for a wedding, want to know more about our ingredients, or just want to say hello, our team is always ready to assist you.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground mb-1">Our Store</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    123 Mithai Lane<br />
                    Sweet District<br />
                    City 400001
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                  <Phone className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground mb-1">Phone</h3>
                  <p className="text-muted-foreground">
                    +91 98765 43210<br />
                    <span className="text-sm opacity-80">(Mon-Sun: 9AM - 9PM)</span>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                  <Mail className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground mb-1">Email</h3>
                  <p className="text-muted-foreground">
                    tarasweets1993@gmail.com
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-foreground mb-6">Send us a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="bg-background"
                  data-testid="input-contact-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="bg-background"
                  data-testid="input-contact-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  name="message"
                  placeholder="How can we help you?"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  required
                  className="bg-background resize-none"
                  data-testid="input-contact-message"
                />
              </div>
              
              <Button 
                type="submit" 
                size="lg" 
                className="w-full gap-2"
                disabled={sendMessageMutation.isPending}
                data-testid="btn-contact-submit"
              >
                {sendMessageMutation.isPending ? "Sending..." : <><Send className="w-4 h-4" /> Send Message</>}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
