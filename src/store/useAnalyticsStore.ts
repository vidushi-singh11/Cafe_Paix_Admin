import { create } from "zustand";
import { supabase } from "@/lib/supabase";

interface AnalyticsData {
  todayRevenue: number;
  todayOrders: number;
  pendingCount: number;
  completedToday: number;
  avgPrepTime: number;
  popularItems: { name: string; count: number }[];
  recentOrders: any[];
}

interface AnalyticsState extends AnalyticsData {
  isLoading: boolean;
  fetchAnalytics: () => Promise<void>;
}

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  todayRevenue: 0,
  todayOrders: 0,
  pendingCount: 0,
  completedToday: 0,
  avgPrepTime: 0,
  popularItems: [],
  recentOrders: [],
  isLoading: true,

  fetchAnalytics: async () => {
    set({ isLoading: true });
    const today = new Date().toISOString().split("T")[0];

    try {
      // Today's completed orders
      const { data: completed } = await supabase
        .from("orders")
        .select("total_amount, created_at")
        .eq("status", "completed")
        .gte("created_at", `${today}T00:00:00`);

      const todayRevenue = (completed || []).reduce((s, o) => s + Number(o.total_amount), 0);
      const completedToday = completed?.length || 0;

      // Pending count
      const { count: pendingCount } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

      // Today's total orders
      const { count: todayOrders } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .gte("created_at", `${today}T00:00:00`);

      // Popular items (from order_items)
      const { data: orderItems } = await supabase
        .from("order_items")
        .select("item_name, quantity")
        .gte("created_at", `${today}T00:00:00`);

      const itemCounts: Record<string, number> = {};
      (orderItems || []).forEach((oi) => {
        itemCounts[oi.item_name] = (itemCounts[oi.item_name] || 0) + oi.quantity;
      });
      const popularItems = Object.entries(itemCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Recent orders
      const { data: recent } = await supabase
        .from("orders")
        .select("*, order_items(item_name, quantity)")
        .order("created_at", { ascending: false })
        .limit(5);

      set({
        todayRevenue,
        todayOrders: todayOrders || 0,
        pendingCount: pendingCount || 0,
        completedToday,
        avgPrepTime: 0, // Would need status history timestamps to calculate
        popularItems,
        recentOrders: recent || [],
        isLoading: false,
      });
    } catch (err) {
      console.error("Analytics error:", err);
      set({ isLoading: false });
    }
  },
}));
