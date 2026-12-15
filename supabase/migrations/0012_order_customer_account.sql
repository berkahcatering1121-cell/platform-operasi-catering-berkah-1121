-- =====================================================================
-- Catering Berkah 1121 — Platform Operasi
-- Migration 0012: Tautkan pesanan ke akun pelanggan (login Google)
--
-- Menambah:
--   * orders.customer_id    -> auth.users(id) pelanggan yang login (opsional)
--   * orders.customer_email -> email akun pelanggan (opsional)
--   * kebijakan: pelanggan boleh MELIHAT pesanannya sendiri (untuk "Pesanan Saya")
-- =====================================================================

alter table public.orders
  add column if not exists customer_id uuid references auth.users(id) on delete set null;
alter table public.orders
  add column if not exists customer_email text;

create index if not exists orders_customer_idx on public.orders(customer_id);

-- Pelanggan yang login boleh membaca pesanan miliknya sendiri (selain staf yang
-- punya modul "pesanan"). Tidak membuka pesanan orang lain.
drop policy if exists orders_own_select on public.orders;
create policy orders_own_select on public.orders
  for select to authenticated
  using (customer_id = auth.uid());
