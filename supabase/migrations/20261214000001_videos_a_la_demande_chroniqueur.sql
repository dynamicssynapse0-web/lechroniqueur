-- Publier une vidéo à la demande
-- Titre + catégorie + commentaire + lien externe (YouTube, Facebook, Vimeo ou autre).
-- Tous les champs sont suffixés par _chroniqueur.
-- Ce fichier est idempotent : il peut être relancé sans erreur.

create table if not exists public.videos_chroniqueur (
  id_chroniqueur uuid primary key default gen_random_uuid(),
  auteur_id_chroniqueur uuid not null references public.profiles(id) on delete cascade,
  titre_chroniqueur text not null check (char_length(titre_chroniqueur) between 3 and 160),
  categorie_chroniqueur text not null,
  commentaire_chroniqueur text not null default '',
  video_url_chroniqueur text not null check (video_url_chroniqueur ~* '^https://'),
  provider_chroniqueur text not null default 'autre' check (provider_chroniqueur in ('youtube', 'facebook', 'vimeo', 'autre')),
  statut_chroniqueur text not null default 'brouillon' check (statut_chroniqueur in ('brouillon', 'publie')),
  publie_le_chroniqueur timestamptz,
  created_at_chroniqueur timestamptz not null default now(),
  updated_at_chroniqueur timestamptz not null default now()
);

create index if not exists videos_chroniqueur_publiees_idx on public.videos_chroniqueur (statut_chroniqueur, publie_le_chroniqueur desc);
create index if not exists videos_chroniqueur_auteur_idx on public.videos_chroniqueur (auteur_id_chroniqueur, updated_at_chroniqueur desc);

alter table public.videos_chroniqueur enable row level security;

drop policy if exists "videos_chroniqueur_publiees_visibles" on public.videos_chroniqueur;
create policy "videos_chroniqueur_publiees_visibles"
  on public.videos_chroniqueur for select to anon, authenticated
  using (statut_chroniqueur = 'publie');

drop policy if exists "journaliste_lit_ses_videos_chroniqueur" on public.videos_chroniqueur;
create policy "journaliste_lit_ses_videos_chroniqueur"
  on public.videos_chroniqueur for select to authenticated
  using (auth.uid() = auteur_id_chroniqueur);

drop policy if exists "admin_lit_toutes_videos_chroniqueur" on public.videos_chroniqueur;
create policy "admin_lit_toutes_videos_chroniqueur"
  on public.videos_chroniqueur for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "journaliste_actif_cree_sa_video_chroniqueur" on public.videos_chroniqueur;
create policy "journaliste_actif_cree_sa_video_chroniqueur"
  on public.videos_chroniqueur for insert to authenticated
  with check (
    auth.uid() = auteur_id_chroniqueur
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and (p.role = 'admin' or p.statut = 'actif')
    )
  );

drop policy if exists "journaliste_modifie_sa_video_chroniqueur" on public.videos_chroniqueur;
create policy "journaliste_modifie_sa_video_chroniqueur"
  on public.videos_chroniqueur for update to authenticated
  using (auth.uid() = auteur_id_chroniqueur)
  with check (
    auth.uid() = auteur_id_chroniqueur
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and (p.role = 'admin' or p.statut = 'actif')
    )
  );

drop policy if exists "admin_modifie_video_chroniqueur" on public.videos_chroniqueur;
create policy "admin_modifie_video_chroniqueur"
  on public.videos_chroniqueur for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "journaliste_supprime_sa_video_chroniqueur" on public.videos_chroniqueur;
create policy "journaliste_supprime_sa_video_chroniqueur"
  on public.videos_chroniqueur for delete to authenticated
  using (auth.uid() = auteur_id_chroniqueur);

drop policy if exists "admin_supprime_video_chroniqueur" on public.videos_chroniqueur;
create policy "admin_supprime_video_chroniqueur"
  on public.videos_chroniqueur for delete to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create or replace function public.videos_chroniqueur_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at_chroniqueur = now();
  return new;
end;
$$;

drop trigger if exists videos_chroniqueur_set_updated_at on public.videos_chroniqueur;
create trigger videos_chroniqueur_set_updated_at
before update on public.videos_chroniqueur
for each row execute function public.videos_chroniqueur_set_updated_at();

-- ============================================================
-- TEST : publier une vidéo à la demande (champs _chroniqueur)
-- ============================================================

do $$
declare
  v_auteur_id uuid;
  v_video_id uuid;
begin
  -- Récupère un auteur existant (profil actif)
  select id into v_auteur_id
  from public.profiles
  where statut = 'actif'
  order by created_at
  limit 1;

  if v_auteur_id is null then
    raise exception 'Aucun profil actif trouvé dans public.profiles. Créez d’abord un utilisateur.';
  end if;

  -- 1) Créer la vidéo à la demande (brouillon)
  insert into public.videos_chroniqueur (
    auteur_id_chroniqueur,
    titre_chroniqueur,
    categorie_chroniqueur,
    commentaire_chroniqueur,
    video_url_chroniqueur,
    provider_chroniqueur,
    statut_chroniqueur
  ) values (
    v_auteur_id,
    'Titre de la vidéo',
    'Société',
    'Quelques phrases expliquant la vidéo. Source : ... Droits de diffusion : ...',
    'https://www.youtube.com/watch?v=exemple',
    'youtube',
    'brouillon'
  ) returning id_chroniqueur into v_video_id;

  -- 2) Publier la vidéo
  update public.videos_chroniqueur
  set statut_chroniqueur = 'publie',
      publie_le_chroniqueur = now()
  where id_chroniqueur = v_video_id
    and statut_chroniqueur = 'brouillon';

end $$;

-- 3) Vérifier avec détection du fournisseur (requête SQL normale, hors bloc PL/pgSQL)
select
  id_chroniqueur,
  titre_chroniqueur,
  categorie_chroniqueur,
  commentaire_chroniqueur,
  video_url_chroniqueur,
  case
    when video_url_chroniqueur ilike '%youtube.com%' or video_url_chroniqueur ilike '%youtu.be%' then 'youtube'
    when video_url_chroniqueur ilike '%facebook.com%' then 'facebook'
    when video_url_chroniqueur ilike '%vimeo.com%' then 'vimeo'
    else 'autre'
  end as fournisseur_detecte,
  statut_chroniqueur,
  publie_le_chroniqueur
from public.videos_chroniqueur
order by created_at_chroniqueur desc
limit 1;
