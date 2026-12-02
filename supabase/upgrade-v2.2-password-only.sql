-- NDR CENTRAL 2.2.0
-- Troca o requisito AAL2/MFA por autenticação de usuário + perfil admin.
-- Execute uma única vez no SQL Editor do MESMO projeto Supabase usado pelo painel.
-- Não remove fatores TOTP cadastrados na conta; apenas deixa de exigir AAL2 para o NDR CENTRAL.

create or replace function public.is_ndr_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_ndr_admin() from public;
grant execute on function public.is_ndr_admin() to authenticated;

-- Remover todas as políticas antigas que exigiam MFA/AAL2.
drop policy if exists "Admins insert systems" on public.systems;
drop policy if exists "Admins update systems" on public.systems;
drop policy if exists "Admins delete systems" on public.systems;
drop policy if exists "Admins with MFA insert systems" on public.systems;
drop policy if exists "Admins with MFA update systems" on public.systems;
drop policy if exists "Admins with MFA delete systems" on public.systems;
drop policy if exists "Admins with MFA read systems" on public.systems;
drop policy if exists "Public can read systems" on public.systems;

create policy "NDR admins read systems" on public.systems
for select to authenticated using (public.is_ndr_admin());

create policy "NDR admins insert systems" on public.systems
for insert to authenticated with check (public.is_ndr_admin());

create policy "NDR admins update systems" on public.systems
for update to authenticated using (public.is_ndr_admin()) with check (public.is_ndr_admin());

create policy "NDR admins delete systems" on public.systems
for delete to authenticated using (public.is_ndr_admin());

revoke select on public.systems from anon;
grant select, insert, update, delete on public.systems to authenticated;
