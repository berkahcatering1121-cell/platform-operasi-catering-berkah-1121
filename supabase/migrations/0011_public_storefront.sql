-- =====================================================================
-- Catering Berkah 1121 — Platform Operasi
-- Migration 0011: Public storefront (customer-facing catalog + orders)
--
-- Adds:
--   * menu_items.image_url            (foto menu, diunggah staf)
--   * anon (public) read of the menu catalog                 -> Produk page
--   * public bucket "menu-images"     (foto menu, dibaca publik)
--   * table "orders"                  (pesanan pelanggan, anon boleh insert)
--   * bucket "order-proofs"           (bukti transfer, anon upload)
--   * module "pesanan"                (staf melihat & mengelola pesanan)
--
-- HPP / resep (menu_ingredients) TIDAK diekspos ke publik — hanya nama,
-- deskripsi, harga jual, dan foto.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Kolom foto menu
-- ---------------------------------------------------------------------
alter table public.menu_items add column if not exists image_url text;

-- Bangun ulang view menu agar memuat image_url (security_invoker: RLS tetap).
create or replace view public.v_menu_items
with (security_invoker = true) as
select
  mi.id,
  mi.category_id,
  mc.name as category_name,
  mi.name,
  mi.description,
  mi.sell_price,
  mi.sort,
  coalesce(ing.hpp, 0)             as hpp,
  coalesce(ing.ingredient_count,0) as ingredient_count,
  case
    when coalesce(ing.ingredient_count, 0) = 0 then null
    when mi.sell_price > 0 then round((mi.sell_price - coalesce(ing.hpp,0)) / mi.sell_price, 4)
    else 0
  end as margin,
  case
    when coalesce(ing.ingredient_count, 0) = 0 then 'none'
    when mi.sell_price <= 0 then 'red'
    when (mi.sell_price - coalesce(ing.hpp,0)) / mi.sell_price >= 0.50 then 'green'
    when (mi.sell_price - coalesce(ing.hpp,0)) / mi.sell_price >= 0.35 then 'amber'
    else 'red'
  end as margin_health,
  -- Kolom baru ditaruh DI AKHIR agar "create or replace view" tidak error
  -- (Postgres melarang menyisipkan/menamai ulang kolom view di tengah).
  mi.image_url
from public.menu_items mi
join public.menu_categories mc on mc.id = mi.category_id
left join lateral (
  select sum(qty * price) as hpp, count(*) as ingredient_count
  from public.menu_ingredients where menu_item_id = mi.id
) ing on true;

-- ---------------------------------------------------------------------
-- 2) Baca katalog untuk pengunjung publik (anon)
--    Hanya menu_categories + menu_items. menu_ingredients tetap tertutup.
-- ---------------------------------------------------------------------
drop policy if exists menu_categories_public_select on public.menu_categories;
create policy menu_categories_public_select on public.menu_categories
  for select to anon using (true);

drop policy if exists menu_items_public_select on public.menu_items;
create policy menu_items_public_select on public.menu_items
  for select to anon using (true);

-- ---------------------------------------------------------------------
-- 3) Bucket foto menu (publik; tulis hanya oleh pemilik modul master)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do nothing;

drop policy if exists "menu-images read" on storage.objects;
create policy "menu-images read" on storage.objects
  for select using (bucket_id = 'menu-images');
drop policy if exists "menu-images insert" on storage.objects;
create policy "menu-images insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'menu-images' and public.has_module('master'));
drop policy if exists "menu-images update" on storage.objects;
create policy "menu-images update" on storage.objects
  for update to authenticated using (bucket_id = 'menu-images' and public.has_module('master'));
drop policy if exists "menu-images delete" on storage.objects;
create policy "menu-images delete" on storage.objects
  for delete to authenticated using (bucket_id = 'menu-images' and public.has_module('master'));

-- ---------------------------------------------------------------------
-- 4) Tabel pesanan pelanggan
-- ---------------------------------------------------------------------
create table if not exists public.orders (
  id              uuid primary key default gen_random_uuid(),
  code            text not null unique
                    default ('ORD-' || to_char(now(),'YYMMDD') || '-' ||
                             upper(substr(replace(gen_random_uuid()::text,'-',''),1,5))),
  customer_name   text not null,
  customer_phone  text not null,
  customer_address text,
  event_date      date,
  delivery_time   text,
  items           jsonb not null default '[]'::jsonb,   -- [{menu_item_id,name,price,qty,subtotal}]
  subtotal        numeric(14,2) not null default 0,
  note            text,
  payment_method  text not null default 'wa'
                    check (payment_method in ('wa','transfer')),
  payment_proof   text,                                 -- path di bucket order-proofs
  status          text not null default 'Baru'
                    check (status in ('Baru','Dikonfirmasi','Diproses','Selesai','Batal')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders(created_at desc);
create index if not exists orders_status_idx on public.orders(status);

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

alter table public.orders enable row level security;

-- Pelanggan (anon) & staf boleh membuat pesanan. Guard ringan terhadap payload.
drop policy if exists orders_public_insert on public.orders;
create policy orders_public_insert on public.orders
  for insert to anon, authenticated
  with check (
    char_length(customer_name)  between 1 and 200 and
    char_length(customer_phone) between 1 and 40  and
    char_length(coalesce(customer_address,'')) <= 1000 and
    char_length(coalesce(note,''))             <= 2000 and
    subtotal >= 0 and
    status = 'Baru'
  );

-- Baca / ubah / hapus: hanya staf dengan modul "pesanan" (Super Admin otomatis).
drop policy if exists orders_select on public.orders;
create policy orders_select on public.orders
  for select to authenticated using (public.has_module('pesanan'));
drop policy if exists orders_update on public.orders;
create policy orders_update on public.orders
  for update to authenticated
  using (public.has_module('pesanan')) with check (public.has_module('pesanan'));
drop policy if exists orders_delete on public.orders;
create policy orders_delete on public.orders
  for delete to authenticated using (public.has_module('pesanan'));

-- ---------------------------------------------------------------------
-- 5) Bucket bukti transfer (anon upload; dibaca staf via signed URL)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('order-proofs', 'order-proofs', false)
on conflict (id) do nothing;

drop policy if exists "order-proofs insert" on storage.objects;
create policy "order-proofs insert" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'order-proofs');
drop policy if exists "order-proofs read" on storage.objects;
create policy "order-proofs read" on storage.objects
  for select to authenticated using (bucket_id = 'order-proofs' and public.has_module('pesanan'));
drop policy if exists "order-proofs delete" on storage.objects;
create policy "order-proofs delete" on storage.objects
  for delete to authenticated using (bucket_id = 'order-proofs' and public.has_module('pesanan'));

-- Alur: jika pelanggan memilih transfer, bukti diunggah ke bucket order-proofs
-- lebih dulu, lalu pesanan dibuat dengan payment_proof = path tsb (lihat insert
-- policy di atas). Anon tidak diberi hak UPDATE sama sekali.
