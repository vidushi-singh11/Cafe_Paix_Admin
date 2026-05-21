import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";

export interface OptionValue {
  id: string;
  value: string;
  priceAdjustment: number;
  isAvailable: boolean;
}

export interface OptionGroup {
  id: string;
  name: string;
  isRequired: boolean;
  values: OptionValue[];
}

export interface Addon {
  id: string;
  name: string;
  price: number;
  isAvailable: boolean;
}

interface WizardState {
  // Step 1
  name: string;
  description: string;
  categoryId: string;
  basePrice: number;
  imageUrl: string;
  prepTime: number;
  isAvailable: boolean;
  isFeatured: boolean;
  
  // Step 2
  options: OptionGroup[];
  
  // Step 3
  addons: Addon[];
  
  // Navigation & UI State
  currentStep: 1 | 2 | 3;
  isSubmitting: boolean;
  isOpen: boolean;
  errors: Record<string, string>;

  // Actions
  setField: <K extends keyof WizardState>(field: K, value: WizardState[K]) => void;
  addOptionGroup: () => void;
  updateOptionGroup: (id: string, updates: Partial<OptionGroup>) => void;
  removeOptionGroup: (id: string) => void;
  addValueToOption: (optionId: string) => void;
  updateOptionValue: (optionId: string, valueId: string, updates: Partial<OptionValue>) => void;
  removeOptionValue: (optionId: string, valueId: string) => void;
  addAddon: () => void;
  updateAddon: (id: string, updates: Partial<Addon>) => void;
  removeAddon: (id: string) => void;
  nextStep: () => void;
  prevStep: () => void;
  reset: () => void;
  openWizard: () => void;
  closeWizard: () => void;
}

const initialState = {
  name: "",
  description: "",
  categoryId: "",
  basePrice: 0,
  imageUrl: "",
  prepTime: 5,
  isAvailable: true,
  isFeatured: false,
  options: [],
  addons: [],
  currentStep: 1 as const,
  isSubmitting: false,
  isOpen: false,
  errors: {},
};

export const useMenuWizardStore = create<WizardState>((set) => ({
  ...initialState,

  setField: (field, value) => set((state) => ({ ...state, [field]: value })),

  addOptionGroup: () => set((state) => ({
    options: [
      ...state.options,
      {
        id: uuidv4(),
        name: "",
        isRequired: false,
        values: [{ id: uuidv4(), value: "", priceAdjustment: 0, isAvailable: true }],
      },
    ],
  })),

  updateOptionGroup: (id, updates) => set((state) => ({
    options: state.options.map((opt) => (opt.id === id ? { ...opt, ...updates } : opt)),
  })),

  removeOptionGroup: (id) => set((state) => ({
    options: state.options.filter((opt) => opt.id !== id),
  })),

  addValueToOption: (optionId) => set((state) => ({
    options: state.options.map((opt) => 
      opt.id === optionId 
        ? { ...opt, values: [...opt.values, { id: uuidv4(), value: "", priceAdjustment: 0, isAvailable: true }] }
        : opt
    ),
  })),

  updateOptionValue: (optionId, valueId, updates) => set((state) => ({
    options: state.options.map((opt) => 
      opt.id === optionId 
        ? { ...opt, values: opt.values.map((v) => (v.id === valueId ? { ...v, ...updates } : v)) }
        : opt
    ),
  })),

  removeOptionValue: (optionId, valueId) => set((state) => ({
    options: state.options.map((opt) => 
      opt.id === optionId 
        ? { ...opt, values: opt.values.filter((v) => v.id !== valueId) }
        : opt
    ),
  })),

  addAddon: () => set((state) => ({
    addons: [...state.addons, { id: uuidv4(), name: "", price: 0, isAvailable: true }],
  })),

  updateAddon: (id, updates) => set((state) => ({
    addons: state.addons.map((a) => (a.id === id ? { ...a, ...updates } : a)),
  })),

  removeAddon: (id) => set((state) => ({
    addons: state.addons.filter((a) => a.id !== id),
  })),

  nextStep: () => set((state) => ({ currentStep: Math.min(state.currentStep + 1, 3) as any })),
  prevStep: () => set((state) => ({ currentStep: Math.max(state.currentStep - 1, 1) as any })),
  reset: () => set(initialState),
  openWizard: () => set({ isOpen: true }),
  closeWizard: () => set({ isOpen: false }),
}));
