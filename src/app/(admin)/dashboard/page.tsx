"use client";

import React, { useEffect } from "react";
import { 
  TrendingUp, 
  Clock, 
  ShoppingBag,
  ArrowUpRight,
  Loader2,
  AlertTriangle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAnalyticsStore } from "@/store/useAnalyticsStore";
import { useInventoryStore } from "@/store/useInventoryStore";
import { formatDistanceToNow } from "date-fns";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-admin-primary/10 text-admin-primary border-admin-primary/20",
  confirmed: "bg-admin-accent/10 text-admin-accent border-admin-accent/20",
  preparing: "bg-admin-warning/10 text-admin-warning border-admin-warning/20",
  ready: "bg-admin-success/10 text-admin-success border-admin-success/20",
  completed: "bg-green-500/10 text-green-400 border-green-500/20",
};

const PROGRESS_COLORS = [
  "bg-admin-primary",
  "bg-admin-accent",
  "bg-admin-warning",
  "bg-admin-success",
  "bg-admin-danger",
];

export default function DashboardPage() {
  const analytics = useAnalyticsStore();
  const inventory = useInventoryStore();

  useEffect(() => {
    analytics.fetchAnalytics();
    inventory.fetchInventory();
  }, []);

  if (analytics.isLoading) {
    return (
      <div className="h-[50vh] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  const stats = [
    {
      title: "Today's Revenue",
      value: `$${analytics.todayRevenue.toFixed(2)}`,
      description: `${analytics.completedToday} orders completed`,
      icon: TrendingUp,
      color: "text-admin-success"
    },
    {
      title: "Pending Orders",
      value: String(analytics.pendingCount),
      description: "Needs approval",
      icon: Clock,
      color: "text-admin-warning"
    },
    {
      title: "Completed Today",
      value: String(analytics.completedToday),
      description: `${analytics.todayOrders} total placed`,
      icon: ShoppingBag,
      color: "text-admin-primary"
    },
    {
      title: "Total Orders Today",
      value: String(analytics.todayOrders),
      description: "All statuses",
      icon: Clock,
      color: "text-admin-accent"
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard Overview</h2>
        <p className="text-muted-foreground">Welcome back. Here&apos;s what&apos;s happening at Cafe Paix today.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="glass-morphic border-none shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg bg-secondary/50 ${stat.color}`}>
                <stat.icon className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="flex items-center gap-1 mt-1">
                <ArrowUpRight className="w-3 h-3 text-admin-success" />
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        {/* Recent Orders */}
        <Card className="lg:col-span-4 glass-morphic border-none">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.recentOrders.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No orders yet today</p>
              ) : (
                analytics.recentOrders.map((order: any) => (
                  <div key={order.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border/50">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                        {order.order_number ? `#${order.order_number.split('-').pop()}` : '#'}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{order.customer_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.order_items?.map((i: any) => `${i.quantity}x ${i.item_name}`).join(', ') || 'No items'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className={STATUS_COLORS[order.status] || ""}>
                        {order.status}
                      </Badge>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Popular Items + Low Stock */}
        <Card className="lg:col-span-3 glass-morphic border-none">
          <CardHeader>
            <CardTitle>Popular Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {analytics.popularItems.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No data yet</p>
              ) : (
                analytics.popularItems.map((item, idx) => {
                  const maxCount = analytics.popularItems[0]?.count || 1;
                  return (
                    <div key={item.name} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{item.name}</span>
                        <span className="text-muted-foreground">{item.count} orders</span>
                      </div>
                      <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${PROGRESS_COLORS[idx % PROGRESS_COLORS.length]} rounded-full transition-all duration-500`} 
                          style={{ width: `${(item.count / maxCount) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Low Stock Alerts */}
            {inventory.lowStockItems.length > 0 && (
              <div className="mt-8 space-y-3">
                <h4 className="font-bold text-sm uppercase tracking-wider text-admin-danger flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Low Stock Alerts
                </h4>
                {inventory.lowStockItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-2 rounded-lg bg-admin-danger/5 border border-admin-danger/10">
                    <span className="text-sm font-medium">{item.name}</span>
                    <span className="text-xs text-admin-danger font-bold">
                      {item.current_stock} {item.unit} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
