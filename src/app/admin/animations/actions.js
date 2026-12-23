'use server';

import { creerClientServeur } from '../../lib/supabase/serveur';
import { creerClientAdmin } from '../../lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export async function creerTemplate(formData) {
  const supabase = await creerClientServeur();
  const { data: session } = await supabase.auth.getClaims();
  const utilisateurId = session?.claims?.sub;

  if (!utilisateurId) {
    return { error: 'Non connecté' };
  }

  const { data: moi } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', utilisateurId)
    .maybeSingle();

  if (moi?.role !== 'admin') {
    return { error: 'Accès réservé à l\'administrateur' };
  }

  const titre = formData.get('titre');
  const texte = formData.get('texte');
  const image = formData.get('image');

  if (!titre || !texte || !image) {
    return { error: 'Tous les champs sont requis' };
  }

  if (!(image instanceof File)) {
    return { error: 'L\'image est invalide' };
  }

  // Upload image vers Supabase Storage
  const extension = image.type.split('/').pop();
  const chemin = `templates/${crypto.randomUUID()}.${extension}`;

  const { error: erreurUpload } = await supabase.storage
    .from('templates_images')
    .upload(chemin, image, {
      contentType: image.type,
      upsert: false,
      cacheControl: '31536000',
    });

  if (erreurUpload) {
    return { error: 'Erreur lors de l\'upload de l\'image' };
  }

  // Insérer en base
  const { error: erreurDb } = await supabase
    .from('template_chroniqueur')
    .insert([
      {
        titre: titre.trim(),
        texte: texte.trim(),
        image_path: chemin,
        publie: true,
      },
    ]);

  if (erreurDb) {
    // Supprimer l'image uploadée si la DB échoue
    await supabase.storage.from('templates_images').remove([chemin]);
    return { error: 'Erreur lors de l\'enregistrement' };
  }

  revalidatePath('/admin/animations');
  revalidatePath('/template-animation');

  return { success: true };
}

export async function supprimerTemplate(id) {
  const supabase = await creerClientServeur();
  const { data: session } = await supabase.auth.getClaims();
  const utilisateurId = session?.claims?.sub;

  if (!utilisateurId) {
    return { error: 'Non connecté' };
  }

  const { data: moi } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', utilisateurId)
    .maybeSingle();

  if (moi?.role !== 'admin') {
    return { error: 'Accès réservé à l\'administrateur' };
  }

  // Récupérer le chemin de l'image avant suppression
  const { data: template } = await supabase
    .from('template_chroniqueur')
    .select('image_path')
    .eq('id', id)
    .maybeSingle();

  if (template?.image_path) {
    await supabase.storage.from('templates_images').remove([template.image_path]);
  }

  const { error } = await supabase
    .from('template_chroniqueur')
    .delete()
    .eq('id', id);

  if (error) {
    return { error: 'Erreur lors de la suppression' };
  }

  revalidatePath('/admin/animations');
  revalidatePath('/template-animation');

  return { success: true };
}

export async function listerTemplatesPublies() {
  const supabase = await creerClientAdmin();
  if (!supabase) return [];

  const { data } = await supabase
    .from('template_chroniqueur')
    .select('id, titre, texte, image_path, created_at')
    .eq('publie', true)
    .order('created_at', { ascending: false });

  return data ?? [];
}
