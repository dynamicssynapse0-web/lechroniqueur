import { redirect } from 'next/navigation';
import { creerClientServeur } from '../../../lib/supabase/serveur';
import AdminBanniereClient from './AdminBanniereClient';

export const metadata = {
  title: 'Bannière d’accueil',
  robots: { index: false, follow: false },
};

export default async function AdminBanniere() {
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

  const { data: banniere } = await supabase
    .from('banniere_accueil')
    .select('titre, texte, image_path, image_alt')
    .eq('active', true)
    .maybeSingle();

  return <AdminBanniereClient banniereInitiale={banniere ?? null} />;
}
