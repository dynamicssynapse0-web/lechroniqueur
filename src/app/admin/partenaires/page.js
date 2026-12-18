import { redirect } from 'next/navigation';
import { creerClientServeur } from '../../../lib/supabase/serveur';
import PartenairesClient from './PartenairesClient';

export const metadata = {
  title: 'Gestion des sponsors',
  robots: { index: false, follow: false },
};

export default async function AdminPartenaires() {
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

  const { data: sponsors } = await supabase
    .from('sponsors')
    .select('id, nom, logo_url, site_web, description, statut, date_debut, date_fin, created_at')
    .order('nom', { ascending: true });

  return <PartenairesClient sponsorsInitiaux={sponsors ?? []} />;
}
