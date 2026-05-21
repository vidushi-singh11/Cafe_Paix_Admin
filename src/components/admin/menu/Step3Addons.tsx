"use client";

import React from "react";
import { useMenuWizardStore, Addon } from "@/store/useMenuWizardStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, 
  GripVertical, 
  Trash2, 
  X,
  Sparkles,
  Image as ImageIcon
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Step3Addons() {
  const { addons, addAddon } = useMenuWizardStore();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 h-full">
      {/* Left Column - Addons Manager */}
      <div className="space-y-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-bold text-[#FAF6F1]">Extras & Add-ons</h3>
          <p className="text-xs text-[#A89B8D]">Optional items customers can add</p>
        </div>

        <div className="space-y-3">
          {addons.map((addon) => (
            <AddonRow key={addon.id} addon={addon} />
          ))}
          
          <Button 
            onClick={addAddon}
            variant="outline"
            className="w-full h-14 border-dashed border-white/10 bg-white/5 text-[#D4A574] hover:bg-white/10 rounded-xl"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add New Add-on
          </Button>
        </div>
      </div>

      {/* Right Column - Full Customer Preview */}
      <div className="flex flex-col items-center">
        <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#A89B8D] mb-6">Final Customer Preview</h3>
        <FullCustomerPreview />
      </div>
    </div>
  );
}

function AddonRow({ addon }: { addon: Addon }) {
  const { updateAddon, removeAddon } = useMenuWizardStore();

  return (
    <div className="flex items-center gap-4 bg-[#23201C] border border-[#3D3528] p-3 rounded-xl group transition-all hover:border-[#D4A574]/30">
      <GripVertical className="w-4 h-4 text-[#A89B8D] cursor-grab active:cursor-grabbing" />
      <Input 
        value={addon.name}
        onChange={(e) => updateAddon(addon.id, { name: e.target.value })}
        placeholder="e.g., Extra Shot"
        className="bg-transparent border-none text-[#FAF6F1] h-8 flex-1 focus:ring-0"
      />
      <div className="relative w-28">
        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-admin-success">+ $</span>
        <Input 
          type="number"
          value={addon.price || ""}
          onChange={(e) => updateAddon(addon.id, { price: parseFloat(e.target.value) })}
          placeholder="0.00"
          className="bg-[#1C1917] border-[#3D3528] text-[#FAF6F1] h-8 pl-7 rounded-lg text-xs"
        />
      </div>
      <Switch 
        checked={addon.isAvailable} 
        onCheckedChange={(val) => updateAddon(addon.id, { isAvailable: val })}
        className="scale-75 data-[state=checked]:bg-[#D4A574]"
      />
      <button 
        onClick={() => removeAddon(addon.id)}
        className="p-1.5 rounded-lg hover:bg-admin-danger/20 text-admin-danger transition-colors opacity-0 group-hover:opacity-100"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

function FullCustomerPreview() {
  const { name, basePrice, description, imageUrl, options, addons } = useMenuWizardStore();

  return (
    <div className="w-80 bg-[#FAF6F1] rounded-[32px] overflow-hidden shadow-2xl flex flex-col border border-[#12100E]/5">
      {/* Header Image */}
      <div className="relative aspect-square bg-[#12100E]/5">
        {imageUrl ? (
          <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#12100E]/20">
            <ImageIcon className="w-12 h-12 mb-2" />
            <span className="text-[10px] font-bold uppercase tracking-widest">No Image</span>
          </div>
        )}
        <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center shadow-lg">
          <Sparkles className="w-5 h-5 text-[#D4A574]" />
        </div>
      </div>

      <div className="p-6 space-y-6 overflow-y-auto max-h-[400px]">
        <div className="space-y-1">
          <div className="flex justify-between items-start">
            <h4 className="text-xl font-bold text-[#12100E] leading-tight flex-1">{name || "Menu Item Name"}</h4>
            <span className="text-lg font-bold text-[#6F4E37]">${basePrice.toFixed(2)}</span>
          </div>
          <p className="text-xs text-[#12100E]/60 line-clamp-2">
            {description || "Add a tempting description to help customers choose this item."}
          </p>
        </div>

        {/* Options */}
        {options.map((opt) => (
          <div key={opt.id} className="space-y-3">
            <div className="flex justify-between items-center">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#12100E]/40">
                {opt.name || "Option Group"} {opt.isRequired && "*"}
              </p>
              {opt.isRequired && <Badge className="bg-[#D4A574]/10 text-[#D4A574] text-[8px] h-4">Required</Badge>}
            </div>
            <div className="flex flex-wrap gap-2">
              {opt.values.map((v, i) => (
                <div key={v.id} className={cn(
                  "px-4 py-2 rounded-2xl border transition-all text-[11px] font-medium cursor-pointer",
                  i === 0 ? "bg-[#6F4E37] border-[#6F4E37] text-white shadow-lg shadow-[#6F4E37]/20" : 
                  "bg-white border-[#12100E]/10 text-[#12100E]"
                )}>
                  {v.value || "Value"}
                  {v.priceAdjustment !== 0 && (
                    <span className="ml-1 opacity-60">
                      ({v.priceAdjustment > 0 ? "+" : ""}${v.priceAdjustment.toFixed(2)})
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Addons */}
        {addons.length > 0 && (
          <div className="space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#12100E]/40">Extras</p>
            <div className="space-y-2">
              {addons.map((addon) => (
                <div key={addon.id} className="flex items-center justify-between p-3 rounded-2xl bg-white border border-[#12100E]/5 group cursor-pointer hover:border-[#D4A574]/30 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded border border-[#12100E]/20 flex items-center justify-center group-hover:border-[#D4A574]">
                      {/* Checkmark placeholder */}
                    </div>
                    <span className="text-xs font-medium text-[#12100E]">{addon.name || "Add-on"}</span>
                  </div>
                  <span className="text-xs font-bold text-[#6F4E37]">+${addon.price.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-white border-t border-[#12100E]/5 mt-auto">
        <Button className="w-full bg-[#6F4E37] hover:bg-[#5A3F2E] text-white rounded-[16px] h-14 font-bold shadow-xl shadow-[#6F4E37]/20">
          Add to Cart — ${basePrice.toFixed(2)}
        </Button>
      </div>
    </div>
  );
}

function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <span className={cn("px-2 py-0.5 rounded-full font-bold", className)}>
      {children}
    </span>
  );
}
