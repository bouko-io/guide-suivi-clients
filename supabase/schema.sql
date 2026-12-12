-- La base de l'application. À coller UNE fois, en entier, dans Supabase › SQL Editor › Run, dans un projet neuf.
-- En haut : qui a le droit d'entrer (déjà écrit et testé, ne pas changer). En bas : vos tables.

-- ===== 1. Qui a le droit d'entrer =====
-- Le premier compte ouvre l'application. Les suivants n'entrent que si leur e-mail est dans « autorises ».
create table public.autorises (email text primary key check (email = lower(email) and position('@' in email) > 1));
create table public.membres (user_id uuid primary key references auth.users (id) on delete cascade, email text not null, cree_le timestamptz not null default now());

create function public.a_une_equipe() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.membres where user_id = (select auth.uid()));
$$;
create function public.rejoindre() returns json language plpgsql security definer set search_path = '' as $$
declare moi uuid := (select auth.uid()); mon_email text := lower((select auth.jwt()) ->> 'email');
begin
  if moi is null then raise exception 'Connectez-vous d''abord.'; end if;
  if not exists (select 1 from public.membres where user_id = moi) then
    perform pg_advisory_xact_lock(4208);
    if exists (select 1 from public.membres) and not exists (select 1 from public.autorises where email = mon_email) then
      raise exception 'Ce compte n''est pas autorisé. Demandez à la personne qui gère l''application.';
    end if;
    insert into public.membres (user_id, email) values (moi, mon_email);
  end if;
  return json_build_object('role', 'equipe', 'email', mon_email);
end;
$$;
alter table public.autorises enable row level security;
alter table public.membres enable row level security;
create policy "equipe : voir les autorises" on public.autorises for select to authenticated using ((select public.a_une_equipe()));
create policy "equipe : voir les membres" on public.membres for select to authenticated using ((select public.a_une_equipe()));
revoke all on public.autorises, public.membres from anon, authenticated;
grant select on public.autorises, public.membres to authenticated;
revoke execute on function public.a_une_equipe(), public.rejoindre() from public, anon;
grant execute on function public.a_une_equipe(), public.rejoindre() to authenticated;

-- ===== 2. Vos tables (étape 4) =====
-- Le modèle, à recopier pour CHAQUE table, en remplaçant « exemples » et les colonnes :
--
-- create table public.exemples (
--   id uuid primary key default gen_random_uuid(),
--   nom text not null check (length(nom) between 1 and 120),
--   statut text not null default 'nouveau' check (statut in ('nouveau', 'fait')),
--   cree_le timestamptz not null default now()
-- );
-- alter table public.exemples enable row level security;
-- create policy "equipe : exemples" on public.exemples for all to authenticated
--   using ((select public.a_une_equipe())) with check ((select public.a_une_equipe()));
-- revoke all on public.exemples from anon;
-- grant select, insert, update, delete on public.exemples to authenticated;
