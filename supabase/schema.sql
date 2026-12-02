-- NDR CENTRAL V1.1 — executar no SQL Editor do Supabase.
-- A política pública permite ler apenas o catálogo. Escrita somente para perfil admin.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.systems (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 70),
  url text not null default '',
  description text not null default '',
  category text not null default 'Outros',
  status text not null default 'Planejado' check (status in ('Ativo','Em desenvolvimento','Planejado','Em manutenção')),
  icon text not null default '✦',
  sort_order integer not null default 10,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.systems enable row level security;

create or replace function public.is_ndr_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_ndr_admin() from public;
grant execute on function public.is_ndr_admin() to authenticated;

drop policy if exists "Profiles read own" on public.profiles;
create policy "Profiles read own" on public.profiles
for select to authenticated using (id = auth.uid());

drop policy if exists "Public can read systems" on public.systems;
create policy "Public can read systems" on public.systems
for select to anon, authenticated using (true);

drop policy if exists "Admins insert systems" on public.systems;
create policy "Admins insert systems" on public.systems
for insert to authenticated with check (public.is_ndr_admin());

drop policy if exists "Admins update systems" on public.systems;
create policy "Admins update systems" on public.systems
for update to authenticated using (public.is_ndr_admin()) with check (public.is_ndr_admin());

drop policy if exists "Admins delete systems" on public.systems;
create policy "Admins delete systems" on public.systems
for delete to authenticated using (public.is_ndr_admin());

grant select on public.systems to anon, authenticated;
grant insert, update, delete on public.systems to authenticated;
grant select on public.profiles to authenticated;

insert into public.systems (name,url,description,category,status,icon,sort_order)
select * from (values
 ('NDR SOCIAL AI','https://ia.ndrsom.com.br','Inteligência artificial e marketing digital.','Marketing e Inteligência Artificial','Em desenvolvimento','✦',1),
 ('NDR DOWNLOADER','','Ferramentas de processamento de mídia.','Ferramentas digitais','Em desenvolvimento','⇩',2),
 ('ITA PRINT','','Gestão e operação da gráfica.','Gestão empresarial','Em desenvolvimento','▣',3)
) as seed(name,url,description,category,status,icon,sort_order)
where not exists (select 1 from public.systems);
