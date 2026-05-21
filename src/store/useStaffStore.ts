import { create } from "zustand";
import { supabase } from "@/lib/supabase";
import type { Staff, StaffRole } from "@/lib/database.types";

interface StaffState {
  staffMembers: Staff[];
  isLoading: boolean;
  error: string | null;
  fetchStaff: () => Promise<void>;
  addStaff: (staff: Partial<Staff>) => Promise<void>;
  updateStaff: (id: string, updates: Partial<Staff>) => Promise<void>;
  deactivateStaff: (id: string) => Promise<void>;
}

export const useStaffStore = create<StaffState>((set, get) => ({
  staffMembers: [],
  isLoading: true,
  error: null,

  fetchStaff: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from("staff")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      set({ staffMembers: (data as Staff[]) || [], isLoading: false });
    } catch (err: any) {
      console.error("Fetch staff error:", err);
      set({ error: err.message, isLoading: false });
    }
  },

  addStaff: async (staffData) => {
    try {
      const { data, error } = await supabase
        .from("staff")
        .insert(staffData)
        .select()
        .single();
      
      if (error) throw error;
      if (data) {
        set((state) => ({ staffMembers: [data as Staff, ...state.staffMembers] }));
      }
    } catch (err: any) {
      console.error("Add staff error:", err);
      throw err;
    }
  },

  updateStaff: async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from("staff")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      if (data) {
        set((state) => ({
          staffMembers: state.staffMembers.map((s) => (s.id === id ? (data as Staff) : s)),
        }));
      }
    } catch (err: any) {
      console.error("Update staff error:", err);
      throw err;
    }
  },

  deactivateStaff: async (id) => {
    try {
      const { data, error } = await supabase
        .from("staff")
        .update({ is_active: false })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      if (data) {
        set((state) => ({
          staffMembers: state.staffMembers.map((s) => (s.id === id ? (data as Staff) : s)),
        }));
      }
    } catch (err: any) {
      console.error("Deactivate staff error:", err);
      throw err;
    }
  },
}));
