'use server';

import { revalidatePath } from 'next/cache';
import { creerClientServeur } from '../../../lib/supabase/serveur';

async function verifierAdmin() {
  const supabase = await creerClientServeur();
  const { data: session } = await supabase.auth.getClaims();
  const utilisateurId = session?.claims?.sub;
  if (!utilisateurId) {
    return { supabase: null, erreur: 'Votre session a expiré. Reconnectez-vous.' };
  }

  const { data: profil } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', utilisateurId)
    .maybeSingle();

  if (profil?.role !== 'admin') {
    return { supabase, erreur: 'Accès réservé à l’administrateur.' };
  }

  return { supabase, erreur: null };
}

export async function listerDemandesPartenariat() {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const { data, error } = await supabase
    .from('demandes_partenariat')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return { erreur: 'Impossible de charger les demandes.' };
  return { demandes: data ?? [] };
}

export async function traiterDemande(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const id = String(formData.get('id') || '').trim();
  const statut = String(formData.get('statut') || '').trim();

  if (!id || !statut) return { erreur: 'Données invalides.' };

  const { error } = await supabase
    .from('demandes_partenariat')
    .update({ statut })
    .eq('id', id);

  if (error) return { erreur: 'Impossible de mettre à jour la demande.' };

  revalidatePath('/admin/demandes-partenariat');
  return { ok: true };
}

export async function supprimerDemande(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const id = String(formData.get('id') || '').trim();
  if (!id) return { erreur: 'Demande introuvable.' };

  const { error } = await supabase
    .from('demandes_partenariat')
    .delete()
    .eq('id', id);

  if (error) return { erreur: 'Impossible de supprimer la demande.' };

  revalidatePath('/admin/demandes-partenariat');
  return { ok: true };
}
