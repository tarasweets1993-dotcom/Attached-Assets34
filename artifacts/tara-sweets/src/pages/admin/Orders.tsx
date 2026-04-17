import { useState } from "react";
import { useListAdminOrders, getListAdminOrdersQueryKey, useUpdateOrderStatus } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminOrders() {
  const [filter, setFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: orders, isLoading } = useListAdminOrders(
    filter !== "all" ? { status: filter } : undefined,
    {
      query: {
        queryKey: getListAdminOrdersQueryKey(filter !== "all" ? { status: filter } : undefined)
      }
    }
  );

  const updateStatusMutation = useUpdateOrderStatus();

  const handleStatusChange = (orderId: number, newStatus: string) => {
    updateStatusMutation.mutate(
      {
        id: orderId, // using internal ID here since standard update mutation takes the internal ID based on your route parameters if defined
        // actually looking at the hook, it's just updateOrderStatusBody
        data: { status: newStatus }
      },
      {
        onSuccess: () => {
          toast({ title: "Status Updated", description: `Order status changed to ${newStatus}` });
          queryClient.invalidateQueries({ queryKey: getListAdminOrdersQueryKey() });
          if (selectedOrder && selectedOrder.id === orderId) {
            setSelectedOrder({ ...selectedOrder, status: newStatus });
          }
        },
        onError: () => {
          toast({ title: "Update Failed", description: "Could not update status.", variant: "destructive" });
        }
      }
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending": return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Pending</Badge>;
      case "Preparing": return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Preparing</Badge>;
      case "Delivered": return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Delivered</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground mt-1">Manage and track customer orders.</p>
        </div>
        
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[180px] bg-card">
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Orders</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="Preparing">Preparing</SelectItem>
            <SelectItem value="Delivered">Delivered</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading orders...</div>
        ) : orders && orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-medium">Order ID</th>
                  <th className="px-6 py-4 font-medium">Customer</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium text-right">Total</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-mono font-medium">{order.orderId}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-foreground">{order.customerName}</div>
                      <div className="text-muted-foreground text-xs">{order.customerPhone}</div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 font-bold text-right text-primary">₹{order.totalPrice}</td>
                    <td className="px-6 py-4">{getStatusBadge(order.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="secondary" size="sm" onClick={() => setSelectedOrder(order)} data-testid={`btn-view-order-${order.id}`}>
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <Package className="w-8 h-8" />
            </div>
            <p className="text-lg">No orders found.</p>
          </div>
        )}
      </div>

      {selectedOrder && (
        <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl flex justify-between items-center pr-6">
                <span>Order {selectedOrder.orderId}</span>
                {getStatusBadge(selectedOrder.status)}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6 mt-4">
              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg border border-border">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Customer</p>
                  <p className="font-medium">{selectedOrder.customerName}</p>
                  <p className="text-sm">{selectedOrder.customerPhone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                  <p className="font-bold text-primary text-xl">₹{selectedOrder.totalPrice}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground mb-1">Delivery Address</p>
                  <p className="text-sm leading-relaxed">{selectedOrder.customerAddress}</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3 border-b pb-2">Order Items</h4>
                <div className="space-y-2">
                  {(() => {
                    let items = [];
                    try { items = typeof selectedOrder.items === 'string' ? JSON.parse(selectedOrder.items) : selectedOrder.items; } catch (e) {}
                    return items.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-sm py-1">
                        <span><span className="font-medium text-primary">{item.quantity}x</span> {item.sweetName}</span>
                        <span className="font-medium">₹{item.price * item.quantity}</span>
                      </div>
                    ));
                  })()}
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3">Update Status</h4>
                <div className="flex gap-2">
                  <Button 
                    variant={selectedOrder.status === "Pending" ? "default" : "outline"}
                    onClick={() => handleStatusChange(selectedOrder.id, "Pending")}
                    disabled={updateStatusMutation.isPending || selectedOrder.status === "Pending"}
                  >
                    Pending
                  </Button>
                  <Button 
                    variant={selectedOrder.status === "Preparing" ? "default" : "outline"}
                    onClick={() => handleStatusChange(selectedOrder.id, "Preparing")}
                    disabled={updateStatusMutation.isPending || selectedOrder.status === "Preparing"}
                  >
                    Preparing
                  </Button>
                  <Button 
                    variant={selectedOrder.status === "Delivered" ? "default" : "outline"}
                    onClick={() => handleStatusChange(selectedOrder.id, "Delivered")}
                    disabled={updateStatusMutation.isPending || selectedOrder.status === "Delivered"}
                  >
                    Delivered
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </AdminLayout>
  );
}
