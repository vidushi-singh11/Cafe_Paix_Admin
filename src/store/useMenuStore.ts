import { create } from "zustand";
import { supabase } from "@/lib/supabase";
import type {
  MenuItem,
  MenuCategory,
  MenuItemOptionWithValues,
  MenuItemAddon,
} from "@/lib/database.types";

export interface OptionValuePayload {
  label: string;
  price_adjustment: number;
  is_default: boolean;
  display_order: number;
}

export interface OptionPayload {
  name: string;
  is_required: boolean;
  display_order: number;
  values: OptionValuePayload[];
}

export interface AddonPayload {
  name: string;
  price: number;
  is_available?: boolean;
  display_order: number;
}

export interface AdminMenuItem extends MenuItem {
  menu_categories?: Pick<MenuCategory, "id" | "name" | "display_order"> | null;
  menu_item_options?: MenuItemOptionWithValues[];
  menu_item_addons?: MenuItemAddon[];
}

interface MenuState {
  categories: MenuCategory[];
  items: AdminMenuItem[];
  isLoading: boolean;
  error: string | null;
  fetchMenu: () => Promise<void>;
  addMenuItem: (item: Partial<MenuItem>, options?: OptionPayload[], addons?: AddonPayload[]) => Promise<void>;
  updateMenuItem: (
    id: string,
    updates: Partial<MenuItem>,
    options?: OptionPayload[],
    addons?: AddonPayload[],
  ) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>; // soft delete
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

async function readErrorResponse(response: Response): Promise<string> {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const payload = (await response.json()) as { error?: string; message?: string };
    return payload.error || payload.message || `Request failed (${response.status})`;
  }

  const text = await response.text();
  if (text.includes("<!DOCTYPE") || text.includes("<html")) {
    return `Server returned HTML instead of JSON (${response.status}).`;
  }

  return text || `Request failed (${response.status})`;
}

export const useMenuStore = create<MenuState>((set) => ({
  categories: [],
  items: [],
  isLoading: true,
  error: null,

  fetchMenu: async () => {
    set({ isLoading: true, error: null });
    try {
      // Fetch categories
      const { data: catData, error: catErr } = await supabase
        .from("menu_categories")
        .select("*")
        .eq("is_active", true)
        .order("display_order");

      if (catErr) throw catErr;

      // Fetch items with nested details from admin API
      const response = await fetch("/api/admin/menu-items");
      if (!response.ok) {
        throw new Error(await readErrorResponse(response));
      }

      const itemData = (await response.json()) as AdminMenuItem[];

      set({ 
        categories: (catData as MenuCategory[]) || [], 
        items: itemData || [],
        isLoading: false 
      });
    } catch (err: unknown) {
      console.error("Fetch menu error:", err);
      set({ error: getErrorMessage(err), isLoading: false });
    }
  },

  addMenuItem: async (item, options = [], addons = []) => {
    try {
      const response = await fetch('/api/admin/menu-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item, options, addons }),
      });
      
      if (!response.ok) {
        throw new Error(await readErrorResponse(response));
      }

      const newItem = await response.json();
      set((state) => ({ items: [...state.items, newItem as AdminMenuItem] }));
    } catch (err: unknown) {
      console.error("Add item error:", err);
      throw err;
    }
  },

  updateMenuItem: async (id, updates, options, addons) => {
    try {
      const payload: {
        item: Partial<MenuItem>;
        options?: OptionPayload[];
        addons?: AddonPayload[];
      } = { item: updates };

      if (options) payload.options = options;
      if (addons) payload.addons = addons;

      const response = await fetch(`/api/admin/menu-items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(await readErrorResponse(response));
      }
      
      const data = await response.json();
      set((state) => ({
        items: state.items.map((i) => (i.id === id ? (data as AdminMenuItem) : i)),
      }));
    } catch (err: unknown) {
      console.error("Update item error:", err);
      throw err;
    }
  },

  deleteMenuItem: async (id) => {
    try {
      const response = await fetch(`/api/admin/menu-items/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(await readErrorResponse(response));
      }

      set((state) => ({
        items: state.items.filter((i) => i.id !== id),
      }));
    } catch (err: unknown) {
      console.error("Delete item error:", err);
      throw err;
    }
  },
}));
