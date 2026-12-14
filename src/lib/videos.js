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

    // 2) Récupérer les profils des auteurs distincts (requête simple, pas de join)
    const auteurIds = [...new Set(videos.map((v) => v.auteur_id))];
    const { data: profils } = await supabase
      .from('profiles')
      .select('id, prenom, nom, photo_path, media')
      .in('id', auteurIds);

    const profilsMap = new Map();
    (profils ?? []).forEach((p) => profilsMap.set(p.id, p));

    // 3) Merger vidéos + infos auteur
    return videos.map((v) => {
      const p = profilsMap.get(v.auteur_id);
      return {
        ...v,
        auteurNom: p ? nomComplet(p) : 'Journaliste',
        auteurMedia: p?.media || '',
        auteurLien: p ? lienJournaliste(p) : null,
        photoUrl: p ? urlPhoto(p.photo_path) : '',
        initiales: p ? initiales(p) : '?',
      };
    });
  } catch {
    return [];
  }
}
