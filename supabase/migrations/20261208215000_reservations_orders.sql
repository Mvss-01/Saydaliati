alter table public.commandes enable row level security;
alter table public.commande_items enable row level security;

drop policy if exists "patients and pharmacy owners read orders" on public.commandes;
create policy "patients and pharmacy owners read orders"
  on public.commandes for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1
      from public.pharmacies p
      where p.id = commandes.pharmacy_id
        and p.owner_id = auth.uid()
    )
  );

drop policy if exists "pharmacy owners update order status" on public.commandes;
create policy "pharmacy owners update order status"
  on public.commandes for update to authenticated
  using (
    exists (
      select 1
      from public.pharmacies p
      where p.id = commandes.pharmacy_id
        and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.pharmacies p
      where p.id = commandes.pharmacy_id
        and p.owner_id = auth.uid()
    )
  );

drop policy if exists "patients and pharmacy owners read order items" on public.commande_items;
create policy "patients and pharmacy owners read order items"
  on public.commande_items for select to authenticated
  using (
    exists (
      select 1
      from public.commandes c
      where c.id = commande_items.commande_id
        and (
          c.user_id = auth.uid()
          or exists (
            select 1
            from public.pharmacies p
            where p.id = c.pharmacy_id
              and p.owner_id = auth.uid()
          )
        )
    )
  );

revoke insert, update, delete on public.commandes from anon, authenticated;
grant select on public.commandes to authenticated;
grant update (status) on public.commandes to authenticated;
revoke insert, update, delete on public.commande_items from anon, authenticated;
grant select on public.commande_items to authenticated;

create or replace function public.create_reservation_order(
  p_pharmacy_id uuid,
  p_product_id uuid,
  p_quantity integer
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_stock integer;
  v_price numeric(10, 2);
  v_total numeric(10, 2);
  v_order_id uuid;
begin
  if v_user_id is null
    or coalesce(auth.jwt() -> 'user_metadata' ->> 'role', '') <> 'patient' then
    raise exception 'Connectez-vous avec un compte patient pour réserver.';
  end if;

  if p_quantity is null or p_quantity <= 0 then
    raise exception 'La quantité doit être supérieure à zéro.';
  end if;

  if not exists (
    select 1
    from public.pharmacies p
    where p.id = p_pharmacy_id
      and p.etat = 'active'
  ) then
    raise exception 'Cette pharmacie n’est pas disponible.';
  end if;

  select s.stock, s.prix
  into v_stock, v_price
  from public.pharmacy_stock s
  where s.pharmacy_id = p_pharmacy_id
    and s.product_id = p_product_id
    and (s.date_peremption is null or s.date_peremption >= current_date)
  for update;

  if not found or v_stock < p_quantity then
    raise exception 'Le stock disponible a changé. Actualisez puis réessayez.';
  end if;
  if v_price is null or v_price < 0 then
    raise exception 'Le prix du médicament n’est pas valide.';
  end if;

  v_total := v_price * p_quantity;

  update public.pharmacy_stock
  set stock = stock - p_quantity,
      updated_at = now()
  where pharmacy_id = p_pharmacy_id
    and product_id = p_product_id;

  insert into public.commandes (user_id, pharmacy_id, total_price, status)
  values (v_user_id, p_pharmacy_id, v_total, 'pending')
  returning id into v_order_id;

  insert into public.commande_items (commande_id, product_id, pharmacy_id, quantity, price)
  values (v_order_id, p_product_id, p_pharmacy_id, p_quantity, v_price);

  return v_order_id;
end;
$$;

revoke all on function public.create_reservation_order(uuid, uuid, integer) from public, anon;
grant execute on function public.create_reservation_order(uuid, uuid, integer) to authenticated;

create or replace function public.restore_order_stock_on_cancellation()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.status is distinct from 'cancelled' and new.status = 'cancelled' then
    update public.pharmacy_stock s
    set stock = s.stock + i.quantity,
        updated_at = now()
    from public.commande_items i
    where i.commande_id = new.id
      and s.pharmacy_id = i.pharmacy_id
      and s.product_id = i.product_id;
  end if;
  return new;
end;
$$;

create or replace function public.validate_order_status_transition()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.user_id is distinct from old.user_id
    or new.id is distinct from old.id
    or new.pharmacy_id is distinct from old.pharmacy_id
    or new.total_price is distinct from old.total_price
    or new.created_at is distinct from old.created_at then
    raise exception 'Only an order status can be changed.';
  end if;

  if new.status = old.status then
    return new;
  end if;

  if new.status is null
    or old.status in ('completed', 'cancelled')
    or (old.status = 'pending' and new.status not in ('confirmed', 'ready', 'cancelled'))
    or (old.status = 'confirmed' and new.status not in ('ready', 'cancelled'))
    or (old.status = 'ready' and new.status not in ('completed', 'cancelled')) then
    raise exception 'Invalid order status transition: % to %.', old.status, new.status;
  end if;

  return new;
end;
$$;

drop trigger if exists validate_order_status_before_update on public.commandes;
create trigger validate_order_status_before_update
  before update on public.commandes
  for each row
  execute function public.validate_order_status_transition();

drop trigger if exists restore_order_stock_after_cancellation on public.commandes;
create trigger restore_order_stock_after_cancellation
  after update of status on public.commandes
  for each row
  execute function public.restore_order_stock_on_cancellation();
