-- NDR CENTRAL V2.0 — endurecimento de políticas para MFA obrigatório.
-- Execute no SQL Editor do projeto Supabase já utilizado pelo NDR CENTRAL.
-- Não apaga tabelas nem registros existentes.

create or replace function public.is_ndr_admin_aal2()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    );
$$;

revoke all on function public.is_ndr_admin_aal2() from public;
grant execute on function public.is_ndr_admin_aal2() to authenticated;

drop policy if exists "Admins insert systems" on public.systems;
drop policy if exists "Admins update systems" on public.systems;
drop policy if exists "Admins delete systems" on public.systems;
drop policy if exists "Admins with MFA insert systems" on public.systems;
drop policy if exists "Admins with MFA update systems" on public.systems;
drop policy if exists "Admins with MFA delete systems" on public.systems;

create policy "Admins with MFA insert systems" on public.systems
for insert to authenticated with check (public.is_ndr_admin_aal2());

create policy "Admins with MFA update systems" on public.systems
for update to authenticated using (public.is_ndr_admin_aal2()) with check (public.is_ndr_admin_aal2());

create policy "Admins with MFA delete systems" on public.systems
for delete to authenticated using (public.is_ndr_admin_aal2());

-- O catálogo é protegido pela autenticação da aplicação (não há leitura pública via UI).
-- As permissões SQL de leitura existentes são mantidas para compatibilidade do catálogo.

-- A lista de sistemas também é privada: somente a conta administrativa com MFA pode lê-la.
drop policy if exists "Public can read systems" on public.systems;
drop policy if exists "Admins with MFA read systems" on public.systems;
create policy "Admins with MFA read systems" on public.systems
for select to authenticated using (public.is_ndr_admin_aal2());
revoke select on public.systems from anon;
grant select on public.systems to authenticated;
