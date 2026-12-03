import Link from 'next/link';
import { notFound } from 'next/navigation';
import FormulaireVideo from '../../../../../components/FormulaireVideo';
import { exigerAuteurActif } from '../../../../../lib/auteur';

export const metadata = {
  title: 'Modifier une vidéo',
  robots: { index: false, follow: false },
};

export default async function ModifierVideo({ params }) {
  const { id } = await params;
  const { supabase, utilisateurId } = await exigerAuteurActif();

  const { data: video, error } = await supabase
    .from('videos')
    .select('id, auteur_id, titre, categorie, commentaire, video_url, provider, statut, publie_le, created_at, updated_at')
    .eq('id', id)
    .eq('auteur_id', utilisateurId)
    .maybeSingle();

  if (error || !video) notFound();

  return (
    <section>
      <nav className="onglets-espace" aria-label="Mon espace">
        <Link href="/espace">Mes articles</Link>
        <Link href="/espace/videos">Vidéos à la demande</Link>
        <Link href="/espace/profil">Mon profil</Link>
      </nav>

      <h1>Modifier la vidéo</h1>
      <FormulaireVideo utilisateurId={utilisateurId} videoInitial={video} />
    </section>
  );
}
