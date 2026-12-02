-- Run once in Supabase SQL editor (postal code removed from checkout)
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
  insert into public.orders (tracking_code, customer_name, phone, province, city, address, postal_code, subtotal, shipping, total)
  values (v_code, p_customer->>'fullName', p_customer->>'phone', p_customer->>'province', p_customer->>'city',
          p_customer->>'address', coalesce(p_customer->>'postalCode', ''), v_subtotal, p_shipping, v_subtotal + p_shipping)
  returning id into v_order;
  insert into public.order_items (order_id, product_id, name, variant, unit_price, quantity)
  select v_order, pr.id, pr.name, nullif(e->>'variant', ''), pr.price, (e->>'quantity')::int
  from jsonb_array_elements(p_items) e join public.products pr on pr.id = (e->>'product_id')::uuid;
  return jsonb_build_object('order_id', v_order, 'tracking_code', v_code, 'total', v_subtotal + p_shipping);
end $$;
