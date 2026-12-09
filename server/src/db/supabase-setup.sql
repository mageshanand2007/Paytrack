-- PayTrack — Supabase setup
-- Run this once in: Supabase Dashboard → SQL Editor → New query → paste → Run.
-- Safe to re-run.

create extension if not exists "uuid-ossp";

-- Invoices
create table if not exists public.invoices (
    id uuid primary key default uuid_generate_v4(),
    invoice_number varchar(50) unique not null,
    client_name varchar(255) not null,
    client_email varchar(255) not null,
    client_phone varchar(50),
    client_address text,
    client_gstin varchar(50),
    issue_date date not null default current_date,
    due_date date not null,
    status varchar(30) not null default 'Unpaid'
        check (status in ('Paid', 'Unpaid', 'Partially Paid', 'Overdue')),
    subtotal numeric(12, 2) not null default 0,
    gst_rate numeric(5, 2) not null default 18,
    gst_amount numeric(12, 2) not null default 0,
    discount numeric(12, 2) not null default 0,
    total_amount numeric(12, 2) not null default 0,
    paid_amount numeric(12, 2) not null default 0,
    balance_due numeric(12, 2) not null default 0,
    notes text,
    upi_id varchar(100) default 'paytrack.business@okhdfcbank',
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Invoice line items
create table if not exists public.invoice_items (
    id uuid primary key default uuid_generate_v4(),
    invoice_id uuid references public.invoices(id) on delete cascade,
    description text not null,
    quantity numeric(10, 2) not null default 1,
    unit_price numeric(12, 2) not null default 0,
    amount numeric(12, 2) not null default 0,
    created_at timestamptz default now()
);

-- UPI transactions
create table if not exists public.transactions (
    id uuid primary key default uuid_generate_v4(),
    transaction_id varchar(100) unique not null,
    utr_number varchar(50) unique not null,
    invoice_id uuid references public.invoices(id) on delete set null,
    invoice_number varchar(50),
    payer_upi_id varchar(100) not null,
    payee_upi_id varchar(100) not null default 'paytrack.business@okhdfcbank',
    amount numeric(12, 2) not null,
    status varchar(30) not null default 'SUCCESS' check (status in ('SUCCESS', 'FAILED', 'PENDING')),
    failure_reason text,
    payment_method varchar(50) default 'UPI',
    payment_app varchar(50) default 'Google Pay',
    created_at timestamptz default now()
);

create index if not exists idx_invoices_status on public.invoices(status);
create index if not exists idx_invoices_due_date on public.invoices(due_date);
create index if not exists idx_invoice_items_invoice_id on public.invoice_items(invoice_id);
create index if not exists idx_transactions_invoice_id on public.transactions(invoice_id);
create index if not exists idx_transactions_status on public.transactions(status);
create index if not exists idx_transactions_created_at on public.transactions(created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.transactions enable row level security;

-- The PayTrack server currently connects with the PUBLISHABLE key (role: anon),
-- so these policies let that role read and write. The key only lives in
-- server/.env and is never sent to the browser.
--
-- For production: put the SECRET key (sb_secret_...) in SUPABASE_KEY instead —
-- it bypasses RLS — and then drop these three policies so the public key has
-- no access at all:
--   drop policy "paytrack_server_access" on public.invoices;
--   drop policy "paytrack_server_access" on public.invoice_items;
--   drop policy "paytrack_server_access" on public.transactions;
drop policy if exists "paytrack_server_access" on public.invoices;
drop policy if exists "paytrack_server_access" on public.invoice_items;
drop policy if exists "paytrack_server_access" on public.transactions;
create policy "paytrack_server_access" on public.invoices for all to anon using (true) with check (true);
create policy "paytrack_server_access" on public.invoice_items for all to anon using (true) with check (true);
create policy "paytrack_server_access" on public.transactions for all to anon using (true) with check (true);

grant select, insert, update, delete on public.invoices, public.invoice_items, public.transactions to anon;

-- Make the new tables visible to the API immediately.
notify pgrst, 'reload schema';
