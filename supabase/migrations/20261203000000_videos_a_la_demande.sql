-- Vidéos à la demande : liens externes YouTube / Facebook / Vimeo / autre.
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  auteur_id uuid not null references public.profiles(id) on delete cascade,
  titre text not null check (char_length(titre) between 3 and 160),
  categorie text not null,
  commentaire text not null default '',
  video_url text not null check (video_url ~* '^https://'),
  provider text not null default 'autre' check (provider in ('youtube', 'facebook', 'vimeo', 'autre')),
  statut text not null default 'brouillon' check (statut in ('brouillon', 'publie')),
  publie_le timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists videos_publiees_idx on public.videos (statut, publie_le desc);
create index if not exists videos_auteur_idx on public.videos (auteur_id, updated_at desc);

alter table public.videos enable row level security;

create policy "videos_publiees_visibles"
  on public.videos for select to anon, authenticated
  using (statut = 'publie');

create policy "journaliste_lit_ses_videos"
  on public.videos for select to authenticated
  using (auth.uid() = auteur_id);

create policy "admin_lit_toutes_videos"
  on public.videos for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "journaliste_actif_cree_sa_video"
  on public.videos for insert to authenticated
  with check (
    auth.uid() = auteur_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and (p.role = 'admin' or p.statut = 'actif')
    )
  );

create policy "journaliste_modifie_sa_video"
  on public.videos for update to authenticated
  using (auth.uid() = auteur_id)
  with check (
    auth.uid() = auteur_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and (p.role = 'admin' or p.statut = 'actif')
    )
  );

create policy "admin_modifie_video"
  on public.videos for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "journaliste_supprime_sa_video"
  on public.videos for delete to authenticated
  using (auth.uid() = auteur_id);

create policy "admin_supprime_video"
  on public.videos for delete to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create or replace function public.videos_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists videos_set_updated_at on public.videos;
create trigger videos_set_updated_at
before update on public.videos
for each row execute function public.videos_set_updated_at();
