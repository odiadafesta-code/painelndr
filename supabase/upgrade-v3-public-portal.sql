-- NDR CENTRAL 3.0.0
-- Portal público: leitura do catálogo sem login. Escrita permanece exclusiva ao admin.
alter table public.systems enable row level security;
alter table public.profiles enable row level security;

-- Remove políticas antigas que possam exigir AAL2/MFA ou conflitar com as novas.
drop policy if exists "Admins with MFA read systems" on public.systems;
drop policy if exists "Admins with MFA insert systems" on public.systems;
drop policy if exists "Admins with MFA update systems" on public.systems;
drop policy if exists "Admins with MFA delete systems" on public.systems;
drop policy if exists "Public can read systems" on public.systems;
drop policy if exists "NDR admins read systems" on public.systems;
drop policy if exists "Admins insert systems" on public.systems;
drop policy if exists "Admins update systems" on public.systems;
drop policy if exists "Admins delete systems" on public.systems;

create or replace function public.is_ndr_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;
revoke all on function public.is_ndr_admin() from public;
grant execute on function public.is_ndr_admin() to authenticated;

drop policy if exists "Public can read systems" on public.systems;
drop policy if exists "Admins insert systems" on public.systems;
drop policy if exists "Admins update systems" on public.systems;
drop policy if exists "Admins delete systems" on public.systems;

create policy "Public can read systems" on public.systems
  for select to anon, authenticated using (true);
create policy "Admins insert systems" on public.systems
  for insert to authenticated with check (public.is_ndr_admin());
create policy "Admins update systems" on public.systems
  for update to authenticated using (public.is_ndr_admin()) with check (public.is_ndr_admin());
create policy "Admins delete systems" on public.systems
  for delete to authenticated using (public.is_ndr_admin());

grant select on public.systems to anon, authenticated;
grant insert, update, delete on public.systems to authenticated;
