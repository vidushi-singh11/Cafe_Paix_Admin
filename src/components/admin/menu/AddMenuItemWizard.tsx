"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Coffee, Sliders, Sparkles, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { useMenuWizardStore } from "@/store/useMenuWizardStore";
import { useMenuStore } from "@/store/useMenuStore";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import Step1BasicInfo from "./Step1BasicInfo";
import Step2Options from "./Step2Options";
import Step3Addons from "./Step3Addons";

const steps = [
  { id: 1, label: "Basic Info", icon: Coffee },
  { id: 2, label: "Options", icon: Sliders },
  { id: 3, label: "Add-ons", icon: Sparkles },
];

export default function AddMenuItemWizard() {
  const { 
    isOpen, 
    closeWizard, 
    currentStep, 
    nextStep, 
    prevStep, 
    isSubmitting,
    reset,
    setField,
    name,
    description,
    categoryId,
    basePrice,
    imageUrl,
    prepTime,
    isAvailable,
    options,
    addons
  } = useMenuWizardStore();

  const { addMenuItem, fetchMenu } = useMenuStore();

  if (!isOpen) return null;

  const handleFinalSubmit = async () => {
    setField("isSubmitting", true);
    try {
      const itemPayload = {
        name,
        description,
        category_id: categoryId,
        base_price: basePrice,
        image_url: imageUrl,
        prep_time_minutes: prepTime,
        is_available: isAvailable,
      };

      const optionsPayload = options.map((opt, idx) => ({
        name: opt.name,
        is_required: opt.isRequired,
        display_order: idx + 1,
        values: opt.values.map((val, vIdx) => ({
          label: val.value,
          price_adjustment: val.priceAdjustment,
          is_default: vIdx === 0, // simple default for now
          display_order: vIdx + 1,
        })),
      }));

      const addonsPayload = addons.map((addon, idx) => ({
        name: addon.name,
        price: addon.price,
        display_order: idx + 1,
      }));

      await addMenuItem(itemPayload, optionsPayload, addonsPayload);
      
      toast.success("Menu item created successfully!", {
        description: "The item is now live and available for orders.",
      });
      
      await fetchMenu(); // Refresh local list
      
      setTimeout(() => {
        closeWizard();
        reset();
      }, 500);
    } catch (error: any) {
      toast.error("Failed to create menu item", {
        description: error.message || "Something went wrong.",
      });
    } finally {
      setField("isSubmitting", false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-4xl h-[90vh] glass-morphic border-none shadow-2xl rounded-[20px] overflow-hidden flex flex-col bg-[#1E1A16]/95"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#FAF6F1]">ADD NEW MENU ITEM</h2>
            <p className="text-sm text-[#A89B8D]">Follow the steps to configure your new menu offering.</p>
          </div>
          <button 
            onClick={closeWizard}
            className="p-2 rounded-full hover:bg-white/10 text-[#A89B8D] transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="px-12 py-8">
          <div className="relative flex justify-between">
            {/* Background Line */}
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-white/10 -z-10" />
            
            {/* Active/Completed Line */}
            <motion.div 
              className="absolute top-5 left-0 h-0.5 bg-gradient-to-r from-[#66BB6A] via-[#D4A574] to-transparent -z-10"
              initial={{ width: "0%" }}
              animate={{ width: `${(currentStep - 1) * 50}%` }}
              transition={{ duration: 0.3 }}
            />

            {steps.map((step) => {
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              
              return (
                <div key={step.id} className="flex flex-col items-center gap-2">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 border-2",
                    isActive ? "bg-[#D4A574] border-[#D4A574] shadow-[0_0_15px_rgba(212,165,116,0.3)]" : 
                    isCompleted ? "bg-[#66BB6A] border-[#66BB6A]" : 
                    "bg-[#23201C] border-white/10"
                  )}>
                    {isCompleted ? (
                      <Check className="w-5 h-5 text-white" />
                    ) : (
                      <step.icon className={cn(
                        "w-5 h-5",
                        isActive ? "text-[#12100E]" : "text-[#A89B8D]"
                      )} />
                    )}
                  </div>
                  <span className={cn(
                    "text-xs font-medium transition-colors",
                    isActive ? "text-[#FAF6F1]" : 
                    isCompleted ? "text-[#D4A574]" : 
                    "text-[#A89B8D]/40"
                  )}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto px-12 py-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="h-full"
            >
              {currentStep === 1 && <Step1BasicInfo />}
              {currentStep === 2 && <Step2Options />}
              {currentStep === 3 && <Step3Addons />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        <div className="p-8 border-t border-white/10 flex items-center justify-between bg-black/20">
          <Button
            variant="ghost"
            onClick={prevStep}
            className={cn(
              "text-[#D4A574] hover:bg-[#D4A574]/10",
              currentStep === 1 && "invisible"
            )}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <div className="flex gap-4">
            {currentStep < 3 ? (
              <Button
                onClick={nextStep}
                className="bg-[#6F4E37] hover:bg-[#5A3F2E] text-[#FAF6F1] h-12 px-8 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95"
              >
                Next Step
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                disabled={isSubmitting}
                className={cn(
                  "h-12 px-8 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95 flex items-center gap-2 font-bold",
                  isSubmitting ? "bg-[#66BB6A]/50" : "bg-[#66BB6A] hover:bg-[#559E58]"
                )}
                onClick={handleFinalSubmit}
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Check className="w-5 h-5" />
                )}
                {isSubmitting ? "Saving..." : "Save Menu Item"}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
