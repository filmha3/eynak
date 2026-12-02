-- Run once on an existing database (Supabase SQL editor), then re-run the create_order function from schema.sql.
alter table public.orders alter column postal_code drop not null;
alter table public.orders add column if not exists shipping_method text not null default 'post' check (shipping_method in ('post','courier'));
