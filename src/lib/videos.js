import { creerClientPublic } from './supabase/public';
import { nomComplet, initiales, lienJournaliste } from './journalistes';
import { urlPhoto } from './photos';

const COLONNES_VIDEO =
  'id, auteur_id, titre, categorie, commentaire, video_url, provider, statut, publie_le, created_at, updated_at, profiles(prenom, nom, photo_path, media)';

export async function lireVideosPubliees({ limite = 12 } = {}) {
  try {
    const supabase = creerClientPublic();

    // Tentative avec join profiles (infos auteur)
    let { data, error } = await supabase
      .from('videos')
      .select(COLONNES_VIDEO)
      .eq('statut', 'publie')
      .order('publie_le', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .limit(limite);

    if (error) {
      // Fallback : requête sans join profiles si le join est bloqué
      const { data: dataFallback, error: errorFallback } = await supabase
        .from('videos')
        .select('id, auteur_id, titre, categorie, commentaire, video_url, provider, statut, publie_le, created_at, updated_at')
        .eq('statut', 'publie')
        .order('publie_le', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false })
        .limit(limite);

      if (errorFallback) return [];
      data = dataFallback ?? [];
    }

    return data?.map((v) => {
      const p = v.profiles?.[0] || null;
      return {
        ...v,
        auteurNom: p ? nomComplet(p) : 'Journaliste',
        auteurMedia: p?.media || '',
        auteurLien: p ? lienJournaliste(p) : null,
        photoUrl: p ? urlPhoto(p.photo_path) : '',
        initiales: p ? initiales(p) : '?',
      };
    }) ?? [];
  } catch {
    return [];
  }
}
