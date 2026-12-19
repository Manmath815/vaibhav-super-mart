# Vaibhav Super Mart (वैभव सुपर मार्ट)

A complete, modern, responsive e-commerce website, mobile-friendly shopping app, and secure admin dashboard for a local neighbourhood supermarket.

## Highlights

- **Unique Brand & Design System**: Forest Green (`#134E2E`), Fresh Lime (`#84CC16`), and Warm Cream (`#FAF7F0`) palette with `Plus Jakarta Sans` + `Noto Sans Devanagari`.
- **Bilingual Support**: Instant English ↔ Marathi (`मराठी`) toggle across storefront, categories, products, cart, and order tracking.
- **Complete Shopping Workflow**:
  - Delivery location selector with pincode & radius validation
  - Live search bar with instant product suggestions
  - All 10 supermarket categories with realistic ₹ pricing, discounts & stock levels
  - Product detail page with pack-size variants, highlights, origin, reviews & related items
  - Slide-over cart drawer & full cart page with free-delivery progress bar and coupon engine (`VAIBHAV10`, `FRESH50`, `WELCOME100`, `FESTIVAL15`)
  - Checkout supporting Guest & Logged-in users, saved addresses, delivery slots, COD & simulated UPI/Card payment
  - Order confirmation, invoice printing & live 5-step order tracking (`/track`)
- **Customer Account**: Profile management, saved addresses CRUD, favourite products, order history & one-click reorder.
- **Secure Admin Dashboard (`/admin`)**:
  - Overview KPIs, 7-day Revenue chart & Category Sales pie chart (Recharts)
  - Full Product CRUD with bilingual names, live discount calc & **image upload**
  - Category & Coupon management
  - Order management with live status updates
  - Inventory manager with low-stock alerts & one-tap restocking
  - Customer directory, Top-Selling Products report & CSV exports
  - Store settings (opening hours, delivery radius, min order, fees, festival banner toggle)

## Demo Credentials

- **Store Owner Admin**: `admin@vaibhavmart.in` / `Admin@123` (via `/admin/login`)
- **Sample Customer**: `priya@example.com` / `Customer@123` (via `/login`)

## Running Locally

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Connecting Supabase (Optional)

The app works **100% out of the box** in persistent Local Mode (`localStorage`) with zero backend setup required. To connect a live Supabase cloud database and authentication:

1. Create a project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor.
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Restart the dev server.
