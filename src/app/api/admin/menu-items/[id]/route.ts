import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

interface OptionValueInput {
  label: string;
  price_adjustment?: number;
  is_default?: boolean;
  display_order?: number;
}

interface OptionInput {
  name: string;
  is_required?: boolean;
  display_order?: number;
  values?: OptionValueInput[];
}

interface AddonInput {
  name: string;
  price?: number;
  is_available?: boolean;
  display_order?: number;
}

interface MenuItemPatchInput {
  name?: unknown;
  description?: unknown;
  category_id?: unknown;
  base_price?: unknown;
  image_url?: unknown;
  prep_time_minutes?: unknown;
  is_available?: unknown;
  display_order?: unknown;
}

interface PatchBody extends MenuItemPatchInput {
  item?: MenuItemPatchInput;
  options?: OptionInput[];
  addons?: AddonInput[];
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown server error";
}

const MENU_SELECT = `
  *,
  menu_categories (
    id,
    name,
    display_order
  ),
  menu_item_options (
    *,
    option_values (*)
  ),
  menu_item_addons (*)
`;

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabaseAdmin = getSupabaseAdminClient();
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: "Admin API is not configured. Set SUPABASE_SERVICE_ROLE_KEY in Cafe_Paix_Admin/.env.local." },
        { status: 500 },
      );
    }

    const { id } = await params;
    const body = (await request.json()) as PatchBody;
    const item = body.item ?? body;
    const options = Array.isArray(body.options) ? body.options : null;
    const addons = Array.isArray(body.addons) ? body.addons : null;

    const updates = {
      ...(item.name !== undefined ? { name: String(item.name).trim() } : {}),
      ...(item.description !== undefined ? { description: item.description ? String(item.description) : null } : {}),
      ...(item.category_id !== undefined ? { category_id: String(item.category_id) } : {}),
      ...(item.base_price !== undefined ? { base_price: Number(item.base_price) } : {}),
      ...(item.image_url !== undefined ? { image_url: item.image_url ? String(item.image_url) : null } : {}),
      ...(item.prep_time_minutes !== undefined ? { prep_time_minutes: Number(item.prep_time_minutes) } : {}),
      ...(item.is_available !== undefined ? { is_available: Boolean(item.is_available) } : {}),
      ...(item.display_order !== undefined ? { display_order: Number(item.display_order) } : {}),
    };

    if (Object.keys(updates).length > 0) {
      const { error: updateError } = await supabaseAdmin
        .from("menu_items")
        .update(updates)
        .eq("id", id);

      if (updateError) throw updateError;
    }

    if (options !== null || addons !== null) {
      if (options !== null) {
        const { data: existingOptions, error: existingOptionsError } = await supabaseAdmin
          .from("menu_item_options")
          .select("id")
          .eq("menu_item_id", id);

        if (existingOptionsError) throw existingOptionsError;

        const optionIds = (existingOptions ?? []).map((option) => option.id);
        if (optionIds.length > 0) {
          const { error: optionValuesDeleteError } = await supabaseAdmin
            .from("option_values")
            .delete()
            .in("option_id", optionIds);
          if (optionValuesDeleteError) throw optionValuesDeleteError;
        }

        const { error: optionsDeleteError } = await supabaseAdmin
          .from("menu_item_options")
          .delete()
          .eq("menu_item_id", id);
        if (optionsDeleteError) throw optionsDeleteError;

        for (const [optionIndex, option] of options.entries()) {
          const optionName = String(option.name ?? "").trim();
          if (!optionName) continue;

          const { data: createdOption, error: optionCreateError } = await supabaseAdmin
            .from("menu_item_options")
            .insert({
              menu_item_id: id,
              name: optionName,
              is_required: Boolean(option.is_required ?? false),
              display_order: Number(option.display_order ?? optionIndex + 1),
            })
            .select("id")
            .single();

          if (optionCreateError) throw optionCreateError;

          const values = (option.values ?? [])
            .map((value, valueIndex) => ({
              option_id: createdOption.id,
              label: String(value.label ?? "").trim(),
              price_adjustment: Number(value.price_adjustment ?? 0),
              is_default: Boolean(value.is_default ?? false),
              display_order: Number(value.display_order ?? valueIndex + 1),
            }))
            .filter((value: { label: string }) => value.label.length > 0);

          if (values.length > 0) {
            const { error: valueInsertError } = await supabaseAdmin.from("option_values").insert(values);
            if (valueInsertError) throw valueInsertError;
          }
        }
      }

      if (addons !== null) {
        const { error: addonsDeleteError } = await supabaseAdmin
          .from("menu_item_addons")
          .delete()
          .eq("menu_item_id", id);
        if (addonsDeleteError) throw addonsDeleteError;

        const addonRows = addons
          .map((addon, addonIndex) => ({
            menu_item_id: id,
            name: String(addon.name ?? "").trim(),
            price: Number(addon.price ?? 0),
            is_available: Boolean(addon.is_available ?? true),
            display_order: Number(addon.display_order ?? addonIndex + 1),
          }))
          .filter((addon: { name: string }) => addon.name.length > 0);

        if (addonRows.length > 0) {
          const { error: addonInsertError } = await supabaseAdmin.from("menu_item_addons").insert(addonRows);
          if (addonInsertError) throw addonInsertError;
        }
      }
    }

    const { data, error } = await supabaseAdmin
      .from("menu_items")
      .select(MENU_SELECT)
      .eq("id", id)
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabaseAdmin = getSupabaseAdminClient();
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: "Admin API is not configured. Set SUPABASE_SERVICE_ROLE_KEY in Cafe_Paix_Admin/.env.local." },
        { status: 500 },
      );
    }

    const { id } = await params;
    
    // Soft delete
    const { data, error } = await supabaseAdmin
      .from("menu_items")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
