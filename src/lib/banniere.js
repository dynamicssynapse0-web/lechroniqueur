import { creerClientPublic } from './supabase/public';

// Adresse publique d'une image de bannière (stockage « bannieres »).
export function urlBanniere(chemin) {
  return chemin
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/bannieres/${chemin}`
    : '';
}

// Lit la bannière active de la page d'accueil (accessible à tous).
export async function lireBanniereAccueil() {
  const supabase = creerClientPublic();
  const { data } = await supabase
    .from('banniere_accueil')
    .select('titre, texte, image_path, image_alt, couleur_fond, couleur_titre, couleur_texte')
    .eq('active', true)
    .order('created_at', { ascending: false })
    .maybeSingle();
  return data ?? null;
}
