import { create } from "zustand";
import { supabase } from "@/lib/supabase";
import type { Order, OrderWithItems, OrderStatus } from "@/lib/database.types";

// Map DB status to display labels
export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "New",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const KANBAN_COLUMNS: { title: string; status: OrderStatus; color: string }[] = [
  { title: "New Orders", status: "pending", color: "bg-admin-primary/10 border-admin-primary/20" },
  { title: "Confirmed", status: "confirmed", color: "bg-admin-accent/10 border-admin-accent/20" },
  { title: "Preparing", status: "preparing", color: "bg-admin-warning/10 border-admin-warning/20" },
  { title: "Ready for Pickup", status: "ready", color: "bg-admin-success/10 border-admin-success/20" },
];

interface OrderState {
  orders: OrderWithItems[];
  isLoading: boolean;
  error: string | null;
  fetchOrders: () => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  subscribeToOrders: () => () => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  isLoading: true,
  error: null,

  fetchOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            *,
            order_item_customizations (*),
            order_item_addons (*)
          )
        `)
        .in("status", ["pending", "confirmed", "preparing", "ready"])
        .order("created_at", { ascending: false });

      if (error) throw error;
      set({ orders: (data as OrderWithItems[]) || [], isLoading: false });
    } catch (err: any) {
      console.error("Fetch orders error:", err);
      set({ error: err.message, isLoading: false });
    }
  },

  updateOrderStatus: async (orderId, status) => {
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", orderId);

      if (error) throw error;

      // Optimistic update
      set((state) => ({
        orders: state.orders
          .map((o) => (o.id === orderId ? { ...o, status } : o))
          .filter((o) => !["completed", "cancelled"].includes(o.status)),
      }));
    } catch (err: any) {
      console.error("Status update error:", err);
    }
  },

  subscribeToOrders: () => {
    const channel = supabase
      .channel("admin-orders")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        async (payload) => {
          // Fetch full order with items
          const { data } = await supabase
            .from("orders")
            .select(`
              *,
              order_items (
                *,
                order_item_customizations (*),
                order_item_addons (*)
              )
            `)
            .eq("id", payload.new.id)
            .single();

          if (data) {
            set((state) => ({
              orders: [data as OrderWithItems, ...state.orders],
            }));

            // Play notification sound if howler is available
            try {
              const { Howl } = await import("howler");
              new Howl({
                src: ["https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3"],
                volume: 0.5,
              }).play();
            } catch {
              // Howler not available, skip
            }
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders" },
        async (payload) => {
          const updated = payload.new as Order;
          if (["completed", "cancelled"].includes(updated.status)) {
            set((state) => ({
              orders: state.orders.filter((o) => o.id !== updated.id),
            }));
          } else {
            // Re-fetch full order
            const { data } = await supabase
              .from("orders")
              .select(`
                *,
                order_items (
                  *,
                  order_item_customizations (*),
                  order_item_addons (*)
                )
              `)
              .eq("id", updated.id)
              .single();

            if (data) {
              set((state) => ({
                orders: state.orders.map((o) =>
                  o.id === updated.id ? (data as OrderWithItems) : o
                ),
              }));
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
}));
