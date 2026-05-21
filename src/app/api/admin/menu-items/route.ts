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

export async function GET() {
  try {
    const supabaseAdmin = getSupabaseAdminClient();
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: "Admin API is not configured. Set SUPABASE_SERVICE_ROLE_KEY in Cafe_Paix_Admin/.env.local." },
        { status: 500 },
      );
    }

    const { data, error } = await supabaseAdmin
      .from("menu_items")
      .select(MENU_SELECT)
      .is("deleted_at", null)
      .order("display_order", { ascending: true });

    if (error) throw error;
    return NextResponse.json(data ?? []);
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabaseAdmin = getSupabaseAdminClient();
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: "Admin API is not configured. Set SUPABASE_SERVICE_ROLE_KEY in Cafe_Paix_Admin/.env.local." },
        { status: 500 },
      );
    }

    const body = await request.json();
    const { item, options = [], addons = [] } = body as {
      item: Record<string, unknown>;
      options?: OptionInput[];
      addons?: AddonInput[];
    };

    if (!item?.name || !item?.category_id || item?.base_price === undefined) {
      return NextResponse.json(
        { error: "name, category_id, and base_price are required" },
        { status: 400 },
      );
    }

    const payload = {
      name: String(item.name).trim(),
      description: item.description ? String(item.description) : null,
      category_id: String(item.category_id),
      base_price: Number(item.base_price),
      image_url: item.image_url ? String(item.image_url) : null,
      prep_time_minutes: Number(item.prep_time_minutes ?? 5),
      is_available: Boolean(item.is_available ?? true),
      display_order: Number(item.display_order ?? 0),
    };

    const { data: itemData, error: itemError } = await supabaseAdmin
      .from("menu_items")
      .insert(payload)
      .select("id")
      .single();

    if (itemError) throw itemError;
    const itemId = itemData.id;

    for (const [index, opt] of options.entries()) {
      const optionName = String(opt.name ?? "").trim();
      if (!optionName) continue;

      const { data: optData, error: optErr } = await supabaseAdmin
        .from("menu_item_options")
        .insert({
          menu_item_id: itemId,
          name: optionName,
          is_required: Boolean(opt.is_required ?? false),
          display_order: Number(opt.display_order ?? index + 1),
        })
        .select("id")
        .single();

      if (optErr) throw optErr;

      const values = (opt.values ?? [])
        .map((value, valueIndex) => ({
          option_id: optData.id,
          label: String(value.label ?? "").trim(),
          price_adjustment: Number(value.price_adjustment ?? 0),
          is_default: Boolean(value.is_default ?? false),
          display_order: Number(value.display_order ?? valueIndex + 1),
        }))
        .filter((value) => value.label.length > 0);

      if (values.length > 0) {
        const { error: valueErr } = await supabaseAdmin.from("option_values").insert(values);
        if (valueErr) throw valueErr;
      }
    }

    const addonRows = addons
      .map((addon, index) => ({
        menu_item_id: itemId,
        name: String(addon.name ?? "").trim(),
        price: Number(addon.price ?? 0),
        is_available: Boolean(addon.is_available ?? true),
        display_order: Number(addon.display_order ?? index + 1),
      }))
      .filter((addon) => addon.name.length > 0);

    if (addonRows.length > 0) {
      const { error: addonErr } = await supabaseAdmin.from("menu_item_addons").insert(addonRows);
      if (addonErr) throw addonErr;
    }

    const { data: createdItem, error: createdItemError } = await supabaseAdmin
      .from("menu_items")
      .select(MENU_SELECT)
      .eq("id", itemId)
      .single();

    if (createdItemError) throw createdItemError;
    return NextResponse.json(createdItem);
  } catch (error: unknown) {
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
