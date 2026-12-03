import Link from 'next/link';
import SupprimerVideo from '../../../components/SupprimerVideo';
import { exigerAuteurActif } from '../../../lib/auteur';
import '../../../components/video.css';

export const metadata = {
  title: 'Vidéos à la demande',
  robots: { index: false, follow: false },
};

export default async function MesVideos() {
  const { supabase, utilisateurId, auteur } = await exigerAuteurActif();

  const { data: videos, error } = await supabase
    .from('videos')
    .select('id, titre, categorie, commentaire, video_url, provider, statut, publie_le, updated_at')
    .eq('auteur_id', utilisateurId)
    .order('updated_at', { ascending: false });

  return (
    <section>
      <nav className="onglets-espace" aria-label="Mon espace">
        <Link href="/espace">Mes articles</Link>
        <Link href="/espace/videos" aria-current="page">Vidéos à la demande</Link>
        <Link href="/espace/profil">Mon profil</Link>
      </nav>

      <h1>Vidéos à la demande</h1>
      <p className="intro-page">
        Bonjour {auteur.nom}. Publie un lien vidéo YouTube, Facebook, Vimeo ou autre, sans uploader le fichier.
      </p>

      <p>
        <Link href="/espace" className="btn-secondaire btn-lien-pdf">Mes articles</Link>{' '}
        <Link href="/espace/videos/nouvelle" className="btn-principal btn-lien">Publier une vidéo</Link>
      </p>

      {error && (
        <p className="erreur" role="alert">
          Impossible de charger les vidéos. Vérifie que la table <code>videos</code> existe et actualise.
        </p>
      )}

      {!error && (!videos || videos.length === 0) && (
        <p className="vide">Aucune vidéo pour le moment. Crée un premier brouillon ou publie directement.</p>
      )}

      {!error && videos && videos.length > 0 && (
        <ul className="liste-videos">
          {videos.map((v) => (
            <li key={v.id}>
              <div>
                <h2>{v.titre}</h2>
                <p>
                  <span className={`badge ${v.statut === 'publie' ? 'badge-bleu' : 'badge-rouge'}`}>
                    {v.statut === 'publie' ? 'Publiée' : 'Brouillon'}
                  </span>{' '}
                  {v.categorie} · {v.provider}
                </p>
              </div>
              <div className="actions-ligne">
                <Link href={`/espace/videos/modifier/${v.id}`} className="btn-secondaire btn-lien-pdf">Modifier</Link>
                <SupprimerVideo id={v.id} titre={v.titre} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
