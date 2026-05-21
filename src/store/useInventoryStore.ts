import { create } from "zustand";
import { supabase } from "@/lib/supabase";
import type { InventoryItem } from "@/lib/database.types";

interface InventoryState {
  items: InventoryItem[];
  lowStockItems: InventoryItem[];
  isLoading: boolean;
  fetchInventory: () => Promise<void>;
  updateStock: (itemId: string, newStock: number) => Promise<void>;
}

export const useInventoryStore = create<InventoryState>((set) => ({
  items: [],
  lowStockItems: [],
  isLoading: true,

  fetchInventory: async () => {
    set({ isLoading: true });
    const { data, error } = await supabase
      .from("inventory_items")
      .select("*")
      .order("name");

    if (!error && data) {
      const items = data as InventoryItem[];
      set({
        items,
        lowStockItems: items.filter((i) => i.current_stock <= i.low_stock_threshold),
        isLoading: false,
      });
    } else {
      set({ isLoading: false });
    }
  },

  updateStock: async (itemId, newStock) => {
    const { error } = await supabase
      .from("inventory_items")
      .update({ current_stock: newStock })
      .eq("id", itemId);

    if (!error) {
      set((state) => {
        const items = state.items.map((i) =>
          i.id === itemId ? { ...i, current_stock: newStock } : i
        );
        return {
          items,
          lowStockItems: items.filter((i) => i.current_stock <= i.low_stock_threshold),
        };
      });
    }
  },
}));
