# Cafe Paix Admin

Cafe Paix Admin is the internal staff dashboard for managing menu items, active orders, analytics, history, and cafe settings.

## Tech Stack

- Next.js `16.2.6` (App Router)
- React `19`
- TypeScript
- Tailwind CSS `v4` + shadcn/ui
- Zustand for client state
- Supabase (database + realtime)

## Main Features

- Real-time active order pipeline with status progression
- Order history with filters and CSV export
- Menu management with:
  - list/search/filter
  - add/edit/delete menu items
  - options + option values
  - add-ons
- Dashboard overview (today revenue/orders, low stock alerts, popular items)
- Analytics charts (revenue trend, order distribution, top items)
- Cafe settings editor (name, timings, tax, order prefix)

## Environment Variables

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Required for /api/admin/menu-items routes
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

Notes:

- `NEXT_PUBLIC_*` variables are used by client-side Supabase calls.
- `SUPABASE_SERVICE_ROLE_KEY` is required for admin menu CRUD API routes.
- Keep service-role keys server-side only; never expose them in client code.

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

```bash
npm run dev    # start dev server
npm run build  # production build
npm run start  # run production server
npm run lint   # eslint
```

## App Routes

- `/dashboard` - operational overview
- `/menu` - menu item management + wizard
- `/orders` - active kanban order pipeline
- `/history` - completed/cancelled order history
- `/analytics` - chart-based analytics
- `/settings` - cafe configuration
- `/login` - login UI shell

`/` redirects to `/dashboard`.

## API Routes

- `GET /api/admin/menu-items`
- `POST /api/admin/menu-items`
- `PATCH /api/admin/menu-items/:id`
- `DELETE /api/admin/menu-items/:id` (soft delete via `deleted_at`)

## Supabase Tables Used

- `orders`
- `order_items`
- `order_item_customizations`
- `order_item_addons`
- `order_status_history`
- `menu_categories`
- `menu_items`
- `menu_item_options`
- `option_values`
- `menu_item_addons`
- `inventory_items`
- `cafe_settings`
- `staff`

## Current Notes

- Login and user profile/logout are currently UI-only (no auth wiring yet).
- Analytics report download button is present as UI action.
- Menu admin API uses service-role credentials for nested CRUD flows.
