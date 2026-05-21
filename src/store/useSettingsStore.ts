import { create } from "zustand";
import { supabase } from "@/lib/supabase";
import type { CafeSettings } from "@/lib/database.types";

interface SettingsState {
  settings: CafeSettings | null;
  isLoading: boolean;
  error: string | null;
  fetchSettings: () => Promise<void>;
  updateSettings: (updates: Partial<CafeSettings>) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: null,
  isLoading: true,
  error: null,

  fetchSettings: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from("cafe_settings")
        .select("*")
        .limit(1)
        .single();

      // Ignore standard 406 row not found error if we need to seed it or just handle standard errors
      if (error && error.code !== 'PGRST116') throw error;
      
      set({ settings: (data as CafeSettings) || null, isLoading: false });
    } catch (err: any) {
      console.error("Fetch settings error:", err);
      set({ error: err.message, isLoading: false });
    }
  },

  updateSettings: async (updates) => {
    const currentSettings = get().settings;
    if (!currentSettings) return;

    try {
      const { data, error } = await supabase
        .from("cafe_settings")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", currentSettings.id)
        .select()
        .single();

      if (error) throw error;
      if (data) {
        set({ settings: data as CafeSettings });
      }
    } catch (err: any) {
      console.error("Update settings error:", err);
      throw err;
    }
  },
}));
