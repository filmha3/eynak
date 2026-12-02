-- Run in Supabase SQL editor.
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  price bigint not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  category text,
  images text[] not null default '{}',
  variants jsonb not null default '[]',
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now()
);

create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  tracking_code text not null unique,
  customer_name text not null,
  phone text not null,
  province text not null,
  city text not null,
  address text not null,
  postal_code text,
  shipping_method text not null default 'post' check (shipping_method in ('post','courier')),
  subtotal bigint not null check (subtotal >= 0),
  shipping bigint not null default 0 check (shipping >= 0),
  total bigint not null check (total >= 0),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','review')),
  order_status text not null default 'new' check (order_status in ('new','paid','processing','shipped','delivered','cancelled','refunded')),
  authority text unique,
  ref_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null,
  variant text,
  unit_price bigint not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0)
);

create index on public.orders (created_at desc);
create index on public.order_items (order_id);

create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

alter table public.products enable row level security;
alter table public.admins enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "public reads published products" on public.products for select using (status = 'published' or public.is_admin());
create policy "admin writes products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "admin reads self" on public.admins for select using (user_id = auth.uid());
create policy "admin reads orders" on public.orders for select using (public.is_admin());
create policy "admin updates orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());
create policy "admin reads order items" on public.order_items for select using (public.is_admin());

-- Admin may only change shipping/order status from the client. Payment fields are server-only.
revoke update on public.orders from authenticated, anon;
grant update (order_status) on public.orders to authenticated;
revoke insert, delete on public.orders, public.order_items from authenticated, anon;

-- Atomic order creation. Prices come from the database, never from the client.
create or replace function public.create_order(p_items jsonb, p_customer jsonb, p_shipping bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_subtotal bigint := 0; v_order uuid; v_code text; r record; p public.products%rowtype;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then raise exception 'EMPTY_CART'; end if;
  for r in
    select (e->>'product_id')::uuid as pid, sum((e->>'quantity')::int) as q
    from jsonb_array_elements(p_items) e group by 1
  loop
    select * into p from public.products where id = r.pid and status = 'published';
    if not found then raise exception 'PRODUCT_UNAVAILABLE'; end if;
    if r.q < 1 or p.stock < r.q then raise exception 'OUT_OF_STOCK:%', p.name; end if;
    v_subtotal := v_subtotal + p.price * r.q;
  end loop;
  v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into public.orders (tracking_code, customer_name, phone, province, city, address, postal_code, shipping_method, subtotal, shipping, total)
  values (v_code, p_customer->>'fullName', p_customer->>'phone', p_customer->>'province', p_customer->>'city',
          p_customer->>'address', null, coalesce(nullif(p_customer->>'shippingMethod',''), 'post'), v_subtotal, p_shipping, v_subtotal + p_shipping)
  returning id into v_order;
  insert into public.order_items (order_id, product_id, name, variant, unit_price, quantity)
  select v_order, pr.id, pr.name, nullif(e->>'variant', ''), pr.price, (e->>'quantity')::int
  from jsonb_array_elements(p_items) e join public.products pr on pr.id = (e->>'product_id')::uuid;
  return jsonb_build_object('order_id', v_order, 'tracking_code', v_code, 'total', v_subtotal + p_shipping);
end $$;

-- Idempotent: re-checks stock, decrements it, and marks the order paid in one transaction.
create or replace function public.finalize_payment(p_order uuid, p_ref text)
returns text language plpgsql security definer set search_path = public as $$
declare o public.orders%rowtype; it record;
begin
  select * into o from public.orders where id = p_order for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if o.payment_status = 'paid' then return 'already_paid'; end if;
  for it in select product_id, sum(quantity) as q from public.order_items where order_id = p_order group by product_id loop
    update public.products set stock = stock - it.q where id = it.product_id and stock >= it.q;
    if not found then raise exception 'OUT_OF_STOCK'; end if;
  end loop;
  update public.orders set payment_status = 'paid', order_status = 'paid', ref_id = p_ref, paid_at = now() where id = p_order;
  return 'paid';
end $$;

revoke all on function public.create_order(jsonb, jsonb, bigint) from public, anon, authenticated;
revoke all on function public.finalize_payment(uuid, text) from public, anon, authenticated;
grant execute on function public.create_order(jsonb, jsonb, bigint) to service_role;
grant execute on function public.finalize_payment(uuid, text) to service_role;

-- Product images
insert into storage.buckets (id, name, public) values ('products', 'products', true) on conflict do nothing;
create policy "admin uploads product images" on storage.objects for insert to authenticated with check (bucket_id = 'products' and public.is_admin());
create policy "admin updates product images" on storage.objects for update to authenticated using (bucket_id = 'products' and public.is_admin());
create policy "admin deletes product images" on storage.objects for delete to authenticated using (bucket_id = 'products' and public.is_admin());

-- After creating your admin user in Supabase Auth, grant access:
-- insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
