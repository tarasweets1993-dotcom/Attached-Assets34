import { useState, useRef } from "react";
import { useListSweets, getListSweetsQueryKey, useCreateSweet, useUpdateSweet, useDeleteSweet } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Image as ImageIcon, Check, CakeSlice } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AdminSweets() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: sweets, isLoading } = useListSweets(undefined, {
    query: { queryKey: getListSweetsQueryKey() }
  });

  const createSweetMutation = useCreateSweet();
  const updateSweetMutation = useUpdateSweet();
  const deleteSweetMutation = useDeleteSweet();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    imageUrl: "",
    inStock: true,
    featured: false,
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      imageUrl: "",
      inStock: true,
      featured: false,
    });
    setEditingId(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (sweet: any) => {
    setFormData({
      name: sweet.name,
      description: sweet.description,
      price: sweet.price.toString(),
      category: sweet.category,
      imageUrl: sweet.imageUrl || "",
      inStock: sweet.inStock,
      featured: sweet.featured,
    });
    setEditingId(sweet.id);
    setIsFormOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      
      const token = localStorage.getItem("tara_admin_token");
      const res = await fetch("/api/upload/image", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });
      
      if (!res.ok) throw new Error("Upload failed");
      
      const data = await res.json();
      setFormData(prev => ({ ...prev, imageUrl: data.url }));
      toast({ title: "Image Uploaded", description: "Image successfully uploaded." });
    } catch (err) {
      toast({ title: "Upload Failed", description: "Failed to upload image.", variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      ...formData,
      price: parseFloat(formData.price),
    };

    if (editingId) {
      updateSweetMutation.mutate(
        { id: editingId, data: payload },
        {
          onSuccess: () => {
            toast({ title: "Success", description: "Sweet updated successfully" });
            queryClient.invalidateQueries({ queryKey: getListSweetsQueryKey() });
            setIsFormOpen(false);
          }
        }
      );
    } else {
      createSweetMutation.mutate(
        { data: payload },
        {
          onSuccess: () => {
            toast({ title: "Success", description: "Sweet created successfully" });
            queryClient.invalidateQueries({ queryKey: getListSweetsQueryKey() });
            setIsFormOpen(false);
          }
        }
      );
    }
  };

  const handleDeleteConfirm = () => {
    if (itemToDelete) {
      deleteSweetMutation.mutate(
        { id: itemToDelete },
        {
          onSuccess: () => {
            toast({ title: "Deleted", description: "Sweet removed from inventory." });
            queryClient.invalidateQueries({ queryKey: getListSweetsQueryKey() });
            setIsDeleteOpen(false);
            setItemToDelete(null);
          }
        }
      );
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Sweets Inventory</h1>
          <p className="text-muted-foreground mt-1">Manage your catalog of traditional sweets.</p>
        </div>
        
        <Button onClick={handleOpenCreate} className="gap-2" data-testid="btn-admin-add-sweet">
          <Plus className="w-4 h-4" /> Add Sweet
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading inventory...</div>
        ) : sweets && sweets.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-medium w-16">Image</th>
                  <th className="px-6 py-4 font-medium">Name</th>
                  <th className="px-6 py-4 font-medium">Category</th>
                  <th className="px-6 py-4 font-medium text-right">Price</th>
                  <th className="px-6 py-4 font-medium text-center">In Stock</th>
                  <th className="px-6 py-4 font-medium text-center">Featured</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sweets.map((sweet) => (
                  <tr key={sweet.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-3">
                      <div className="w-12 h-12 rounded bg-muted overflow-hidden flex items-center justify-center">
                        {sweet.imageUrl ? (
                          <img src={sweet.imageUrl} alt={sweet.name} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-foreground">{sweet.name}</td>
                    <td className="px-6 py-4 text-muted-foreground">{sweet.category}</td>
                    <td className="px-6 py-4 font-bold text-right text-primary">₹{sweet.price}</td>
                    <td className="px-6 py-4 text-center">
                      {sweet.inStock ? (
                        <Check className="w-5 h-5 text-green-500 mx-auto" />
                      ) : (
                        <span className="text-destructive font-medium text-xs">Out</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {sweet.featured ? <Check className="w-5 h-5 text-amber-500 mx-auto" /> : "-"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="icon" onClick={() => handleOpenEdit(sweet)} data-testid={`btn-edit-sweet-${sweet.id}`}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="text-destructive hover:bg-destructive hover:text-destructive-foreground border-destructive/30"
                          onClick={() => { setItemToDelete(sweet.id); setIsDeleteOpen(true); }}
                          data-testid={`btn-delete-sweet-${sweet.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
            <CakeSlice className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-lg">No sweets in inventory.</p>
          </div>
        )}
      </div>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              {editingId ? "Edit Sweet" : "Add New Sweet"}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  required
                  placeholder="e.g. Milk Sweets, Ghee Sweets"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price (₹)</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={e => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Image</Label>
                <div className="flex gap-2">
                  <Input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                  />
                  <Input 
                    placeholder="Image URL or upload..." 
                    value={formData.imageUrl}
                    onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                    className="flex-1"
                  />
                  <Button 
                    type="button" 
                    variant="secondary" 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                  >
                    {isUploading ? "..." : "Upload"}
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={3}
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>

            <div className="flex gap-8 border border-border p-4 rounded-lg bg-muted/20">
              <div className="flex items-center space-x-2">
                <Switch 
                  id="inStock" 
                  checked={formData.inStock} 
                  onCheckedChange={c => setFormData({...formData, inStock: c})} 
                />
                <Label htmlFor="inStock" className="cursor-pointer">In Stock</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch 
                  id="featured" 
                  checked={formData.featured} 
                  onCheckedChange={c => setFormData({...formData, featured: c})} 
                />
                <Label htmlFor="featured" className="cursor-pointer">Featured on Homepage</Label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createSweetMutation.isPending || updateSweetMutation.isPending}>
                {editingId ? "Save Changes" : "Create Sweet"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the sweet from your inventory.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
