-- NÚMERA — schema inicial para ambiente de demonstração.
-- Não habilita vendas, pagamentos ou sorteios.
create extension if not exists pgcrypto;

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  category text not null default 'Geral',
  cover_image text,
  status text not null default 'draft' check (status in ('draft','review','approved','paused','closed')),
  legal_basis text,
  authorization_number text,
  rules_url text,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.organizer_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','admin','editor','viewer')),
  created_at timestamptz not null default now(),
  unique(user_id)
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.campaigns enable row level security;
alter table public.profiles enable row level security;
alter table public.organizer_members enable row level security;
alter table public.audit_logs enable row level security;

-- Somente campanhas aprovadas são visíveis publicamente.
create policy "Public can read approved campaigns"
on public.campaigns for select
to anon, authenticated
using (status = 'approved');

-- O usuário pode ler e atualizar apenas seu próprio perfil.
create policy "Users can read own profile"
on public.profiles for select
to authenticated using (auth.uid() = id);

create policy "Users can insert own profile"
on public.profiles for insert
to authenticated with check (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles for update
to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Associação administrativa não pode ser criada pelo próprio usuário via API pública.
-- Provisionamento de administradores deve ser feito pelo painel seguro do Supabase.
create policy "Users can read own membership"
on public.organizer_members for select
to authenticated using (auth.uid() = user_id);

-- Logs são privados; gravação administrativa será feita no servidor com credencial protegida.
create policy "Users cannot read audit logs by default"
on public.audit_logs for select
to authenticated using (false);
