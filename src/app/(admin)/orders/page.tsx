"use client";

import React, { useState, useEffect } from "react";
import { useOrderStore, KANBAN_COLUMNS, STATUS_LABELS } from "@/store/useOrderStore";
import type { OrderWithItems, OrderStatus } from "@/lib/database.types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Clock, 
  CheckCircle2, 
  MoreVertical,
  Timer,
  AlertCircle,
  Loader2
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

export default function ActiveOrdersPage() {
  const { orders, isLoading, fetchOrders, updateOrderStatus, subscribeToOrders } = useOrderStore();
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);

  useEffect(() => {
    fetchOrders();
    const unsubscribe = subscribeToOrders();
    return unsubscribe;
  }, [fetchOrders, subscribeToOrders]);

  const filterOrders = (status: OrderStatus) => orders.filter((o) => o.status === status);

  if (isLoading) {
    return (
      <div className="h-[calc(100vh-140px)] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Active Pipeline</h2>
          <p className="text-muted-foreground">Manage real-time order flow and kitchen status.</p>
        </div>
        <div className="flex gap-3">
          <Badge variant="outline" className="h-8 px-4 glass-morphic border-primary/20 text-primary animate-pulse">
            <div className="w-2 h-2 rounded-full bg-primary mr-2" />
            Live Feed Active
          </Badge>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-6 min-h-0">
        {KANBAN_COLUMNS.map((column) => (
          <div key={column.status} className={`flex flex-col rounded-2xl border ${column.color} glass-morphic overflow-hidden`}>
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
              <h3 className="font-bold text-lg">{column.title}</h3>
              <Badge variant="secondary" className="bg-white/10">
                {filterOrders(column.status).length}
              </Badge>
            </div>
            
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {filterOrders(column.status).map((order) => (
                  <OrderCard 
                    key={order.id} 
                    order={order} 
                    onClick={() => setSelectedOrder(order)}
                    onStatusUpdate={updateOrderStatus}
                  />
                ))}
                {filterOrders(column.status).length === 0 && (
                  <div className="h-32 flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-white/5 rounded-xl">
                    <p className="text-sm">No {column.title.toLowerCase()}</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        ))}
      </div>

      <OrderDetailsSheet 
        order={selectedOrder} 
        open={!!selectedOrder} 
        onOpenChange={(open) => !open && setSelectedOrder(null)}
        onStatusUpdate={updateOrderStatus}
      />
    </div>
  );
}

function OrderCard({ 
  order, 
  onClick,
  onStatusUpdate
}: { 
  order: OrderWithItems; 
  onClick: () => void;
  onStatusUpdate: (id: string, status: OrderStatus) => Promise<void>;
}) {
  const isUrgent = order.status === "preparing" && order.updated_at &&
    (Date.now() - new Date(order.updated_at).getTime() > 1000 * 60 * 10);

  const nextStatusMap: Partial<Record<OrderStatus, { label: string; status: OrderStatus; className: string }>> = {
    pending: { label: "Confirm", status: "confirmed", className: "bg-admin-primary hover:bg-admin-primary/80" },
    confirmed: { label: "Start Prep", status: "preparing", className: "bg-admin-warning hover:bg-admin-warning/80" },
    preparing: { label: "Ready", status: "ready", className: "bg-admin-success hover:bg-admin-success/80" },
    ready: { label: "Hand Over", status: "completed", className: "bg-admin-accent hover:bg-admin-accent/80" },
  };

  const nextAction = nextStatusMap[order.status];
  const itemSummary = order.order_items?.map((i) => `${i.quantity}x ${i.item_name}`).join(", ") || "No items";

  return (
    <Card 
      className={`group cursor-pointer transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] border-white/10 shadow-lg ${
        isUrgent ? "ring-1 ring-admin-danger/50" : ""
      }`}
      onClick={onClick}
    >
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold">{order.order_number || `#${order.id.slice(0, 6)}`}</span>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
          </div>
        </div>

        <div>
          <p className="font-semibold text-foreground">{order.customer_name}</p>
          <p className="text-sm text-muted-foreground line-clamp-1">{itemSummary}</p>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex gap-2">
            {order.notes && (
              <Badge variant="outline" className="bg-admin-accent/10 text-admin-accent border-admin-accent/20 text-[10px] h-5">
                Note
              </Badge>
            )}
            <Badge variant="outline" className="bg-admin-success/10 text-admin-success border-admin-success/20 text-[10px] h-5">
              ${Number(order.total_amount).toFixed(2)}
            </Badge>
          </div>
          
          {nextAction && (
            <Button 
              size="sm" 
              className={`h-8 text-background px-3 ${nextAction.className}`}
              onClick={(e) => {
                e.stopPropagation();
                onStatusUpdate(order.id, nextAction.status);
              }}
            >
              {nextAction.label}
            </Button>
          )}
        </div>
        
        {order.estimated_ready_at && order.status === "preparing" && (
          <div className={`flex items-center gap-2 text-[10px] font-medium pt-1 ${
            isUrgent ? "text-admin-danger" : "text-admin-warning"
          }`}>
            <Timer className="w-3 h-3" />
            ETA: {new Date(order.estimated_ready_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            {isUrgent && <span className="uppercase tracking-widest ml-1">Urgent!</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function OrderDetailsSheet({ 
  order, 
  open, 
  onOpenChange,
  onStatusUpdate
}: { 
  order: OrderWithItems | null; 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
  onStatusUpdate: (id: string, status: OrderStatus) => Promise<void>;
}) {
  if (!order) return null;

  const nextStatusMap: Record<string, OrderStatus> = {
    pending: "confirmed",
    confirmed: "preparing",
    preparing: "ready",
    ready: "completed",
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[540px] glass-morphic border-l border-white/10 p-0 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-8 space-y-8">
            <SheetHeader className="text-left space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="border-primary/30 text-primary">
                  {order.order_number || `Order #${order.id.slice(0, 8)}`}
                </Badge>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <SheetTitle className="text-3xl font-bold">{order.customer_name}</SheetTitle>
              <SheetDescription className="text-base">
                {order.customer_phone || "No phone number provided"}
                {order.table_number && ` • ${order.table_number}`}
              </SheetDescription>
            </SheetHeader>

            <Separator className="bg-white/5" />

            <div className="space-y-4">
              <h4 className="font-bold text-lg uppercase tracking-wider text-primary">Items</h4>
              <div className="space-y-4">
                {order.order_items?.map((item) => (
                  <div key={item.id} className="flex justify-between items-start group">
                    <div className="flex gap-4">
                      <div className="w-8 h-8 rounded bg-secondary flex items-center justify-center font-bold text-primary">
                        {item.quantity}
                      </div>
                      <div>
                        <p className="font-semibold text-lg">{item.item_name}</p>
                        {item.order_item_customizations?.map((c) => (
                          <p key={c.id} className="text-sm text-muted-foreground">
                            • {c.option_name}: {c.value_label}
                            {c.price_adjustment > 0 && ` (+$${Number(c.price_adjustment).toFixed(2)})`}
                          </p>
                        ))}
                        {item.order_item_addons?.map((a) => (
                          <p key={a.id} className="text-sm text-primary/70">
                            + {a.addon_name} (+${Number(a.addon_price).toFixed(2)})
                          </p>
                        ))}
                      </div>
                    </div>
                    <p className="font-bold text-lg">${Number(item.line_total).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>

            {order.notes && (
              <div className="bg-admin-accent/5 border border-admin-accent/20 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-admin-accent font-bold text-sm uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4" />
                  Special Requests
                </div>
                <p className="text-sm italic text-muted-foreground">&quot;{order.notes}&quot;</p>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex justify-between items-center text-muted-foreground">
                <span>Subtotal</span>
                <span>${Number(order.subtotal).toFixed(2)}</span>
              </div>
              <Separator className="bg-white/5" />
              <div className="flex justify-between items-center text-2xl font-bold">
                <span>Total</span>
                <span className="text-admin-primary">${Number(order.total_amount).toFixed(2)}</span>
              </div>
            </div>

            <div className="pt-4 grid grid-cols-2 gap-4">
              {order.status === "pending" ? (
                <>
                  <Button 
                    variant="outline" 
                    className="h-12 border-admin-danger/30 text-admin-danger hover:bg-admin-danger/10"
                    onClick={() => {
                      onStatusUpdate(order.id, "cancelled");
                      onOpenChange(false);
                    }}
                  >
                    Reject Order
                  </Button>
                  <Button 
                    className="h-12 bg-admin-primary hover:bg-admin-primary/90 text-background"
                    onClick={() => {
                      onStatusUpdate(order.id, "confirmed");
                      onOpenChange(false);
                    }}
                  >
                    Confirm Order
                  </Button>
                </>
              ) : (
                <Button 
                  className="col-span-2 h-12 bg-admin-primary hover:bg-admin-primary/90 text-background"
                  onClick={() => {
                    const next = nextStatusMap[order.status];
                    if (next) {
                      onStatusUpdate(order.id, next);
                      onOpenChange(false);
                    }
                  }}
                  disabled={!nextStatusMap[order.status]}
                >
                  {order.status === "confirmed" && "Start Preparing"}
                  {order.status === "preparing" && "Mark as Ready"}
                  {order.status === "ready" && "Confirm Hand Over"}
                  {order.status === "completed" && "Already Completed"}
                </Button>
              )}
            </div>
            
            {order.estimated_ready_at && (
              <div className="text-center text-sm text-muted-foreground">
                <Timer className="w-4 h-4 inline mr-1" />
                ETA: {new Date(order.estimated_ready_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
