"use client";

import React from "react";
import { useMenuWizardStore } from "@/store/useMenuWizardStore";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, X } from "lucide-react";
import { useMenuStore } from "@/store/useMenuStore";

export default function Step1BasicInfo() {
  const { 
    name, description, categoryId, basePrice, imageUrl, prepTime, isAvailable, isFeatured,
    setField 
  } = useMenuWizardStore();

  const { categories } = useMenuStore();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      {/* Left Column - Form */}
      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-sm font-medium text-[#A89B8D]">Item Name *</Label>
          <Input 
            id="name"
            value={name}
            onChange={(e) => setField("name", e.target.value)}
            placeholder="e.g., Honey Lavender Latte"
            className="bg-[#23201C] border-[#3D3528] text-[#FAF6F1] focus:ring-[#D4A574] h-12 rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="description" className="text-sm font-medium text-[#A89B8D]">Description</Label>
            <span className="text-[10px] text-[#A89B8D]/40 uppercase tracking-widest">{description.length}/500</span>
          </div>
          <Textarea 
            id="description"
            value={description}
            onChange={(e) => setField("description", e.target.value)}
            placeholder="Flavor profile, ingredients..."
            className="bg-[#23201C] border-[#3D3528] text-[#FAF6F1] focus:ring-[#D4A574] min-h-[120px] rounded-xl resize-none"
            maxLength={500}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-[#A89B8D]">Category *</Label>
            <Select value={categoryId} onValueChange={(val) => setField("categoryId", val as string)}>
              <SelectTrigger className="bg-[#23201C] border-[#3D3528] text-[#FAF6F1] h-12 rounded-xl">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent className="bg-[#1C1917] border-[#3D3528] text-[#FAF6F1]">
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price" className="text-sm font-medium text-[#A89B8D]">Base Price *</Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A89B8D] font-medium">$</span>
              <Input 
                id="price"
                type="number"
                value={basePrice || ""}
                onChange={(e) => setField("basePrice", parseFloat(e.target.value))}
                placeholder="0.00"
                className="bg-[#23201C] border-[#3D3528] text-[#FAF6F1] focus:ring-[#D4A574] h-12 pl-8 rounded-xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Column - Media & Settings */}
      <div className="space-y-8">
        <div className="space-y-2">
          <Label className="text-sm font-medium text-[#A89B8D]">Item Image</Label>
          <div className="relative aspect-video rounded-2xl border-2 border-dashed border-white/10 bg-[#23201C] flex flex-col items-center justify-center group cursor-pointer overflow-hidden hover:border-[#D4A574]/30 transition-colors">
            {imageUrl ? (
              <>
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                <button 
                  onClick={() => setField("imageUrl", "")}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center gap-2 text-[#A89B8D]">
                <Upload className="w-8 h-8 opacity-50" />
                <p className="text-xs font-medium">Drag & drop or <span className="text-[#D4A574]">browse</span></p>
                <p className="text-[10px] opacity-40">16:9 ratio recommended (JPG, PNG)</p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8">
           <div className="space-y-4">
             <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium text-[#FAF6F1]">Available</Label>
                  <p className="text-[10px] text-[#A89B8D]">Visible to customers</p>
                </div>
                <Switch 
                  checked={isAvailable} 
                  onCheckedChange={(val) => setField("isAvailable", val)}
                  className="data-[state=checked]:bg-[#6F4E37]"
                />
             </div>
             
             <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium text-[#FAF6F1]">Featured</Label>
                  <p className="text-[10px] text-[#A89B8D]">Hero banner showcase</p>
                </div>
                <Switch 
                  checked={isFeatured} 
                  onCheckedChange={(val) => setField("isFeatured", val)}
                  className="data-[state=checked]:bg-[#6F4E37]"
                />
             </div>
           </div>

           <div className="space-y-2">
             <Label htmlFor="prepTime" className="text-sm font-medium text-[#A89B8D]">Prep Time</Label>
             <div className="relative">
                <Input 
                  id="prepTime"
                  type="number"
                  value={prepTime}
                  onChange={(e) => setField("prepTime", parseInt(e.target.value))}
                  className="bg-[#23201C] border-[#3D3528] text-[#FAF6F1] focus:ring-[#D4A574] h-12 rounded-xl"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#A89B8D]">mins</span>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
