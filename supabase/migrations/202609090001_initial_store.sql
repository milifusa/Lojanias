create extension if not exists pgcrypto;

create type public.user_role as enum ('customer', 'editor', 'admin');
create type public.product_status as enum ('draft', 'active', 'archived');
create type public.order_status as enum (
  'pending', 'payment_pending', 'paid', 'preparing', 'ready', 'shipped',
  'delivered', 'cancelled', 'refunded'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_path text,
  position integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  short_description text,
  description text,
  product_type text,
  origin text,
  process text,
  roast_level text,
  tasting_notes text[],
  status public.product_status not null default 'draft',
  featured boolean not null default false,
  seo_title text,
  seo_description text,
  shopify_product_id bigint unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_categories (
  product_id uuid not null references public.products(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (product_id, category_id)
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null default 'Presentación única',
  sku text unique,
  price_cents integer not null check (price_cents >= 0),
  compare_at_price_cents integer check (compare_at_price_cents >= 0),
  weight_grams integer check (weight_grams >= 0),
  grind text,
  stock integer not null default 0 check (stock >= 0),
  track_inventory boolean not null default true,
  is_available boolean not null default true,
  shopify_variant_id bigint unique,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_media (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  alt_text text not null default '',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  body text not null default '',
  cover_image_path text,
  cover_alt text,
  seo_title text,
  seo_description text,
  is_published boolean not null default false,
  published_at timestamptz,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  customer_id uuid references public.profiles(id) on delete set null,
  email text not null,
  phone text,
  status public.order_status not null default 'pending',
  currency text not null default 'USD',
  subtotal_cents integer not null check (subtotal_cents >= 0),
  shipping_cents integer not null default 0 check (shipping_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  tax_cents integer not null default 0 check (tax_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  fulfillment_method text not null default 'pickup',
  shipping_address jsonb,
  payment_provider text,
  payment_reference text unique,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  variant_name text,
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  total_cents integer not null check (total_cents >= 0)
);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger categories_set_updated_at before update on public.categories
for each row execute function public.set_updated_at();
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();
create trigger product_variants_set_updated_at before update on public.product_variants
for each row execute function public.set_updated_at();
create trigger blog_posts_set_updated_at before update on public.blog_posts
for each row execute function public.set_updated_at();
create trigger orders_set_updated_at before update on public.orders
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_media enable row level security;
alter table public.blog_posts enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.site_settings enable row level security;

create policy "Visible categories are public" on public.categories
for select using (is_visible = true or public.is_admin());
create policy "Active products are public" on public.products
for select using (status = 'active' or public.is_admin());
create policy "Product categories follow product visibility" on public.product_categories
for select using (exists (
  select 1 from public.products p
  where p.id = product_id and (p.status = 'active' or public.is_admin())
));
create policy "Active product variants are public" on public.product_variants
for select using (exists (
  select 1 from public.products p
  where p.id = product_id and (p.status = 'active' or public.is_admin())
));
create policy "Active product media is public" on public.product_media
for select using (exists (
  select 1 from public.products p
  where p.id = product_id and (p.status = 'active' or public.is_admin())
));
create policy "Published posts are public" on public.blog_posts
for select using (is_published = true or public.is_admin());
create policy "Public site settings are readable" on public.site_settings
for select using (key like 'public.%' or public.is_admin());
create policy "Users can read their profile" on public.profiles
for select using (id = (select auth.uid()) or public.is_admin());
create policy "Users can update their profile" on public.profiles
for update using (id = (select auth.uid()))
with check (id = (select auth.uid()) and role = 'customer');
create policy "Customers can read their orders" on public.orders
for select using (customer_id = (select auth.uid()) or public.is_admin());
create policy "Customers can read their order items" on public.order_items
for select using (exists (
  select 1 from public.orders o
  where o.id = order_id and (o.customer_id = (select auth.uid()) or public.is_admin())
));

create policy "Admins manage categories" on public.categories for all
using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage products" on public.products for all
using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage product categories" on public.product_categories for all
using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage variants" on public.product_variants for all
using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage product media" on public.product_media for all
using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage posts" on public.blog_posts for all
using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage orders" on public.orders for all
using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage order items" on public.order_items for all
using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage settings" on public.site_settings for all
using (public.is_admin()) with check (public.is_admin());

create index products_status_idx on public.products(status);
create index products_featured_idx on public.products(featured) where featured = true;
create index product_variants_product_idx on public.product_variants(product_id);
create index product_media_product_idx on public.product_media(product_id, position);
create index blog_posts_published_idx on public.blog_posts(is_published, published_at desc);
create index orders_customer_idx on public.orders(customer_id, created_at desc);
create index orders_status_idx on public.orders(status, created_at desc);

insert into public.categories (name, slug, description, position) values
  ('Café Lojanías', 'cafe-lojanias', 'Café arábica de altura seleccionado y tostado en Loja.', 1),
  ('Accesorios', 'accesorios', 'Métodos y herramientas para preparar un mejor café.', 2),
  ('Servicios de tostaduría', 'servicios-de-tostaduria', 'Trillado, tostado, molido y empacado para productores y negocios.', 3);
