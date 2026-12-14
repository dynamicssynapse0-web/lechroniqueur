import { creerClientPublic } from './supabase/public';

const COLONNES_VIDEO =
  'id_chroniqueur as id, auteur_id_chroniqueur as auteur_id, titre_chroniqueur as titre, categorie_chroniqueur as categorie, commentaire_chroniqueur as commentaire, video_url_chroniqueur as video_url, provider_chroniqueur as provider, statut_chroniqueur as statut, publie_le_chroniqueur as publie_le, created_at_chroniqueur as created_at, updated_at_chroniqueur as updated_at';

export async function lireVideosPubliees({ limite = 12 } = {}) {
  try {
    const supabase = creerClientPublic();
    const { data, error } = await supabase
      .from('videos_chroniqueur')
      .select(COLONNES_VIDEO)
      .eq('statut_chroniqueur', 'publie')
      .order('publie_le_chroniqueur', { ascending: false, nullsFirst: false })
      .order('created_at_chroniqueur', { ascending: false })
      .limit(limite);

    if (error) {
      console.error('[VIDEOS] Erreur Supabase:', error);
      return [];
    }
    console.log('[VIDEOS] Données reçues:', data);
    return data ?? [];
  } catch (err) {
    console.error('[VIDEOS] Exception:', err);
    return [];
  }
}
