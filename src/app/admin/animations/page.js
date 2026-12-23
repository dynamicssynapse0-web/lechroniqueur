import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminAnimations from '../../../components/AdminAnimations';
import { creerClientServeur } from '../../../lib/supabase/serveur';

export const metadata = {
  title: 'Template Animation',
  robots: { index: false, follow: false },
};

export default async function AdminAnimationsPage() {
  const supabase = await creerClientServeur();
  const { data: session } = await supabase.auth.getClaims();
  const utilisateurId = session?.claims?.sub;

  if (!utilisateurId) redirect('/connexion');

  const { data: moi } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', utilisateurId)
    .maybeSingle();

  if (moi?.role !== 'admin') redirect('/suivi');

  return (
    <section>
      <header className="admin-entete">
        <h1>Template Animation</h1>
        <p className="intro-page">
          Publiez des éléments d'animation (image + texte) qui s'affichent en
          stream sur la page publique. Réservé à l'administrateur.
        </p>
        <Link href="/admin" className="btn-secondaire btn-lien">
          ← Retour administration
        </Link>
      </header>
      <AdminAnimations />
    </section>
  );
}
