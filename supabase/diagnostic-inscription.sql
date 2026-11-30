-- Diagnostic de l'erreur « La création du profil a échoué côté base de données ».
-- À exécuter dans Supabase → SQL Editor → New query → Run.
-- Lecture seule + simulation annulée : aucune donnée n'est créée.

-- 1. Triggers actifs sur auth.users.
-- Le bon trigger s'appelle on_auth_user_created et appelle handle_new_user().
select tgname, pg_get_triggerdef(oid)
from pg_trigger
where tgrelid = 'auth.users'::regclass
  and not tgisinternal;

-- 2. Colonnes obligatoires de profiles sans valeur par défaut.
-- Ce sont celles qui peuvent faire échouer l'insert du trigger.
select column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
  and table_name = 'profiles'
  and is_nullable = 'NO'
order by ordinal_position;

-- 3. Simulation du trigger avec des valeurs d'exemple, annulée par ROLLBACK.
-- Le message « ECHEC INSERT : ... » donne la vraie cause Postgres.
begin;
do $$
declare
  valeurs jsonb;
  col record;
begin
  valeurs := jsonb_build_object(
    'id', gen_random_uuid(),
    'email', 'diagnostic@example.com',
    'prenom', 'Test',
    'nom', 'Diagnostic',
    'media', 'Diagnostic',
    'numero_carte', 'DIAG-001',
    'telephone', '+237676978878',
    'carte_path', 'depot/diagnostic.jpg',
    'photo_path', 'depot/diagnostic.jpg',
    'statut', 'email_a_confirmer',
    'role', 'journaliste',
    'nouvelle_soumission', false,
    'demande_le', now(),
    'created_at', now(),
    'updated_at', now(),
    'ville', '',
    'pays', ''
  );

  for col in
    select c.column_name, c.data_type
    from information_schema.columns c
    where c.table_schema = 'public'
      and c.table_name = 'profiles'
      and c.is_nullable = 'NO'
      and c.column_default is null
      and c.is_generated = 'NEVER'
      and (
        not (valeurs ? c.column_name::text)
        or valeurs -> c.column_name::text = 'null'::jsonb
      )
  loop
    valeurs := valeurs || jsonb_build_object(
      col.column_name::text,
      case
        when col.data_type = 'uuid' then gen_random_uuid()::text
        when col.data_type in ('timestamp without time zone', 'timestamp with time zone', 'date') then now()::text
        when col.data_type = 'boolean' then 'false'
        when col.data_type in ('smallint', 'integer', 'bigint', 'numeric', 'real', 'double precision') then '0'
        else ''
      end
    );
  end loop;

  insert into public.profiles
  select (jsonb_populate_record(null::public.profiles, valeurs)).*;

  raise notice 'INSERT OK : le trigger peut créer le profil';
exception when others then
  raise notice 'ECHEC INSERT : %', sqlerrm;
end $$;
rollback;
