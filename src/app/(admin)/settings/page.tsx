"use client";

import React, { useEffect, useState } from "react";
import { useSettingsStore } from "@/store/useSettingsStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Save, Store, Clock, Receipt, Coffee } from "lucide-react";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
  const { settings, isLoading, fetchSettings, updateSettings } = useSettingsStore();
  const [isSaving, setIsSaving] = useState(false);
  
  // Local state for form inputs to allow editing before saving
  const [formData, setFormData] = useState({
    cafe_name: "",
    order_prefix: "",
    tax_rate: "0.00",
    opening_time: "",
    closing_time: ""
  });

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    if (settings) {
      setFormData({
        cafe_name: settings.cafe_name,
        order_prefix: settings.order_prefix,
        tax_rate: settings.tax_rate.toString(),
        opening_time: settings.opening_time.substring(0, 5), // Format HH:mm
        closing_time: settings.closing_time.substring(0, 5),
      });
    }
  }, [settings]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateSettings({
        cafe_name: formData.cafe_name,
        order_prefix: formData.order_prefix,
        tax_rate: parseFloat(formData.tax_rate),
        opening_time: formData.opening_time,
        closing_time: formData.closing_time,
      });
      toast.success("Settings saved successfully!");
    } catch (error: any) {
      toast.error(error.message || "Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-[50vh] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!settings && !isLoading) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No settings configuration found in the database.</p>
        <p className="text-sm">Please ensure the cafe_settings table is seeded.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Cafe Settings</h2>
        <p className="text-muted-foreground">Manage core configuration for your business.</p>
      </div>

      <div className="grid gap-6">
        <Card className="glass-morphic border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="w-5 h-5 text-admin-primary" />
              General Information
            </CardTitle>
            <CardDescription>Basic details shown to customers and used internally.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Cafe Name</label>
                <Input 
                  value={formData.cafe_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, cafe_name: e.target.value }))}
                  className="bg-secondary/50 border-white/10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-morphic border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-admin-accent" />
              Operating Hours
            </CardTitle>
            <CardDescription>Set the hours when the cafe accepts orders.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Opening Time</label>
                <Input 
                  type="time"
                  value={formData.opening_time}
                  onChange={(e) => setFormData(prev => ({ ...prev, opening_time: e.target.value }))}
                  className="bg-secondary/50 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Closing Time</label>
                <Input 
                  type="time"
                  value={formData.closing_time}
                  onChange={(e) => setFormData(prev => ({ ...prev, closing_time: e.target.value }))}
                  className="bg-secondary/50 border-white/10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-morphic border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5 text-admin-success" />
              Billing & Orders
            </CardTitle>
            <CardDescription>Configure taxes and order identifier formatting.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Tax Rate (%)</label>
                <Input 
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.tax_rate}
                  onChange={(e) => setFormData(prev => ({ ...prev, tax_rate: e.target.value }))}
                  className="bg-secondary/50 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Order Number Prefix</label>
                <Input 
                  value={formData.order_prefix}
                  onChange={(e) => setFormData(prev => ({ ...prev, order_prefix: e.target.value }))}
                  className="bg-secondary/50 border-white/10"
                />
                <p className="text-xs text-muted-foreground mt-1">e.g. {formData.order_prefix}-20240519-001</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          size="lg"
          onClick={handleSave} 
          disabled={isSaving}
          className="bg-admin-primary hover:bg-admin-primary/90 text-background min-w-[150px] shadow-lg shadow-admin-primary/20"
        >
          {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Changes
        </Button>
      </div>
    </div>
  );
}
