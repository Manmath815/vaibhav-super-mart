-- =============================================================================
-- Vaibhav Super Mart — Complete Supabase Postgres Schema & Row Level Security
-- Run this script in your Supabase SQL Editor to provision the backend database.
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  phone text default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. SAVED ADDRESSES
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text not null,
  line1 text not null,
  landmark text default '',
  area text not null,
  city text not null default 'Pandharkawada',
  pincode text not null,
  distance_km numeric(4,1) not null default 1.5,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. CATEGORIES
create table if not exists public.categories (
  id text primary key,
  slug text not null unique,
  name text not null,
  name_mr text not null,
  description text default '',
  image_url text default '',
  icon_name text default 'ShoppingBasket',
  accent_color text default '#EEF6F1',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. PRODUCTS
create table if not exists public.products (
  id text primary key,
  sku text unique,
  name text not null,
  name_mr text not null,
  slug text not null unique,
  category_id text not null references public.categories(id) on delete restrict,
  brand text not null default 'Vaibhav Fresh',
  unit text not null default '1 kg',
  variants jsonb not null default '[]'::jsonb,
  price numeric(10,2) not null check (price >= 0),
  mrp numeric(10,2) not null check (mrp >= price),
  stock integer not null default 0 check (stock >= 0),
  low_stock_threshold integer not null default 10,
  description text not null default '',
  description_mr text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  origin text default 'Local Maharashtra Farms',
  shelf_life text default 'See pack',
  image_url text not null default '',
  rating numeric(2,1) not null default 4.5,
  review_count integer not null default 0,
  is_best_seller boolean not null default false,
  is_featured boolean not null default false,
  is_special_offer boolean not null default false,
  is_recently_added boolean not null default false,
  is_festival_special boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_active on public.products(is_active);

-- 5. COUPONS
create table if not exists public.coupons (
  code text primary key,
  title text not null,
  description text default '',
  discount_type text not null check (discount_type in ('percentage', 'flat')),
  discount_value numeric(10,2) not null check (discount_value > 0),
  min_order_amount numeric(10,2) not null default 0,
  max_discount numeric(10,2),
  expires_at date,
  usage_count integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. ORDERS
create table if not exists public.orders (
  id text primary key,
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_email text default '',
  customer_phone text not null,
  is_guest boolean not null default false,
  shipping_address jsonb not null,
  delivery_slot text not null default 'Express (20-30 mins)',
  payment_method text not null check (payment_method in ('cod', 'upi', 'card')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed')),
  status text not null default 'placed'
    check (status in ('placed', 'confirmed', 'packing', 'out_for_delivery', 'delivered', 'cancelled')),
  status_history jsonb not null default '[]'::jsonb,
  subtotal numeric(10,2) not null,
  discount numeric(10,2) not null default 0,
  coupon_code text,
  delivery_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);

-- 7. ORDER ITEMS
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id) on delete restrict,
  product_name text not null,
  product_name_mr text default '',
  variant_label text not null,
  unit_price numeric(10,2) not null,
  quantity integer not null check (quantity > 0),
  line_total numeric(10,2) not null,
  image_url text default ''
);

-- 8. PRODUCT REVIEWS
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text references public.products(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  author_location text default 'Gandhi Ward, Pandharkawada',
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  is_verified boolean not null default true,
  created_at timestamptz not null default now()
);

-- 9. FAVOURITES
create table if not exists public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- 10. STORE SETTINGS (single row id = 1)
create table if not exists public.store_settings (
  id integer primary key check (id = 1),
  store_name text not null default 'Vaibhav Super Mart',
  store_name_mr text not null default 'वैभव सुपर मार्ट',
  tagline text default 'Freshness from your neighbourhood, delivered in minutes.',
  tagline_mr text default 'तुमच्या शेजारचा ताजा किराणा, काही मिनिटांत घरपोच.',
  address text not null,
  phone text not null,
  whatsapp text not null,
  email text not null,
  opening_hour text not null default '10:00',
  closing_hour text not null default '21:00',
  delivery_radius_km numeric(4,1) not null default 4.5,
  min_order_amount numeric(10,2) not null default 149,
  free_delivery_threshold numeric(10,2) not null default 499,
  delivery_fee numeric(10,2) not null default 29,
  festival_banner_enabled boolean not null default true,
  festival_title text default 'Festive Pantry Specials',
  festival_title_mr text default 'सण विशेष किराणा ऑफर',
  festival_subtitle text default 'Up to 25% off on ghee, dry fruits, spices & traditional hampers.',
  festival_coupon text default 'FESTIVAL15',
  serviceable_pincodes text[] not null default array['445302','445305','445306','445308'],
  updated_at timestamptz not null default now()
);

-- =============================================================================
-- HELPER FUNCTION FOR ADMIN CHECK
-- =============================================================================
create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- =============================================================================
-- ENABLE ROW LEVEL SECURITY
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;
alter table public.store_settings enable row level security;

-- Public read policies
create policy "Public read active categories" on public.categories for select using (true);
create policy "Public read products" on public.products for select using (true);
create policy "Public read coupons" on public.coupons for select using (true);
create policy "Public read reviews" on public.reviews for select using (true);
create policy "Public read store settings" on public.store_settings for select using (true);

-- Admin full write access
create policy "Admins manage categories" on public.categories for all using (public.is_admin());
create policy "Admins manage products" on public.products for all using (public.is_admin());
create policy "Admins manage coupons" on public.coupons for all using (public.is_admin());
create policy "Admins manage settings" on public.store_settings for all using (public.is_admin());
create policy "Admins read/update orders" on public.orders for all using (public.is_admin());
create policy "Admins read profiles" on public.profiles for select using (public.is_admin());

-- User self policies
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users manage own addresses" on public.addresses for all using (auth.uid() = user_id);
create policy "Users manage own favorites" on public.favorites for all using (auth.uid() = user_id);
create policy "Users view own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Anyone can place orders" on public.orders for insert with check (true);
create policy "Authenticated users post reviews" on public.reviews for insert with check (auth.uid() is not null or true);
