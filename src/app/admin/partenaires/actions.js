'use server';

import { revalidatePath } from 'next/cache';
import { creerClientServeur } from '../../../lib/supabase/serveur';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Vérifie que l'utilisateur connecté est un administrateur.
async function verifierAdmin() {
  const supabase = await creerClientServeur();
  const { data: session } = await supabase.auth.getClaims();
  const utilisateurId = session?.claims?.sub;
  if (!utilisateurId) {
    return { supabase: null, utilisateurId: null, erreur: 'Votre session a expiré. Reconnectez-vous.' };
  }

  const { data: profil } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', utilisateurId)
    .maybeSingle();

  if (profil?.role !== 'admin') {
    return { supabase, utilisateurId, erreur: 'Accès réservé à l’administrateur.' };
  }

  return { supabase, utilisateurId, erreur: null };
}

/* ------------------------------------------------------------------ */
/*  SPONSORS                                                          */
/* ------------------------------------------------------------------ */

export async function listerSponsors() {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const { data, error } = await supabase
    .from('sponsors')
    .select('id, nom, logo_url, site_web, description, statut, date_debut, date_fin, created_at')
    .order('nom', { ascending: true });

  if (error) return { erreur: 'Impossible de charger les sponsors.' };
  return { sponsors: data ?? [] };
}

export async function creerSponsor(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const nom = String(formData.get('nom') || '').trim();
  const siteWeb = String(formData.get('site_web') || '').trim() || null;
  const description = String(formData.get('description') || '').trim() || null;
  const statut = String(formData.get('statut') || 'actif');
  const dateDebut = String(formData.get('date_debut') || null);
  const dateFin = String(formData.get('date_fin') || null);
  const logoUrl = String(formData.get('logo_url') || '').trim() || null;

  if (!nom) return { erreur: 'Le nom du sponsor est obligatoire.' };

  const { error } = await supabase.from('sponsors').insert([
    {
      nom,
      logo_url: logoUrl,
      site_web: siteWeb,
      description,
      statut,
      date_debut: dateDebut || null,
      date_fin: dateFin || null,
      created_at: new Date().toISOString(),
    },
  ]);

  if (error) return { erreur: 'Impossible d’enregistrer le sponsor.' };

  revalidatePath('/admin/partenaires');
  revalidatePath('/nos-partenaires');
  revalidatePath('/devenir-partenaire');
  return { ok: true };
}

export async function modifierSponsor(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const id = String(formData.get('id') || '').trim();
  if (!UUID.test(id)) return { erreur: 'Sponsor introuvable.' };

  const nom = String(formData.get('nom') || '').trim();
  const siteWeb = String(formData.get('site_web') || '').trim() || null;
  const description = String(formData.get('description') || '').trim() || null;
  const statut = String(formData.get('statut') || 'actif');
  const dateDebut = String(formData.get('date_debut') || null);
  const dateFin = String(formData.get('date_fin') || null);
  const logoUrl = String(formData.get('logo_url') || '').trim() || null;

  if (!nom) return { erreur: 'Le nom du sponsor est obligatoire.' };

  const { error } = await supabase
    .from('sponsors')
    .update({
      nom,
      logo_url: logoUrl,
      site_web: siteWeb,
      description,
      statut,
      date_debut: dateDebut || null,
      date_fin: dateFin || null,
    })
    .eq('id', id);

  if (error) return { erreur: 'Impossible de modifier le sponsor.' };

  revalidatePath('/admin/partenaires');
  revalidatePath('/nos-partenaires');
  revalidatePath('/devenir-partenaire');
  return { ok: true };
}

export async function supprimerSponsor(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const id = String(formData.get('id') || '').trim();
  if (!UUID.test(id)) return { erreur: 'Sponsor introuvable.' };

  // On ne supprime pas s'il est lié à des campagnes actives.
  const { data: campagnes } = await supabase
    .from('campagnes')
    .select('id')
    .eq('sponsor_id', id)
    .eq('statut', 'active')
    .maybeSingle();

  if (campagnes) {
    return { erreur: 'Ce sponsor a des campagnes actives. Désactivez-les d’abord.' };
  }

  const { error } = await supabase.from('sponsors').delete().eq('id', id);
  if (error) return { erreur: 'Impossible de supprimer le sponsor.' };

  revalidatePath('/admin/partenaires');
  revalidatePath('/nos-partenaires');
  revalidatePath('/devenir-partenaire');
  return { ok: true };
}

export async function activerDesactiverSponsor(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const id = String(formData.get('id') || '').trim();
  const statut = String(formData.get('statut') || 'actif');
  if (!UUID.test(id)) return { erreur: 'Sponsor introuvable.' };

  const { error } = await supabase
    .from('sponsors')
    .update({ statut })
    .eq('id', id);

  if (error) return { erreur: 'Impossible de modifier le statut.' };

  revalidatePath('/admin/partenaires');
  revalidatePath('/nos-partenaires');
  revalidatePath('/devenir-partenaire');
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/*  CAMPAGNES                                                         */
/* ------------------------------------------------------------------ */

export async function listerCampagnes() {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const { data, error } = await supabase
    .from('campagnes')
    .select('id, sponsor_id, nom, budget, date_debut, date_fin, statut, created_at, sponsors(nom)')
    .order('date_debut', { ascending: false });

  if (error) return { erreur: 'Impossible de charger les campagnes.' };
  return { campagnes: data ?? [] };
}

export async function creerCampagne(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const sponsorId = String(formData.get('sponsor_id') || '').trim();
  const nom = String(formData.get('nom') || '').trim();
  const budget = Number(formData.get('budget') || 0);
  const dateDebut = String(formData.get('date_debut') || null);
  const dateFin = String(formData.get('date_fin') || null);
  const statut = String(formData.get('statut') || 'brouillon');

  if (!UUID.test(sponsorId)) return { erreur: 'Sponsor invalide.' };
  if (!nom) return { erreur: 'Le nom de la campagne est obligatoire.' };

  const { error } = await supabase.from('campagnes').insert([
    {
      sponsor_id: sponsorId,
      nom,
      budget: budget || null,
      date_debut: dateDebut || null,
      date_fin: dateFin || null,
      statut,
      created_at: new Date().toISOString(),
    },
  ]);

  if (error) return { erreur: 'Impossible d’enregistrer la campagne.' };

  revalidatePath('/admin/partenaires');
  return { ok: true };
}

export async function modifierCampagne(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const id = String(formData.get('id') || '').trim();
  if (!UUID.test(id)) return { erreur: 'Campagne introuvable.' };

  const nom = String(formData.get('nom') || '').trim();
  const budget = Number(formData.get('budget') || 0);
  const statut = String(formData.get('statut') || 'brouillon');
  const dateDebut = String(formData.get('date_debut') || null);
  const dateFin = String(formData.get('date_fin') || null);

  const { error } = await supabase
    .from('campagnes')
    .update({ nom, budget: budget || null, statut, date_debut: dateDebut || null, date_fin: dateFin || null })
    .eq('id', id);

  if (error) return { erreur: 'Impossible de modifier la campagne.' };

  revalidatePath('/admin/partenaires');
  return { ok: true };
}

export async function supprimerCampagne(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const id = String(formData.get('id') || '').trim();
  if (!UUID.test(id)) return { erreur: 'Campagne introuvable.' };

  const { error } = await supabase.from('campagnes').delete().eq('id', id);
  if (error) return { erreur: 'Impossible de supprimer la campagne.' };

  revalidatePath('/admin/partenaires');
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/*  BANNIÈRES                                                         */
/* ------------------------------------------------------------------ */

export async function listerBannieres() {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const { data, error } = await supabase
    .from('bannières')
    .select('id, campagne_id, image_url, url_clic, texte_alt, date_debut, date_fin, actif, emplacement, campagnes(sponsor_id, sponsors(nom))')
    .order('created_at', { ascending: false });

  if (error) return { erreur: 'Impossible de charger les bannières.' };
  return { bannieres: data ?? [] };
}

export async function creerBanniere(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const campagneId = String(formData.get('campagne_id') || '').trim();
  const imageUrl = String(formData.get('image_url') || '').trim();
  const urlClic = String(formData.get('url_clic') || '').trim() || null;
  const texteAlt = String(formData.get('texte_alt') || '').trim() || null;
  const dateDebut = String(formData.get('date_debut') || null);
  const dateFin = String(formData.get('date_fin') || null);
  const actif = String(formData.get('actif') || 'true') === 'true';
  const emplacement = String(formData.get('emplacement') || 'homepage');

  if (!campagneId) return { erreur: 'Campagne invalide.' };
  if (!imageUrl) return { erreur: 'L’image de la bannière est obligatoire.' };

  const { error } = await supabase.from('bannières').insert([
    {
      campagne_id: campagneId,
      image_url: imageUrl,
      url_clic: urlClic,
      texte_alt: texteAlt,
      date_debut: dateDebut || null,
      date_fin: dateFin || null,
      actif,
      emplacement,
      created_at: new Date().toISOString(),
    },
  ]);

  if (error) return { erreur: 'Impossible d’enregistrer la bannière.' };

  revalidatePath('/admin/partenaires');
  revalidatePath('/');
  return { ok: true };
}

export async function modifierBanniere(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const id = String(formData.get('id') || '').trim();
  if (!UUID.test(id)) return { erreur: 'Bannière introuvable.' };

  const campagneId = String(formData.get('campagne_id') || '').trim();
  const imageUrl = String(formData.get('image_url') || '').trim();
  const urlClic = String(formData.get('url_clic') || '').trim() || null;
  const texteAlt = String(formData.get('texte_alt') || '').trim() || null;
  const dateDebut = String(formData.get('date_debut') || null);
  const dateFin = String(formData.get('date_fin') || null);
  const actif = String(formData.get('actif') || 'true') === 'true';
  const emplacement = String(formData.get('emplacement') || 'homepage');

  if (!campagneId) return { erreur: 'Campagne invalide.' };
  if (!imageUrl) return { erreur: 'L’image de la bannière est obligatoire.' };

  const { error } = await supabase
    .from('bannières')
    .update({
      campagne_id: campagneId,
      image_url: imageUrl,
      url_clic: urlClic,
      texte_alt: texteAlt,
      date_debut: dateDebut || null,
      date_fin: dateFin || null,
      actif,
      emplacement,
    })
    .eq('id', id);

  if (error) return { erreur: 'Impossible de modifier la bannière.' };

  revalidatePath('/admin/partenaires');
  revalidatePath('/');
  return { ok: true };
}

export async function supprimerBanniere(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const id = String(formData.get('id') || '').trim();
  if (!UUID.test(id)) return { erreur: 'Bannière introuvable.' };

  const { error } = await supabase.from('bannières').delete().eq('id', id);
  if (error) return { erreur: 'Impossible de supprimer la bannière.' };

  revalidatePath('/admin/partenaires');
  revalidatePath('/');
  return { ok: true };
}

export async function activerDesactiverBanniere(formData) {
  const { supabase, erreur } = await verifierAdmin();
  if (erreur) return { erreur };

  const id = String(formData.get('id') || '').trim();
  const actif = String(formData.get('actif') || 'true') === 'true';
  if (!UUID.test(id)) return { erreur: 'Bannière introuvable.' };

  const { error } = await supabase
    .from('bannières')
    .update({ actif })
    .eq('id', id);

  if (error) return { erreur: 'Impossible de modifier la bannière.' };

  revalidatePath('/admin/partenaires');
  revalidatePath('/');
  return { ok: true };
}
