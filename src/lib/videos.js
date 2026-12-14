import { creerClientPublic } from './supabase/public';
import { nomComplet, initiales, lienJournaliste } from './journalistes';
import { urlPhoto } from './photos';

const COLONNES_VIDEO =
  'id, auteur_id, titre, categorie, commentaire, video_url, provider, statut, publie_le, created_at, updated_at';

export async function lireVideosPubliees({ limite = 12 } = {}) {
  try {
    const supabase = creerClientPublic();

    // 1) Récupérer les vidéos publiées
    const { data: videos, error } = await supabase
      .from('videos')
      .select(COLONNES_VIDEO)
      .eq('statut', 'publie')
      .order('publie_le', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .limit(limite);

    if (error) return [];
    if (!videos || videos.length === 0) return [];

    // 2) Récupérer les auteurs depuis la table `journalistes` (comme pour les articles)
    const auteurIds = [...new Set(videos.map((v) => v.auteur_id))];
    const { data: journalistes } = await supabase
      .from('journalistes')
      .select('id, prenom, nom, photo_path, media')
      .in('id', auteurIds);

    const parId = Object.fromEntries((journalistes ?? []).map((j) => [j.id, j]));

    // 3) Merger vidéos + infos auteur
    return videos.map((v) => {
      const j = parId[v.auteur_id];
      return {
        ...v,
        auteurNom: j ? nomComplet(j) : 'Journaliste',
        auteurMedia: j?.media || '',
        auteurLien: j ? lienJournaliste(j) : null,
        photoUrl: j ? urlPhoto(j.photo_path) : '',
        initiales: j ? initiales(j) : '?',
      };
    });
  } catch {
    return [];
  }
}
