import { redirect } from 'next/navigation';
import { creerClientServeur } from '../../../lib/supabase/serveur';
import DemandesClient from './DemandesClient';

export const metadata = {
  title: 'Demandes de partenariat',
  robots: { index: false, follow: false },
};

export default async function AdminDemandesPartenariat() {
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

  const { data: demandes } = await supabase
    .from('demandes_partenariat')
    .select('*')
    .order('created_at', { ascending: false });

  return <DemandesClient demandesInitiaux={demandes ?? []} />;
}
