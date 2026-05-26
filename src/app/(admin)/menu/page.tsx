"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Coffee,
  Clock3,
  Filter,
  Image as ImageIcon,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMenuWizardStore } from "@/store/useMenuWizardStore";
import AddMenuItemWizard from "@/components/admin/menu/AddMenuItemWizard";
import {
  useMenuStore,
  type AdminMenuItem,
  type AddonPayload,
  type OptionPayload,
} from "@/store/useMenuStore";
import { toast } from "sonner";

interface EditFormState {
  name: string;
  description: string;
  category_id: string;
  base_price: number;
  image_url: string;
  prep_time_minutes: number;
  display_order: number;
  is_available: boolean;
  options: OptionPayload[];
  addons: AddonPayload[];
}

const emptyEditState: EditFormState = {
  name: "",
  description: "",
  category_id: "",
  base_price: 0,
  image_url: "",
  prep_time_minutes: 5,
  display_order: 0,
  is_available: true,
  options: [],
  addons: [],
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

function mapItemToEditState(item: AdminMenuItem): EditFormState {
  return {
    name: item.name,
    description: item.description ?? "",
    category_id: item.category_id,
    base_price: Number(item.base_price ?? 0),
    image_url: item.image_url ?? "",
    prep_time_minutes: Number(item.prep_time_minutes ?? 5),
    display_order: Number(item.display_order ?? 0),
    is_available: Boolean(item.is_available),
    options: (item.menu_item_options ?? []).map((option, optionIndex) => ({
      name: option.name,
      is_required: option.is_required,
      display_order: option.display_order ?? optionIndex + 1,
      values: (option.option_values ?? []).map((value, valueIndex) => ({
        label: value.label,
        price_adjustment: Number(value.price_adjustment ?? 0),
        is_default: value.is_default,
        display_order: value.display_order ?? valueIndex + 1,
      })),
    })),
    addons: (item.menu_item_addons ?? []).map((addon, addonIndex) => ({
      name: addon.name,
      price: Number(addon.price ?? 0),
      is_available: addon.is_available,
      display_order: addon.display_order ?? addonIndex + 1,
    })),
  };
}

export default function MenuManagementPage() {
  const { openWizard } = useMenuWizardStore();
  const { categories, items, fetchMenu, updateMenuItem, deleteMenuItem, isLoading, error } = useMenuStore();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editingItem, setEditingItem] = useState<AdminMenuItem | null>(null);
  const [editState, setEditState] = useState<EditFormState>(emptyEditState);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchMenu().catch(() => {
      toast.error("Failed to fetch menu");
    });
  }, [fetchMenu]);

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => {
      const inCategory = categoryFilter === "all" || item.category_id === categoryFilter;
      const matchesSearch =
        term.length === 0 ||
        item.name.toLowerCase().includes(term) ||
        (item.description ?? "").toLowerCase().includes(term);
      return inCategory && matchesSearch;
    });
  }, [items, categoryFilter, search]);

  const onEdit = (item: AdminMenuItem) => {
    setEditingItem(item);
    setEditState(mapItemToEditState(item));
  };

  const onDelete = async (item: AdminMenuItem) => {
    const confirmDelete = window.confirm(`Delete "${item.name}" from menu?`);
    if (!confirmDelete) return;

    try {
      await deleteMenuItem(item.id);
      toast.success("Menu item deleted");
    } catch (deleteError: unknown) {
      toast.error(getErrorMessage(deleteError));
    }
  };

  const toggleAvailability = async (item: AdminMenuItem, isAvailable: boolean) => {
    try {
      await updateMenuItem(item.id, { is_available: isAvailable });
    } catch (updateError: unknown) {
      toast.error(getErrorMessage(updateError));
    }
  };

  const closeEditDialog = () => {
    setEditingItem(null);
    setEditState(emptyEditState);
  };

  const saveEdits = async () => {
    if (!editingItem) return;
    if (!editState.name.trim() || !editState.category_id) {
      toast.error("Name and category are required");
      return;
    }

    setIsSaving(true);
    try {
      await updateMenuItem(
        editingItem.id,
        {
          name: editState.name.trim(),
          description: editState.description.trim() || null,
          category_id: editState.category_id,
          base_price: Number(editState.base_price),
          image_url: editState.image_url.trim() || null,
          prep_time_minutes: Number(editState.prep_time_minutes),
          display_order: Number(editState.display_order),
          is_available: editState.is_available,
        },
        editState.options.map((option, optionIndex) => ({
          ...option,
          display_order: optionIndex + 1,
          values: option.values
            .filter((value) => value.label.trim().length > 0)
            .map((value, valueIndex) => ({
              ...value,
              label: value.label.trim(),
              display_order: valueIndex + 1,
            })),
        })),
        editState.addons
          .filter((addon) => addon.name.trim().length > 0)
          .map((addon, addonIndex) => ({
            ...addon,
            name: addon.name.trim(),
            display_order: addonIndex + 1,
          })),
      );
      toast.success("Menu item updated");
      closeEditDialog();
    } catch (saveError: unknown) {
      toast.error(getErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Menu Management</h2>
          <p className="text-muted-foreground">Admin CRUD for menu items, options, and add-ons.</p>
        </div>
        <Button
          onClick={openWizard}
          className="bg-admin-primary hover:bg-admin-primary/90 text-background gap-2 h-12 px-6 rounded-xl font-bold"
        >
          <Plus className="w-5 h-5" />
          Add New Item
        </Button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search menu items..."
            className="pl-10 bg-secondary/30 border-white/10"
          />
        </div>
        <div className="w-full md:w-64">
          <Select
            value={categoryFilter}
            onValueChange={(value) => setCategoryFilter(value ?? "all")}
          >
            <SelectTrigger className="bg-secondary/30 border-white/10">
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="h-60 rounded-xl border border-white/10 bg-secondary/20 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : null}

      {!isLoading && error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      {!isLoading && filteredItems.length === 0 ? (
        <div className="h-60 rounded-xl border border-white/10 bg-secondary/20 flex items-center justify-center text-muted-foreground">
          No menu items found.
        </div>
      ) : null}

      {!isLoading && filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
          {filteredItems.map((item) => (
            <Card key={item.id} className="glass-morphic border-none overflow-hidden group h-full flex flex-col">
              <div className="relative aspect-[4/3] bg-white/5 shrink-0">
                {item.image_url ? (
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/5">
                    <Coffee className="w-12 h-12" />
                  </div>
                )}
                <div className="absolute top-3 left-3">
                  <Badge className={item.is_available ? "bg-admin-success/10 text-admin-success" : "bg-white/10 text-muted-foreground"}>
                    {item.is_available ? "Available" : "Unavailable"}
                  </Badge>
                </div>
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full bg-black/60 text-white border-none">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <CardContent className="p-4 space-y-3 flex-1 flex flex-col">
                <div className="flex justify-between items-start gap-3">
                  <h4 className="font-bold text-[#FAF6F1] leading-tight line-clamp-2 min-h-10">{item.name}</h4>
                  <span className="font-bold text-admin-primary">${Number(item.base_price).toFixed(2)}</span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 min-h-8">{item.description ?? "No description"}</p>
                <div className="text-[11px] text-muted-foreground min-h-4">
                  {(item.menu_categories && item.menu_categories.name) || "Uncategorized"}
                </div>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground uppercase tracking-widest">
                  <span>{item.menu_item_options?.length ?? 0} Options</span>
                  <span>{item.menu_item_addons?.length ?? 0} Add-ons</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 mt-auto">
                  <div className="flex items-center gap-2 text-xs">
                    <Switch
                      checked={item.is_available}
                      onCheckedChange={(value) => toggleAvailability(item, value)}
                    />
                    <span className="text-muted-foreground">Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" className="h-8" onClick={() => onEdit(item)}>
                      <Pencil className="w-3.5 h-3.5 mr-1" />
                      Edit
                    </Button>
                    <Button size="sm" variant="outline" className="h-8 text-red-300 border-red-500/40" onClick={() => onDelete(item)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}

      <Dialog open={Boolean(editingItem)} onOpenChange={(open) => !open && closeEditDialog()} >
        <DialogContent className="w-[98vw] min-w-[70vw] h-[85dvh] p-0 overflow-hidden flex flex-col">
          <DialogHeader className="border-b border-border/60 px-6 py-4 bg-background/90">
            <DialogTitle className="text-xl">Edit Menu Item</DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Update details, options, and add-ons for this item.
            </p>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
              <div className="xl:col-span-3 border border-border/70 rounded-lg p-4 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <Tag className="w-3.5 h-3.5" />
                  Basic Details
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      value={editState.name}
                      onChange={(event) => setEditState((prev) => ({ ...prev, name: event.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                      value={editState.category_id}
                      onValueChange={(value) =>
                        setEditState((prev) => ({ ...prev, category_id: value ?? "" }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={editState.description}
                    onChange={(event) => setEditState((prev) => ({ ...prev, description: event.target.value }))}
                    className="min-h-24"
                  />
                </div>
              </div>

              <div className="border border-border/70 rounded-lg p-4 space-y-4 xl:col-span-1">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <ImageIcon className="w-3.5 h-3.5" />
                  Preview
                </div>
                <div className="relative aspect-[4/3] rounded-md overflow-hidden bg-muted/30 border border-border/70">
                  {editState.image_url ? (
                    <Image
                      src={editState.image_url}
                      alt={editState.name || "Menu item preview"}
                      fill
                      sizes="(max-width: 1024px) 100vw, 30vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <Coffee className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input
                    value={editState.image_url}
                    onChange={(event) => setEditState((prev) => ({ ...prev, image_url: event.target.value }))}
                  />
                </div>
                <div className="h-10 flex items-center justify-between rounded-md border border-border/70 px-3">
                  <span className="text-sm text-muted-foreground">Available</span>
                  <Switch
                    checked={editState.is_available}
                    onCheckedChange={(value) => setEditState((prev) => ({ ...prev, is_available: value }))}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Base Price</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={editState.base_price}
                  onChange={(event) =>
                    setEditState((prev) => ({ ...prev, base_price: Number(event.target.value || 0) }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Prep Time (minutes)</Label>
                <div className="relative">
                  <Clock3 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="number"
                    value={editState.prep_time_minutes}
                    onChange={(event) =>
                      setEditState((prev) => ({ ...prev, prep_time_minutes: Number(event.target.value || 0) }))
                    }
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Display Order</Label>
                <Input
                  type="number"
                  value={editState.display_order}
                  onChange={(event) =>
                    setEditState((prev) => ({ ...prev, display_order: Number(event.target.value || 0) }))
                  }
                />
              </div>
            </div>

            <div className="space-y-3 border border-border/70 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Options ({editState.options.length})
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setEditState((prev) => ({
                      ...prev,
                      options: [
                        ...prev.options,
                        { name: "", is_required: false, display_order: prev.options.length + 1, values: [] },
                      ],
                    }))
                  }
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Option Group
                </Button>
              </div>
              {editState.options.length === 0 ? (
                <div className="text-sm text-muted-foreground rounded-md border border-dashed border-border/70 p-4">
                  No option groups added yet.
                </div>
              ) : null}
              {editState.options.map((option, optionIndex) => (
                <div key={`option-${optionIndex}`} className="border border-border/70 rounded-md p-3 space-y-3 bg-muted/15">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
                    <div className="lg:col-span-6">
                      <Input
                        value={option.name}
                        placeholder="Option name (e.g., Size)"
                        onChange={(event) =>
                          setEditState((prev) => ({
                            ...prev,
                            options: prev.options.map((item, idx) =>
                              idx === optionIndex ? { ...item, name: event.target.value } : item,
                            ),
                          }))
                        }
                      />
                    </div>
                    <div className="lg:col-span-3 h-10 flex items-center gap-2 text-sm text-muted-foreground">
                      <Switch
                        checked={option.is_required}
                        onCheckedChange={(value) =>
                          setEditState((prev) => ({
                            ...prev,
                            options: prev.options.map((item, idx) =>
                              idx === optionIndex ? { ...item, is_required: value } : item,
                            ),
                          }))
                        }
                      />
                      Required
                    </div>
                    <div className="lg:col-span-3">
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full text-red-300 border-red-500/40"
                        onClick={() =>
                          setEditState((prev) => ({
                            ...prev,
                            options: prev.options.filter((_, idx) => idx !== optionIndex),
                          }))
                        }
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        Remove Option
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {option.values.map((value, valueIndex) => (
                      <div key={`value-${optionIndex}-${valueIndex}`} className="grid grid-cols-1 lg:grid-cols-12 gap-2 items-center">
                        <div className="lg:col-span-4">
                          <Input
                            value={value.label}
                            placeholder="Value label"
                            onChange={(event) =>
                              setEditState((prev) => ({
                                ...prev,
                                options: prev.options.map((item, idx) =>
                                  idx === optionIndex
                                    ? {
                                        ...item,
                                        values: item.values.map((optionValue, optionValueIndex) =>
                                          optionValueIndex === valueIndex
                                            ? { ...optionValue, label: event.target.value }
                                            : optionValue,
                                        ),
                                      }
                                    : item,
                                ),
                              }))
                            }
                          />
                        </div>
                        <div className="lg:col-span-3">
                          <Input
                            type="number"
                            step="0.01"
                            value={value.price_adjustment}
                            placeholder="Price adjustment"
                            onChange={(event) =>
                              setEditState((prev) => ({
                                ...prev,
                                options: prev.options.map((item, idx) =>
                                  idx === optionIndex
                                    ? {
                                        ...item,
                                        values: item.values.map((optionValue, optionValueIndex) =>
                                          optionValueIndex === valueIndex
                                            ? { ...optionValue, price_adjustment: Number(event.target.value || 0) }
                                            : optionValue,
                                        ),
                                      }
                                    : item,
                                ),
                              }))
                            }
                          />
                        </div>
                        <div className="lg:col-span-3 h-10 flex items-center gap-2 text-sm text-muted-foreground">
                          <Switch
                            checked={value.is_default}
                            onCheckedChange={(selected) =>
                              setEditState((prev) => ({
                                ...prev,
                                options: prev.options.map((item, idx) =>
                                  idx === optionIndex
                                    ? {
                                        ...item,
                                        values: item.values.map((optionValue, optionValueIndex) => ({
                                          ...optionValue,
                                          is_default: optionValueIndex === valueIndex ? selected : false,
                                        })),
                                      }
                                    : item,
                                ),
                              }))
                            }
                          />
                          Default
                        </div>
                        <div className="lg:col-span-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full text-red-300 border-red-500/40"
                            onClick={() =>
                              setEditState((prev) => ({
                                ...prev,
                                options: prev.options.map((item, idx) =>
                                  idx === optionIndex
                                    ? {
                                        ...item,
                                        values: item.values.filter((_, optionValueIndex) => optionValueIndex !== valueIndex),
                                      }
                                    : item,
                                ),
                              }))
                            }
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setEditState((prev) => ({
                        ...prev,
                        options: prev.options.map((item, idx) =>
                          idx === optionIndex
                            ? {
                                ...item,
                                values: [
                                  ...item.values,
                                  {
                                    label: "",
                                    price_adjustment: 0,
                                    is_default: item.values.length === 0,
                                    display_order: item.values.length + 1,
                                  },
                                ],
                              }
                            : item,
                        ),
                      }))
                    }
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Value
                  </Button>
                </div>
              ))}
            </div>

            <div className="space-y-3 border border-border/70 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <Sparkles className="w-3.5 h-3.5" />
                  Add-ons ({editState.addons.length})
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setEditState((prev) => ({
                      ...prev,
                      addons: [
                        ...prev.addons,
                        {
                          name: "",
                          price: 0,
                          is_available: true,
                          display_order: prev.addons.length + 1,
                        },
                      ],
                    }))
                  }
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Add-on
                </Button>
              </div>
              {editState.addons.length === 0 ? (
                <div className="text-sm text-muted-foreground rounded-md border border-dashed border-border/70 p-4">
                  No add-ons added yet.
                </div>
              ) : null}
              {editState.addons.map((addon, addonIndex) => (
                <div key={`addon-${addonIndex}`} className="grid grid-cols-1 lg:grid-cols-12 gap-2 border border-border/70 rounded-md p-3 bg-muted/15">
                  <div className="lg:col-span-5">
                    <Input
                      value={addon.name}
                      placeholder="Add-on name"
                      onChange={(event) =>
                        setEditState((prev) => ({
                          ...prev,
                          addons: prev.addons.map((item, idx) =>
                            idx === addonIndex ? { ...item, name: event.target.value } : item,
                          ),
                        }))
                      }
                    />
                  </div>
                  <div className="lg:col-span-3">
                    <Input
                      type="number"
                      step="0.01"
                      value={addon.price}
                      onChange={(event) =>
                        setEditState((prev) => ({
                          ...prev,
                          addons: prev.addons.map((item, idx) =>
                            idx === addonIndex ? { ...item, price: Number(event.target.value || 0) } : item,
                          ),
                        }))
                      }
                    />
                  </div>
                  <div className="lg:col-span-2 h-10 flex items-center gap-2 text-sm text-muted-foreground">
                    <Switch
                      checked={Boolean(addon.is_available)}
                      onCheckedChange={(value) =>
                        setEditState((prev) => ({
                          ...prev,
                          addons: prev.addons.map((item, idx) =>
                            idx === addonIndex ? { ...item, is_available: value } : item,
                          ),
                        }))
                      }
                    />
                    Available
                  </div>
                  <div className="lg:col-span-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full text-red-300 border-red-500/40"
                      onClick={() =>
                        setEditState((prev) => ({
                          ...prev,
                          addons: prev.addons.filter((_, idx) => idx !== addonIndex),
                        }))
                      }
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-border/70 px-6 py-4 bg-background/95">
            <Button variant="outline" onClick={closeEditDialog}>
              Cancel
            </Button>
            <Button onClick={saveEdits} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AddMenuItemWizard />
    </div>
  );
}
