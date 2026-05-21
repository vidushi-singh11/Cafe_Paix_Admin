"use client";

import React, { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, CheckCircle2, ChevronRight, ChevronLeft, Plus, Trash2, GripVertical } from "lucide-react";
import type { MenuCategory, MenuItem } from "@/lib/database.types";
import { useMenuStore, OptionPayload, AddonPayload } from "@/store/useMenuStore";
import { toast } from "sonner";

interface AddMenuItemWizardProps {
  isOpen: boolean;
  onClose: () => void;
  categories: MenuCategory[];
}

export function AddMenuItemWizard({ isOpen, onClose, categories }: AddMenuItemWizardProps) {
  const { addMenuItem, items, fetchMenu } = useMenuStore();
  
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Base Item
  const [newItem, setNewItem] = useState<Partial<MenuItem>>({
    name: "",
    description: "",
    base_price: 0,
    category_id: "",
    image_url: "",
    prep_time_minutes: 5,
    display_order: items.length + 1
  });

  // Step 2: Options
  const [options, setOptions] = useState<OptionPayload[]>([]);

  // Step 3: Addons
  const [addons, setAddons] = useState<AddonPayload[]>([]);

  const handleNext = () => {
    if (step === 1) {
      if (!newItem.name || !newItem.category_id || newItem.base_price === undefined) {
        return toast.error("Name, Category, and Base Price are required.");
      }
    }
    setStep(prev => prev + 1);
  };

  const handleBack = () => setStep(prev => prev - 1);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await addMenuItem(newItem, options, addons);
      toast.success("Menu item created with customizations!");
      onClose();
      
      // Reset State
      setStep(1);
      setNewItem({ name: "", description: "", base_price: 0, category_id: "", image_url: "", prep_time_minutes: 5, display_order: items.length + 1 });
      setOptions([]);
      setAddons([]);
      
      await fetchMenu();
    } catch (e: any) {
      toast.error(e.message || "Failed to create menu item");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Option Builders ---
  const addOptionGroup = () => {
    setOptions([...options, { name: "", is_required: true, display_order: options.length + 1, values: [] }]);
  };

  const updateOptionGroup = (idx: number, updates: Partial<OptionPayload>) => {
    const newOps = [...options];
    newOps[idx] = { ...newOps[idx], ...updates };
    setOptions(newOps);
  };

  const removeOptionGroup = (idx: number) => {
    setOptions(options.filter((_, i) => i !== idx));
  };

  const addOptionValue = (optIdx: number) => {
    const newOps = [...options];
    newOps[optIdx].values.push({ label: "", price_adjustment: 0, is_default: false, display_order: newOps[optIdx].values.length + 1 });
    setOptions(newOps);
  };

  const updateOptionValue = (optIdx: number, valIdx: number, updates: any) => {
    const newOps = [...options];
    newOps[optIdx].values[valIdx] = { ...newOps[optIdx].values[valIdx], ...updates };
    
    // If setting default, unset others
    if (updates.is_default) {
      newOps[optIdx].values.forEach((v, i) => { if (i !== valIdx) v.is_default = false; });
    }
    setOptions(newOps);
  };

  const removeOptionValue = (optIdx: number, valIdx: number) => {
    const newOps = [...options];
    newOps[optIdx].values = newOps[optIdx].values.filter((_, i) => i !== valIdx);
    setOptions(newOps);
  };

  // --- Addon Builders ---
  const addAddon = () => {
    setAddons([...addons, { name: "", price: 0, display_order: addons.length + 1 }]);
  };
  const updateAddon = (idx: number, updates: any) => {
    const newAddons = [...addons];
    newAddons[idx] = { ...newAddons[idx], ...updates };
    setAddons(newAddons);
  };
  const removeAddon = (idx: number) => {
    setAddons(addons.filter((_, i) => i !== idx));
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-[500px] sm:max-w-xl glass-morphic border-l border-white/10 overflow-y-auto shadow-2xl bg-black/60 backdrop-blur-2xl text-white">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-white text-2xl">
            {step === 1 && "Step 1: Basic Info"}
            {step === 2 && "Step 2: Options Builder"}
            {step === 3 && "Step 3: Addons"}
          </SheetTitle>
          <SheetDescription className="text-white/60">
            {step === 1 && "Define the base properties of your new menu item."}
            {step === 2 && "Add customizable options like Size, Milk Type, or Flavor."}
            {step === 3 && "Add optional extras like an Extra Shot or Whipped Cream."}
          </SheetDescription>
        </SheetHeader>

        {/* STEP 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-white/90 tracking-wide">Item Name <span className="text-admin-danger">*</span></label>
              <Input 
                placeholder="e.g. Matcha Latte" 
                value={newItem.name} 
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} 
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus-visible:ring-admin-primary focus-visible:border-admin-primary transition-all rounded-lg"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-white/90 tracking-wide">Description</label>
              <Textarea 
                placeholder="A brief delicious description..." 
                value={newItem.description || ""} 
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} 
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus-visible:ring-admin-primary focus-visible:border-admin-primary transition-all rounded-lg resize-none h-24"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-white/90 tracking-wide">Base Price ($) <span className="text-admin-danger">*</span></label>
                <Input 
                  type="number" step="0.01" min="0"
                  value={newItem.base_price} 
                  onChange={(e) => setNewItem({ ...newItem, base_price: parseFloat(e.target.value) })} 
                  className="bg-white/5 border-white/10 text-white focus-visible:ring-admin-primary focus-visible:border-admin-primary transition-all rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-white/90 tracking-wide">Prep Time (mins)</label>
                <Input 
                  type="number" min="1"
                  value={newItem.prep_time_minutes} 
                  onChange={(e) => setNewItem({ ...newItem, prep_time_minutes: parseInt(e.target.value) })} 
                  className="bg-white/5 border-white/10 text-white focus-visible:ring-admin-primary focus-visible:border-admin-primary transition-all rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-white/90 tracking-wide">Category <span className="text-admin-danger">*</span></label>
              <Select value={newItem.category_id} onValueChange={(val) => setNewItem({ ...newItem, category_id: val } as Partial<MenuItem>)}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white focus:ring-admin-primary rounded-lg">
                  <SelectValue placeholder="Select a category" className="text-white/30" />
                </SelectTrigger>
                <SelectContent className="bg-black/90 border-white/10 text-white backdrop-blur-2xl">
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id} className="hover:bg-white/10 focus:bg-white/10 focus:text-white cursor-pointer transition-colors">
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-white/90 tracking-wide">Image URL</label>
              <Input 
                placeholder="https://example.com/image.jpg" 
                value={newItem.image_url || ""} 
                onChange={(e) => setNewItem({ ...newItem, image_url: e.target.value })} 
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus-visible:ring-admin-primary focus-visible:border-admin-primary transition-all rounded-lg"
              />
              {newItem.image_url && (
                <div className="mt-4 h-40 w-full rounded-xl overflow-hidden border border-white/10 shadow-inner bg-black/20">
                  <img src={newItem.image_url} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = "")} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: Options Builder */}
        {step === 2 && (
          <div className="space-y-6">
            {options.map((opt, optIdx) => (
              <div key={optIdx} className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-4">
                <div className="flex justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <label className="text-xs text-white/50 uppercase tracking-wider">Option Name</label>
                    <Input 
                      value={opt.name} onChange={(e) => updateOptionGroup(optIdx, { name: e.target.value })}
                      placeholder="e.g. Size" className="h-8 bg-black/20 border-white/10 text-sm"
                    />
                  </div>
                  <div className="flex items-end pb-1 gap-2">
                    <label className="text-xs flex items-center gap-1 cursor-pointer">
                      <input 
                        type="checkbox" checked={opt.is_required} 
                        onChange={(e) => updateOptionGroup(optIdx, { is_required: e.target.checked })}
                        className="accent-admin-primary"
                      /> Required
                    </label>
                    <Button variant="ghost" size="icon" onClick={() => removeOptionGroup(optIdx)} className="h-8 w-8 text-admin-danger hover:bg-admin-danger/20">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 pl-4 border-l-2 border-white/10">
                  {opt.values.map((val, valIdx) => (
                    <div key={valIdx} className="flex gap-2 items-center">
                      <GripVertical className="h-4 w-4 text-white/30" />
                      <Input 
                        placeholder="Value (e.g. Large)" value={val.label}
                        onChange={(e) => updateOptionValue(optIdx, valIdx, { label: e.target.value })}
                        className="h-8 bg-black/20 border-white/10 text-sm flex-1"
                      />
                      <div className="relative w-24">
                        <span className="absolute left-2 top-1.5 text-xs text-white/50">+$</span>
                        <Input 
                          type="number" step="0.01" value={val.price_adjustment}
                          onChange={(e) => updateOptionValue(optIdx, valIdx, { price_adjustment: parseFloat(e.target.value) || 0 })}
                          className="h-8 pl-6 bg-black/20 border-white/10 text-sm"
                        />
                      </div>
                      <label className="text-xs flex items-center gap-1 cursor-pointer w-20">
                        <input 
                          type="checkbox" checked={val.is_default} 
                          onChange={(e) => updateOptionValue(optIdx, valIdx, { is_default: e.target.checked })}
                          className="accent-admin-primary"
                        /> Default
                      </label>
                      <Button variant="ghost" size="icon" onClick={() => removeOptionValue(optIdx, valIdx)} className="h-8 w-8 text-white/50 hover:text-admin-danger">
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="ghost" size="sm" onClick={() => addOptionValue(optIdx)} className="text-xs text-admin-primary hover:text-admin-primary hover:bg-admin-primary/10 h-7 mt-2">
                    <Plus className="h-3 w-3 mr-1" /> Add Value
                  </Button>
                </div>
              </div>
            ))}
            <Button variant="outline" onClick={addOptionGroup} className="w-full border-dashed border-white/20 bg-transparent hover:bg-white/5 text-white/70">
              <Plus className="h-4 w-4 mr-2" /> Add Option Group (e.g. Size, Milk)
            </Button>
          </div>
        )}

        {/* STEP 3: Addons */}
        {step === 3 && (
          <div className="space-y-4">
            {addons.map((addon, idx) => (
              <div key={idx} className="flex gap-3 items-center bg-white/5 p-3 rounded-lg border border-white/10">
                <GripVertical className="h-4 w-4 text-white/30" />
                <Input 
                  placeholder="Addon Name (e.g. Extra Shot)" value={addon.name}
                  onChange={(e) => updateAddon(idx, { name: e.target.value })}
                  className="h-9 bg-black/20 border-white/10 text-sm flex-1"
                />
                <div className="relative w-28">
                  <span className="absolute left-2 top-2 text-sm text-white/50">+$</span>
                  <Input 
                    type="number" step="0.01" value={addon.price}
                    onChange={(e) => updateAddon(idx, { price: parseFloat(e.target.value) || 0 })}
                    className="h-9 pl-6 bg-black/20 border-white/10 text-sm"
                  />
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeAddon(idx)} className="h-9 w-9 text-admin-danger hover:bg-admin-danger/20">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button variant="outline" onClick={addAddon} className="w-full border-dashed border-white/20 bg-transparent hover:bg-white/5 text-white/70">
              <Plus className="h-4 w-4 mr-2" /> Add Extra Addon
            </Button>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="pt-8 flex gap-3 sticky bottom-0 bg-gradient-to-t from-black/80 to-transparent pb-4 mt-8">
          {step > 1 && (
            <Button variant="outline" onClick={handleBack} className="flex-1 border-white/20 bg-black/40 hover:bg-white/10 text-white h-12 rounded-xl">
              <ChevronLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          )}
          {step < 3 ? (
            <Button onClick={handleNext} className="flex-1 bg-admin-primary hover:bg-admin-primary/80 text-white h-12 rounded-xl">
              Next Step <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isSubmitting} className="flex-1 bg-admin-success hover:bg-admin-success/80 text-white h-12 rounded-xl shadow-lg shadow-admin-success/20">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <CheckCircle2 className="w-5 h-5 mr-2" />}
              Publish Menu Item
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
