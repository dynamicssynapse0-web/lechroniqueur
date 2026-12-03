import Link from 'next/link';
import FormulaireVideo from '../../../../components/FormulaireVideo';
import { exigerAuteurActif } from '../../../../lib/auteur';

export const metadata = {
  title: 'Publier une vidéo',
  robots: { index: false, follow: false },
};

export default async function NouvelleVideo() {
  const { utilisateurId } = await exigerAuteurActif();

  return (
    <section>
      <nav className="onglets-espace" aria-label="Mon espace">
        <Link href="/espace">Mes articles</Link>
        <Link href="/espace/videos">Vidéos à la demande</Link>
        <Link href="/espace/profil">Mon profil</Link>
      </nav>

      <h1>Publier une vidéo à la demande</h1>
      <p className="intro-page">
        Titre + catégorie + commentaire + lien externe. La vidéo reste hébergée sur YouTube, Facebook, Vimeo, etc.
      </p>
      <FormulaireVideo utilisateurId={utilisateurId} />
    </section>
  );
}
