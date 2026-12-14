import { creerClientPublic } from './supabase/public';

const COLONNES_VIDEO =
  'id, auteur_id, titre, categorie, commentaire, video_url, provider, statut, publie_le, created_at, updated_at, profiles(nom, photo_path, media, lien)';

export async function lireVideosPubliees({ limite = 12 } = {}) {
  try {
    const supabase = creerClientPublic();
    const { data, error } = await supabase
      .from('videos')
      .select(COLONNES_VIDEO)
      .eq('statut', 'publie')
      .order('publie_le', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .limit(limite);

    if (error) return [];
    return data?.map((v) => ({
      ...v,
      auteurNom: v.profiles?.nom || '',
      auteurMedia: v.profiles?.media || '',
      auteurLien: v.profiles?.lien || '',
      photoUrl: v.profiles?.photo_path || '',
      initiales: v.profiles?.nom
        ? v.profiles.nom.split(' ').map((n) => n[0]).join('').toUpperCase()
        : '?',
    })) ?? [];
  } catch {
    return [];
  }
}
