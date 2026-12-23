-- Table des templates d'animation du chroniqueur (espace admin)
create table if not exists public.template_chroniqueur (
  id uuid default gen_random_uuid() primary key,
  titre text not null,
  texte text not null,
  image_path text not null,
  image_url text,
  publie boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Activer RLS
alter table public.template_chroniqueur enable row level security;

-- Politique : lecture publique des templates publiés
create policy "Les templates publiés sont lisibles par tous"
  on public.template_chroniqueur
  for select
  using (publie = true);

-- Politique : seuls les admins peuvent tout gérer
create policy "Les admins gèrent les templates"
  on public.template_chroniqueur
  for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Bucket de stockage pour les images templates
insert into storage.buckets (id, name, public)
values ('templates_images', 'templates_images', true)
on conflict (id) do nothing;

-- Politique de stockage : lecture publique
create policy "Lecture publique des images templates"
  on storage.objects
  for select
  using (bucket_id = 'templates_images');

-- Politique de stockage : upload admin uniquement
create policy "Upload images templates (admin)"
  on storage.objects
  for insert
  with check (
    bucket_id = 'templates_images'
    and auth.uid() is not null
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Politique de stockage : suppression admin uniquement
create policy "Suppression images templates (admin)"
  on storage.objects
  for delete
  using (
    bucket_id = 'templates_images'
    and auth.uid() is not null
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );
