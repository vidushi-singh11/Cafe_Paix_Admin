"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { OrderWithItems, OrderStatus } from "@/lib/database.types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Download, Loader2, ChevronRight, Clock } from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

const STATUS_COLORS: Record<string, string> = {
  completed: "bg-admin-success/10 text-admin-success border-admin-success/20",
  cancelled: "bg-admin-danger/10 text-admin-danger border-admin-danger/20",
};

export default function HistoryPage() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "cancelled">("all");

  const fetchHistory = async () => {
    setIsLoading(true);
    let query = supabase
      .from("orders")
      .select(`
        *,
        order_items (
          *,
          order_item_customizations (*),
          order_item_addons (*)
        ),
        order_status_history (*)
      `)
      .in("status", ["completed", "cancelled"])
      .order("created_at", { ascending: false })
      .limit(100);

    if (statusFilter !== "all") {
      query = query.eq("status", statusFilter);
    }

    if (search) {
      query = query.or(`customer_name.ilike.%${search}%,customer_phone.ilike.%${search}%,order_number.ilike.%${search}%`);
    }

    const { data, error } = await query;
    if (!error && data) {
      setOrders(data as OrderWithItems[]);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, [statusFilter]);

  const handleSearch = () => fetchHistory();

  const exportCSV = () => {
    const headers = ["Order #", "Customer", "Phone", "Status", "Total", "Date"];
    const rows = orders.map((o) => [
      o.order_number || o.id.slice(0, 8),
      o.customer_name,
      o.customer_phone || "",
      o.status,
      `$${Number(o.total_amount).toFixed(2)}`,
      format(new Date(o.created_at), "yyyy-MM-dd HH:mm"),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cafe-paix-history-${format(new Date(), "yyyyMMdd")}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Order History</h2>
          <p className="text-muted-foreground">View completed and cancelled orders.</p>
        </div>
        <Button variant="outline" className="gap-2" onClick={exportCSV}>
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, or order #..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "completed", "cancelled"] as const).map((s) => (
            <Button
              key={s}
              variant={statusFilter === s ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(s)}
              className={statusFilter === s ? "bg-admin-primary text-background" : ""}
            >
              {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card className="glass-morphic border-none">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              No orders found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow
                    key={order.id}
                    className="cursor-pointer hover:bg-white/5"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <TableCell className="font-bold">{order.order_number || `#${order.id.slice(0, 6)}`}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{order.customer_name}</p>
                        <p className="text-xs text-muted-foreground">{order.customer_phone}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                      {order.order_items?.map((i) => `${i.quantity}x ${i.item_name}`).join(", ")}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={STATUS_COLORS[order.status] || ""}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-bold">${Number(order.total_amount).toFixed(2)}</TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">
                      {format(new Date(order.created_at), "MMM d, HH:mm")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Detail Sheet */}
      {selectedOrder && (
        <Sheet open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
          <SheetContent className="w-[400px] sm:w-[540px] glass-morphic border-l border-white/10 p-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-8 space-y-8">
                <SheetHeader className="text-left space-y-4">
                  <Badge variant="outline" className="border-primary/30 text-primary w-fit">
                    {selectedOrder.order_number || `#${selectedOrder.id.slice(0, 8)}`}
                  </Badge>
                  <SheetTitle className="text-3xl font-bold">{selectedOrder.customer_name}</SheetTitle>
                  <SheetDescription>{selectedOrder.customer_phone}</SheetDescription>
                </SheetHeader>

                <Separator className="bg-white/5" />

                {/* Items */}
                <div className="space-y-3">
                  <h4 className="font-bold text-primary uppercase tracking-wider text-sm">Items</h4>
                  {selectedOrder.order_items?.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>{item.quantity}x {item.item_name}</span>
                      <span className="font-bold">${Number(item.line_total).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <Separator className="bg-white/5" />
                <div className="flex justify-between text-2xl font-bold">
                  <span>Total</span>
                  <span className="text-admin-primary">${Number(selectedOrder.total_amount).toFixed(2)}</span>
                </div>

                {/* Audit Trail */}
                {selectedOrder.order_status_history && selectedOrder.order_status_history.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-primary uppercase tracking-wider text-sm">Status Timeline</h4>
                    {selectedOrder.order_status_history
                      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
                      .map((h) => (
                        <div key={h.id} className="flex items-center gap-3 text-sm">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span className="text-muted-foreground">
                            {format(new Date(h.created_at), "HH:mm:ss")}
                          </span>
                          <ChevronRight className="w-3 h-3 text-muted-foreground" />
                          <Badge variant="outline" className={STATUS_COLORS[h.to_status] || "border-white/20"}>
                            {h.to_status}
                          </Badge>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </ScrollArea>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
