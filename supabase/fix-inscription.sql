-- =============================================================================
-- CORRECTION DÉFINITIVE DE L'INSCRIPTION
-- À exécuter dans Supabase → SQL Editor → New query → Run.
--
-- Ce script :
--   1. remplace les déclencheurs personnalisés de auth.users ;
--   2. crée le profil avec un INSERT explicite (fiable, sans jsonb_populate_record) ;
--   3. fait passer le statut à en_attente quand l'email est confirmé ;
--   4. affiche les déclencheurs en place pour vérification.
-- =============================================================================

do $$
declare
  t record;
begin
  for t in
    select tgname
    from pg_trigger
    where tgrelid = 'auth.users'::regclass and not tgisinternal
  loop
    execute format('drop trigger %I on auth.users', t.tgname);
  end loop;
end $$;

-- 1. Création du profil lors de l'inscription.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (
    id, email, prenom, nom, media, numero_carte, telephone,
    carte_path, photo_path, statut, role, nouvelle_soumission,
    demande_le, created_at, ville, pays
  )
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'prenom', ''), ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'nom', ''), ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'media', ''), ''),
    nullif(new.raw_user_meta_data ->> 'numero_carte', ''),
    nullif(new.raw_user_meta_data ->> 'telephone', ''),
    new.raw_user_meta_data ->> 'carte_path',
    new.raw_user_meta_data ->> 'photo_path',
    'email_a_confirmer',
    'journaliste',
    false,
    now(),
    now(),
    '',
    ''
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Passage en « en_attente » après confirmation de l'adresse email.
create or replace function public.handle_email_confirme()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.email_confirmed_at is not null
     and old.email_confirmed_at is null then
    update public.profiles
       set statut = 'en_attente'
     where id = new.id
       and statut = 'email_a_confirmer';
  end if;
  return new;
end;
$$;

create trigger on_auth_user_confirmed
  after update on auth.users
  for each row execute function public.handle_email_confirme();

-- 3. Vérification : deux lignes doivent apparaître.
select tgname, pg_get_triggerdef(oid)
from pg_trigger
where tgrelid = 'auth.users'::regclass
  and not tgisinternal
order by tgname;
