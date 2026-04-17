import { useGetAdminStats, getGetAdminStatsQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Package, Clock, CheckCircle2, TrendingUp, CakeSlice } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetAdminStats({
    query: {
      queryKey: getGetAdminStatsQueryKey()
    }
  });

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of Tara Sweets online store.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
          {[1, 2, 3, 4].map(i => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="h-10 w-10 bg-muted rounded-full mb-4"></div>
                <div className="h-8 w-1/2 bg-muted rounded mb-2"></div>
                <div className="h-4 w-3/4 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center shrink-0">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Revenue</p>
                    <h3 className="text-2xl font-bold text-foreground">₹{stats.totalRevenue.toLocaleString('en-IN')}</h3>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Orders</p>
                    <h3 className="text-2xl font-bold text-foreground">{stats.totalOrders}</h3>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Pending</p>
                    <h3 className="text-2xl font-bold text-foreground">{stats.pendingOrders}</h3>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center shrink-0">
                    <CakeSlice className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Sweets</p>
                    <h3 className="text-2xl font-bold text-foreground">{stats.totalSweets}</h3>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="col-span-1 border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="font-serif text-xl">Recent Orders</CardTitle>
              <Link href="/admin/orders" className="text-sm text-primary hover:underline font-medium">View All</Link>
            </CardHeader>
            <CardContent>
              {stats.recentOrders && stats.recentOrders.length > 0 ? (
                <div className="space-y-4 mt-4">
                  {stats.recentOrders.map(order => (
                    <div key={order.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border">
                      <div className="flex flex-col">
                        <span className="font-bold font-mono text-sm">{order.orderId}</span>
                        <span className="text-foreground font-medium">{order.customerName}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-bold text-primary">₹{order.totalPrice}</span>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          order.status === "Pending" ? "bg-amber-100 text-amber-700" :
                          order.status === "Preparing" ? "bg-blue-100 text-blue-700" :
                          "bg-green-100 text-green-700"
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">No recent orders.</p>
              )}
            </CardContent>
          </Card>
        </>
      ) : null}
    </AdminLayout>
  );
}
