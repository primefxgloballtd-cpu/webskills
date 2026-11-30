-- ════════════════════════════════════════════════════════════════════════════
-- PrimeFX Robot — initial schema
-- Run in the Supabase SQL editor (or `supabase db push`). Safe to re-run parts
-- guarded with IF NOT EXISTS; review before running against production data.
-- ════════════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ─── Profiles & roles ───────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, nullif(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
-- Customers may only change their display name (role/email are not updatable by them).
revoke update on public.profiles from authenticated, anon;
grant update (full_name) on public.profiles to authenticated;

create policy "profiles: read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles: update own name" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- ─── Plans (prices & benefits are edited in /admin/plans) ──────────────────
create table if not exists public.plans (
  id text primary key,
  name text not null,
  tagline text not null default '',
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'usd',
  billing_label text not null,
  duration_days integer check (duration_days is null or duration_days > 0),
  max_accounts integer not null default 1 check (max_accounts > 0),
  vps_months integer not null default 0 check (vps_months >= 0),
  includes_ea_files boolean not null default false,
  priority_support boolean not null default false,
  features jsonb not null default '[]'::jsonb,
  highlighted boolean not null default false,
  badge text,
  sort_order integer not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

drop trigger if exists plans_touch on public.plans;
create trigger plans_touch before update on public.plans
  for each row execute function public.touch_updated_at();

alter table public.plans enable row level security;
create policy "plans: public read active" on public.plans
  for select using (active or public.is_admin());
create policy "plans: admin write" on public.plans
  for all using (public.is_admin()) with check (public.is_admin());

insert into public.plans (id, name, tagline, price_cents, billing_label, duration_days, max_accounts, vps_months, includes_ea_files, priority_support, features, highlighted, badge, sort_order)
values
  ('starter', 'Starter EA', 'One month of automated XAUUSD trading on a single account.', 14900, '/month', 30, 1, 0, false, false,
    '["One-month licence","Installation assistance","Configuration and optimisation","Customer support"]', false, null, 1),
  ('pro', 'Pro EA', 'Three months of operation at a lower effective monthly cost.', 24900, '/3 months', 90, 1, 0, false, false,
    '["Three-month licence","Installation assistance","Configuration and optimisation","Customer support"]', false, null, 2),
  ('elite', 'Elite EA', 'A lifetime licence with hosting, multi-account use and the EA files.', 49900, 'lifetime', null, 3, 6, true, true,
    '["Lifetime licence","Six months of VPS hosting","Connect up to three accounts","Priority support","Installation and optimisation","EA files included"]', true, 'Best value', 3)
on conflict (id) do nothing;

-- ─── Orders ─────────────────────────────────────────────────────────────────
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  plan_id text not null references public.plans (id),
  stripe_session_id text unique,
  stripe_payment_intent text,
  amount_cents integer not null,
  currency text not null default 'usd',
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'expired', 'refunded')),
  renew_licence_id uuid,
  consent_immediate_supply_at timestamptz,
  receipt_url text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);

alter table public.orders enable row level security;
create policy "orders: read own or admin" on public.orders
  for select using (user_id = auth.uid() or public.is_admin());
-- Inserts/updates happen only on the server with the service role.

-- ─── Licences ───────────────────────────────────────────────────────────────
create table if not exists public.licences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  plan_id text not null references public.plans (id),
  order_id uuid references public.orders (id),
  licence_key text not null unique default ('PFX-' || upper(encode(gen_random_bytes(10), 'hex'))),
  status text not null default 'active' check (status in ('active', 'suspended', 'cancelled')),
  setup_status text not null default 'awaiting_setup' check (setup_status in ('awaiting_setup', 'in_progress', 'completed')),
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  max_accounts integer not null default 1,
  includes_ea_files boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists licences_user_idx on public.licences (user_id);

drop trigger if exists licences_touch on public.licences;
create trigger licences_touch before update on public.licences
  for each row execute function public.touch_updated_at();

alter table public.licences enable row level security;
create policy "licences: read own or admin" on public.licences
  for select using (user_id = auth.uid() or public.is_admin());
create policy "licences: admin write" on public.licences
  for all using (public.is_admin()) with check (public.is_admin());

create or replace function public.licence_is_current(l public.licences)
returns boolean language sql stable as $$
  select l.status = 'active' and (l.expires_at is null or l.expires_at > now());
$$;

-- ─── Trading accounts (identifiers only — never passwords) ─────────────────
create table if not exists public.trading_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  licence_id uuid not null references public.licences (id) on delete cascade,
  platform text not null default 'MT5',
  broker text not null,
  server text not null,
  login text not null,
  account_type text not null default 'live' check (account_type in ('live', 'demo', 'prop')),
  label text,
  status text not null default 'pending' check (status in ('pending', 'connected', 'paused', 'disconnected')),
  staff_notes text,
  created_at timestamptz not null default now(),
  unique (licence_id, server, login)
);

alter table public.trading_accounts enable row level security;
create policy "accounts: read own or admin" on public.trading_accounts
  for select using (user_id = auth.uid() or public.is_admin());
create policy "accounts: insert own pending" on public.trading_accounts
  for insert with check (
    user_id = auth.uid()
    and status = 'pending'
    and staff_notes is null
    and exists (select 1 from public.licences l where l.id = licence_id and l.user_id = auth.uid() and public.licence_is_current(l))
  );
create policy "accounts: delete own pending" on public.trading_accounts
  for delete using (user_id = auth.uid() and status = 'pending');
create policy "accounts: admin all" on public.trading_accounts
  for all using (public.is_admin()) with check (public.is_admin());

create or replace function public.enforce_account_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  lim integer;
  used integer;
begin
  select max_accounts into lim from public.licences where id = new.licence_id;
  select count(*) into used from public.trading_accounts where licence_id = new.licence_id;
  if used >= coalesce(lim, 1) then
    raise exception 'This licence allows % trading account(s).', coalesce(lim, 1) using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
drop trigger if exists trading_accounts_limit on public.trading_accounts;
create trigger trading_accounts_limit before insert on public.trading_accounts
  for each row execute function public.enforce_account_limit();

-- ─── VPS instances (managed by staff) ───────────────────────────────────────
create table if not exists public.vps_instances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  licence_id uuid references public.licences (id) on delete set null,
  provider text,
  region text,
  spec text,
  hostname text,
  status text not null default 'provisioning' check (status in ('provisioning', 'running', 'stopped', 'expired')),
  expires_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);
alter table public.vps_instances enable row level security;
create policy "vps: read own or admin" on public.vps_instances
  for select using (user_id = auth.uid() or public.is_admin());
create policy "vps: admin write" on public.vps_instances
  for all using (public.is_admin()) with check (public.is_admin());

-- ─── EA files (stored in the private "ea-files" bucket) ─────────────────────
create table if not exists public.ea_files (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  version text not null,
  platform text not null default 'MT5',
  storage_path text not null,
  release_notes text,
  active boolean not null default true,
  released_at timestamptz not null default now()
);
alter table public.ea_files enable row level security;
create policy "ea_files: entitled clients read" on public.ea_files
  for select using (
    public.is_admin()
    or (
      active and exists (
        select 1 from public.licences l
        where l.user_id = auth.uid() and l.includes_ea_files and public.licence_is_current(l)
      )
    )
  );
create policy "ea_files: admin write" on public.ea_files
  for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public)
values ('ea-files', 'ea-files', false)
on conflict (id) do nothing;
-- No storage policies are granted to clients: downloads are served through
-- short-lived signed URLs created on the server after an entitlement check.

-- ─── Support tickets ────────────────────────────────────────────────────────
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject text not null check (char_length(subject) between 3 and 160),
  category text not null default 'general' check (category in ('installation', 'vps', 'billing', 'performance', 'general')),
  status text not null default 'awaiting_support' check (status in ('awaiting_support', 'awaiting_customer', 'resolved', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 8000),
  is_staff boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists ticket_messages_ticket_idx on public.ticket_messages (ticket_id, created_at);

alter table public.support_tickets enable row level security;
alter table public.ticket_messages enable row level security;

create policy "tickets: read own or admin" on public.support_tickets
  for select using (user_id = auth.uid() or public.is_admin());
create policy "tickets: create own" on public.support_tickets
  for insert with check (user_id = auth.uid() and status = 'awaiting_support');
create policy "tickets: admin update" on public.support_tickets
  for update using (public.is_admin()) with check (public.is_admin());

create policy "messages: read own ticket or admin" on public.ticket_messages
  for select using (
    public.is_admin() or exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = auth.uid())
  );
create policy "messages: customer reply" on public.ticket_messages
  for insert with check (
    author_id = auth.uid() and is_staff = false
    and exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = auth.uid() and t.status <> 'closed')
  );
create policy "messages: staff reply" on public.ticket_messages
  for insert with check (public.is_admin() and author_id = auth.uid());

create or replace function public.ticket_after_message()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.support_tickets
     set status = case when new.is_staff then 'awaiting_customer' else 'awaiting_support' end,
         updated_at = now()
   where id = new.ticket_id and status <> 'closed';
  return new;
end;
$$;
drop trigger if exists ticket_messages_after on public.ticket_messages;
create trigger ticket_messages_after after insert on public.ticket_messages
  for each row execute function public.ticket_after_message();

-- ─── Verified performance snapshots ─────────────────────────────────────────
create table if not exists public.performance_snapshots (
  id uuid primary key default gen_random_uuid(),
  account_label text not null,
  verify_url text not null,
  as_of timestamptz not null,
  started_at date,
  headline jsonb not null default '{}'::jsonb,
  equity jsonb not null default '[]'::jsonb,
  gain jsonb not null default '[]'::jsonb,
  monthly jsonb not null default '[]'::jsonb,
  trades jsonb not null default '[]'::jsonb,
  notes text,
  published boolean not null default false,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);
alter table public.performance_snapshots enable row level security;
create policy "snapshots: public read published" on public.performance_snapshots
  for select using (published or public.is_admin());
create policy "snapshots: admin write" on public.performance_snapshots
  for all using (public.is_admin()) with check (public.is_admin());

-- ─── Testimonials (published only when approved AND consent recorded) ──────
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  author_name text not null,
  author_location text,
  body text not null,
  rating integer check (rating between 1 and 5),
  source text not null default 'direct' check (source in ('direct', 'trustpilot', 'google', 'myfxbook', 'other')),
  source_url text,
  screenshot_url text,
  verified_customer boolean not null default false,
  consent_obtained boolean not null default false,
  approved boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.testimonials enable row level security;
create policy "testimonials: public read approved" on public.testimonials
  for select using ((approved and consent_obtained) or public.is_admin());
create policy "testimonials: admin write" on public.testimonials
  for all using (public.is_admin()) with check (public.is_admin());

-- ─── Contact messages (inserted server-side) ────────────────────────────────
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  user_agent text,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
create policy "contact: admin read" on public.contact_messages
  for select using (public.is_admin());
create policy "contact: admin update" on public.contact_messages
  for update using (public.is_admin()) with check (public.is_admin());

-- ─── Site settings (review links, etc.) ─────────────────────────────────────
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
create policy "settings: public read" on public.site_settings for select using (true);
create policy "settings: admin write" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- ─── Stripe webhook idempotency ─────────────────────────────────────────────
create table if not exists public.stripe_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);
alter table public.stripe_events enable row level security; -- service role only

-- ─── Order fulfilment (called by the Stripe webhook with the service role) ──
create or replace function public.fulfil_order(
  p_session_id text,
  p_payment_intent text,
  p_amount_cents integer,
  p_currency text
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  o public.orders;
  p public.plans;
  lic_id uuid;
  existing public.licences;
begin
  select * into o from public.orders where stripe_session_id = p_session_id for update;
  if not found then
    raise exception 'Unknown checkout session %', p_session_id;
  end if;

  if o.status = 'paid' then
    select id into lic_id from public.licences where order_id = o.id limit 1;
    if lic_id is null and o.renew_licence_id is not null then
      lic_id := o.renew_licence_id;
    end if;
    return lic_id; -- already fulfilled (idempotent)
  end if;

  update public.orders
     set status = 'paid', paid_at = now(), stripe_payment_intent = p_payment_intent,
         amount_cents = p_amount_cents, currency = lower(p_currency)
   where id = o.id;

  select * into p from public.plans where id = o.plan_id;

  -- Renewal of an existing, time-limited licence for the same customer and plan.
  if o.renew_licence_id is not null then
    select * into existing from public.licences
     where id = o.renew_licence_id and user_id = o.user_id and plan_id = o.plan_id;
    if found and existing.expires_at is not null and p.duration_days is not null then
      update public.licences
         set expires_at = greatest(existing.expires_at, now()) + make_interval(days => p.duration_days),
             status = 'active'
       where id = existing.id;
      return existing.id;
    end if;
  end if;

  insert into public.licences (user_id, plan_id, order_id, starts_at, expires_at, max_accounts, includes_ea_files)
  values (
    o.user_id, o.plan_id, o.id, now(),
    case when p.duration_days is null then null else now() + make_interval(days => p.duration_days) end,
    p.max_accounts, p.includes_ea_files
  )
  returning id into lic_id;

  if p.vps_months > 0 then
    insert into public.vps_instances (user_id, licence_id, status, expires_at, notes)
    values (o.user_id, lic_id, 'provisioning', now() + make_interval(months => p.vps_months),
            'Included with ' || p.name || ' — awaiting provisioning by the PrimeFX team.');
  end if;

  return lic_id;
end;
$$;
revoke all on function public.fulfil_order(text, text, integer, text) from public, anon, authenticated;

create or replace function public.refund_order(p_payment_intent text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.orders set status = 'refunded' where stripe_payment_intent = p_payment_intent;
  update public.licences set status = 'suspended'
   where order_id in (select id from public.orders where stripe_payment_intent = p_payment_intent);
end;
$$;
revoke all on function public.refund_order(text) from public, anon, authenticated;

-- ─── Make yourself an admin (run once, with your own email) ────────────────
-- update public.profiles set role = 'admin' where email = 'you@example.com';
