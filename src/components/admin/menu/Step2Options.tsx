"use client";

import React from "react";
import { useMenuWizardStore, OptionGroup, OptionValue } from "@/store/useMenuWizardStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, 
  GripVertical, 
  Trash2, 
  X, 
  LayoutList,
  ChevronDown
} from "lucide-react";
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors 
} from "@dnd-kit/core";
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  verticalListSortingStrategy,
  useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";

export default function Step2Options() {
  const { options, addOptionGroup, setField } = useMenuWizardStore();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = options.findIndex((o) => o.id === active.id);
      const newIndex = options.findIndex((o) => o.id === over.id);
      setField("options", arrayMove(options, oldIndex, newIndex));
    }
  };

  return (
    <div className="flex gap-8 relative h-full">
      <div className="flex-1 space-y-6 pb-20">
        {options.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] border-2 border-dashed border-white/5 rounded-2xl bg-white/5">
            <LayoutList className="w-12 h-12 text-[#A89B8D] opacity-20 mb-4" />
            <p className="text-[#A89B8D] font-medium">No options configured yet</p>
            <p className="text-xs text-[#A89B8D]/40 mb-6">Customers will see this item as-is</p>
            <Button 
              onClick={addOptionGroup}
              className="bg-[#D4A574]/10 text-[#D4A574] hover:bg-[#D4A574]/20 border border-[#D4A574]/30"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Option Group
            </Button>
          </div>
        ) : (
          <>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={options.map(o => o.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-4">
                  {options.map((option) => (
                    <OptionGroupCard key={option.id} option={option} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
            <Button 
              onClick={addOptionGroup}
              variant="outline"
              className="w-full h-14 border-dashed border-white/10 bg-white/5 text-[#D4A574] hover:bg-white/10"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Another Option Group
            </Button>
          </>
        )}
      </div>

      {/* Sticky Preview */}
      <div className="hidden xl:block w-72 sticky top-0 self-start">
        <LivePreview />
      </div>
    </div>
  );
}

function OptionGroupCard({ option }: { option: OptionGroup }) {
  const { updateOptionGroup, removeOptionGroup, addValueToOption } = useMenuWizardStore();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: option.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style}
      className={cn(
        "rounded-2xl border border-white/10 bg-white/5 overflow-hidden transition-all",
        isDragging && "shadow-2xl scale-[1.02] border-[#D4A574]/50 opacity-90"
      )}
    >
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
        <div className="flex items-center gap-4 flex-1">
          <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-[#D4A574]">
            <GripVertical className="w-5 h-5" />
          </button>
          <Input 
            value={option.name}
            onChange={(e) => updateOptionGroup(option.id, { name: e.target.value })}
            placeholder="Group Name (e.g., Size)"
            className="bg-transparent border-none text-[#FAF6F1] font-bold text-lg p-0 h-auto focus:ring-0 placeholder:opacity-20"
          />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-lg border border-white/10">
            <span className="text-[10px] uppercase font-bold text-[#A89B8D]">Required</span>
            <Switch 
              checked={option.isRequired} 
              onCheckedChange={(val) => updateOptionGroup(option.id, { isRequired: val })}
              className="scale-75 data-[state=checked]:bg-[#D4A574]"
            />
          </div>
          <button 
            onClick={() => removeOptionGroup(option.id)}
            className="p-2 rounded-lg hover:bg-admin-danger/20 text-admin-danger transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div className="space-y-3">
          {option.values.map((v) => (
            <ValueRow key={v.id} optionId={option.id} value={v} />
          ))}
        </div>
        <button 
          onClick={() => addValueToOption(option.id)}
          className="text-xs font-bold text-[#D4A574] hover:underline flex items-center gap-1.5 ml-8"
        >
          <Plus className="w-3 h-3" />
          Add Value
        </button>
      </div>
    </div>
  );
}

function ValueRow({ optionId, value }: { optionId: string, value: OptionValue }) {
  const { updateOptionValue, removeOptionValue } = useMenuWizardStore();

  return (
    <div className="flex items-center gap-4 ml-8 group">
      <GripVertical className="w-4 h-4 text-[#A89B8D] opacity-0 group-hover:opacity-20 transition-opacity" />
      <Input 
        value={value.value}
        onChange={(e) => updateOptionValue(optionId, value.id, { value: e.target.value })}
        placeholder="Value (e.g., Large)"
        className="bg-[#23201C] border-[#3D3528] text-[#FAF6F1] h-10 flex-1 rounded-lg"
      />
      <div className="relative w-32">
        <span className={cn(
          "absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold",
          value.priceAdjustment > 0 ? "text-admin-success" : 
          value.priceAdjustment < 0 ? "text-admin-danger" : 
          "text-[#A89B8D]"
        )}>
          {value.priceAdjustment > 0 ? "+" : value.priceAdjustment < 0 ? "-" : ""} $
        </span>
        <Input 
          type="number"
          value={Math.abs(value.priceAdjustment) || ""}
          onChange={(e) => {
            const val = parseFloat(e.target.value);
            // Simulating a simple logic for +/- based on string input or similar could be better,
            // but for now we just handle numeric.
            updateOptionValue(optionId, value.id, { priceAdjustment: val });
          }}
          placeholder="0.00"
          className="bg-[#23201C] border-[#3D3528] text-[#FAF6F1] h-10 pl-8 rounded-lg"
        />
      </div>
      <Switch 
        checked={value.isAvailable} 
        onCheckedChange={(val) => updateOptionValue(optionId, value.id, { isAvailable: val })}
        className="scale-75 data-[state=checked]:bg-[#6F4E37]"
      />
      <button 
        onClick={() => removeOptionValue(optionId, value.id)}
        className="p-2 rounded-lg hover:bg-admin-danger/10 text-admin-danger opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

function LivePreview() {
  const { name, basePrice, options } = useMenuWizardStore();

  return (
    <div className="bg-[#FAF6F1] rounded-[20px] overflow-hidden shadow-2xl flex flex-col h-[400px]">
      <div className="p-6 space-y-4">
        <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#12100E]/40 mb-2">Customer Preview</h4>
        
        <div className="space-y-1">
          <p className="text-xl font-bold text-[#12100E]">☕ {name || "Item Name"}</p>
          <p className="font-medium text-[#12100E]/60">${basePrice.toFixed(2)}</p>
        </div>

        <div className="space-y-4 pt-4">
          {options.map((opt) => (
            <div key={opt.id} className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#12100E]/40">
                {opt.name || "Option Group"} {opt.isRequired && "*"}
              </p>
              <div className="flex flex-wrap gap-2">
                {opt.values.map((v) => (
                  <div key={v.id} className="px-3 py-1.5 rounded-full border border-[#12100E]/10 bg-white text-[10px] font-medium text-[#12100E]">
                    {v.value || "Value"}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="mt-auto p-6 bg-white border-t border-[#12100E]/5">
        <Button className="w-full bg-[#6F4E37] text-white rounded-xl h-12">
          Add to Cart — ${basePrice.toFixed(2)}
        </Button>
      </div>
    </div>
  );
}
