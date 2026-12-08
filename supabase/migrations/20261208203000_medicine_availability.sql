create table if not exists public.pharmacy_stock (
  id uuid not null default gen_random_uuid(),
  pharmacy_id uuid not null,
  product_id uuid not null,
  stock integer not null default 0,
  prix numeric(10, 2) not null,
  date_peremption date null,
  updated_at timestamptz with time zone null default now(),
  constraint pharmacy_stocks_pkey primary key (id),
  constraint pharmacy_stocks_pharmacy_id_product_id_key unique (pharmacy_id, product_id),
  constraint pharmacy_stocks_pharmacy_id_fkey foreign key (pharmacy_id) references public.pharmacies (id) on delete cascade,
  constraint pharmacy_stocks_product_id_fkey foreign key (product_id) references public.products (id) on delete cascade,
  constraint pharmacy_stocks_stock_check check (stock >= 0)
);

alter table public.pharmacy_stock enable row level security;

drop policy if exists "pharmacy stock is readable" on public.pharmacy_stock;
create policy "pharmacy stock is readable"
  on public.pharmacy_stock for select to anon, authenticated
  using (true);

drop policy if exists "pharmacists manage their pharmacy stock" on public.pharmacy_stock;
create policy "pharmacists manage their pharmacy stock"
  on public.pharmacy_stock for all to authenticated
  using (
    exists (
      select 1
      from public.pharmacies p
      where p.id::text = pharmacy_stock.pharmacy_id
        and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.pharmacies p
      where p.id::text = pharmacy_stock.pharmacy_id
        and p.owner_id = auth.uid()
    )
  );

grant select on public.pharmacy_stock to anon, authenticated;
grant insert, update, delete on public.pharmacy_stock to authenticated;

create or replace function public.search_medicament_availability(p_product_ids text[])
returns table (
  pharmacy_id text,
  product_id text,
  status text,
  stock integer
)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select
    p.id::text,
    requested.product_id,
    case
      when inventory.stock is null or inventory.stock = 0 then 'rupture'
      when inventory.date_peremption < current_date then 'rupture'
      when inventory.stock <= 5 then 'limite'
      else 'dispo'
    end,
    coalesce(inventory.stock, 0)
  from public.pharmacies p
  cross join unnest(p_product_ids) as requested(product_id)
  left join public.pharmacy_stock inventory
    on inventory.pharmacy_id::text = p.id::text
    and inventory.product_id::text = requested.product_id
  where p.etat = 'active'
    and p.localisation is not null;
$$;

grant execute on function public.search_medicament_availability(text[]) to anon, authenticated;
