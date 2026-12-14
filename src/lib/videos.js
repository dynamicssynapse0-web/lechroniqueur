// SIMULATION TEMPORAIRE — retourne ta vidéo en dur pour tester l'affichage
export async function lireVideosPubliees({ limite = 12 } = {}) {
  return [
    {
      id: '054a53cb-54d6-4764-bae0-9ceed9ec77b9',
      auteur_id: 'de65fd47-3bcc-4fa2-b338-ad8e03683aae',
      titre: 'Titre de la vidéo',
      categorie: 'Société',
      commentaire: 'Quelques phrases expliquant la vidéo. Source : ... Droits de diffusion : ...',
      video_url: 'https://www.youtube.com/watch?v=exemple',
      provider: 'youtube',
      statut: 'publie',
      publie_le: '2026-12-13 23:41:07.832189+00',
      created_at: '2026-12-13 23:41:07.832189+00',
      updated_at: '2026-12-13 23:41:07.832189+00'
    }
  ];
}
