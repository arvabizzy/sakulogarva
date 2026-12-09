-- ============================================================
-- SakuLog - Skema Database (Supabase / PostgreSQL)
-- Jalankan seluruh isi file ini di Supabase SQL Editor.
-- ============================================================

-- ---------- TABEL ----------

-- Daftar orang yang pernah dipinjam/ditalangi
create table if not exists public.borrowers (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null,
  phone       text,
  created_at  timestamptz not null default now()
);
create index if not exists borrowers_user_idx on public.borrowers(user_id);

-- Transaksi talangan (utang)
create table if not exists public.loans (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  borrower_id  uuid not null references public.borrowers(id) on delete cascade,
  amount       numeric(14,2) not null check (amount > 0),
  category     text not null default 'Lain-lain',
  date_given   date not null default current_date,
  due_date     date,
  status       text not null default 'belum_lunas' check (status in ('belum_lunas', 'lunas')),
  created_at   timestamptz not null default now()
);
create index if not exists loans_user_idx on public.loans(user_id);
create index if not exists loans_borrower_idx on public.loans(borrower_id);
create index if not exists loans_due_idx on public.loans(due_date);

-- Cicilan / pelunasan
create table if not exists public.payments (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  loan_id     uuid not null references public.loans(id) on delete cascade,
  amount      numeric(14,2) not null check (amount > 0),
  paid_at     date not null default current_date,
  note        text,
  created_at  timestamptz not null default now()
);
create index if not exists payments_user_idx on public.payments(user_id);
create index if not exists payments_loan_idx on public.payments(loan_id);

-- Metode / tujuan pembayaran milik admin
create table if not exists public.payment_methods (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users(id) on delete cascade,
  label           text not null,
  type            text not null default 'lain' check (type in ('dana', 'bank', 'cash', 'lain')),
  provider        text,
  account_number  text,
  account_name    text,
  created_at      timestamptz not null default now()
);
create index if not exists payment_methods_user_idx on public.payment_methods(user_id);

-- Kas pribadi (pemasukan / pengeluaran)
create table if not exists public.kas_transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  type        text not null check (type in ('masuk', 'keluar')),
  amount      numeric(14,2) not null check (amount > 0),
  category    text not null default 'Lain-lain',
  note        text,
  date        date not null default current_date,
  created_at  timestamptz not null default now()
);
create index if not exists kas_user_idx on public.kas_transactions(user_id);
create index if not exists kas_date_idx on public.kas_transactions(date);

-- ---------- TRIGGER: auto-update status loan ----------

create or replace function public.refresh_loan_status(p_loan_id uuid)
returns void
language plpgsql
security invoker
as $$
declare
  v_amount   numeric(14,2);
  v_paid     numeric(14,2);
begin
  select amount into v_amount from public.loans where id = p_loan_id;
  if v_amount is null then
    return;
  end if;

  select coalesce(sum(amount), 0) into v_paid
  from public.payments where loan_id = p_loan_id;

  update public.loans
     set status = case when v_paid >= v_amount then 'lunas' else 'belum_lunas' end
   where id = p_loan_id;
end;
$$;

create or replace function public.trg_payments_refresh()
returns trigger
language plpgsql
security invoker
as $$
begin
  if (tg_op = 'DELETE') then
    perform public.refresh_loan_status(old.loan_id);
    return old;
  end if;
  perform public.refresh_loan_status(new.loan_id);
  if (tg_op = 'UPDATE' and old.loan_id <> new.loan_id) then
    perform public.refresh_loan_status(old.loan_id);
  end if;
  return new;
end;
$$;

drop trigger if exists payments_refresh on public.payments;
create trigger payments_refresh
  after insert or update or delete on public.payments
  for each row execute function public.trg_payments_refresh();

-- ---------- ROW LEVEL SECURITY ----------
-- Semua tabel terkunci: user hanya bisa akses baris miliknya sendiri.

alter table public.borrowers        enable row level security;
alter table public.loans            enable row level security;
alter table public.payments         enable row level security;
alter table public.payment_methods  enable row level security;
alter table public.kas_transactions enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array['borrowers','loans','payments','payment_methods','kas_transactions']
  loop
    execute format('drop policy if exists "%s_owner" on public.%I;', t, t);
    execute format(
      'create policy "%s_owner" on public.%I
         for all
         using (user_id = auth.uid())
         with check (user_id = auth.uid());',
      t, t
    );
  end loop;
end $$;
