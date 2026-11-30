// Adresse publique d'une image de couverture (stockage « couvertures »).
// Module sans dépendance Supabase : utilisable aussi bien côté serveur que côté client.

export function urlImage(chemin) {
  return chemin
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/couvertures/${chemin}`
    : '';
}

// URL proxy d'image avec cache longue durée (contourne les limitations Supabase/Next.js)
// Utilisez urlImageProxy(chemin) à la place pour bénéficier du caching browser
export function urlImageProxy(chemin) {
  return `/api/image?chemin=${encodeURIComponent(chemin)}`;
}
