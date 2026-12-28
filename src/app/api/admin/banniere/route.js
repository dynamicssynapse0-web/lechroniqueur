import { creerClientServeur } from '../../../../lib/supabase/serveur';

export async function POST(req) {
  const supabase = await creerClientServeur();

  // Vérification : seul un administrateur connecté peut modifier la bannière.
  const { data: session } = await supabase.auth.getClaims();
  const utilisateurId = session?.claims?.sub;
  if (!utilisateurId) {
    return Response.json({ error: 'Non connecté' }, { status: 401 });
  }

  const { data: moi } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', utilisateurId)
    .maybeSingle();
  if (moi?.role !== 'admin') {
    return Response.json(
      { error: 'Accès réservé à l’administrateur' },
      { status: 403 }
    );
  }

  const formData = await req.formData();
  const titre = formData.get('titre');
  const texte = formData.get('texte');
  const couleurFond = formData.get('couleur_fond') || '#f5f8ff';
  const couleurTitre = formData.get('couleur_titre') || 'var(--bleu)';
  const couleurTexte = formData.get('couleur_texte') || '#2c3e50';
  const image = formData.get('image');
  const supprimerImage = formData.get('supprimer_image') === '1';

  if (!titre || !texte) {
    return Response.json({ error: 'Le titre et le texte sont requis' }, { status: 400 });
  }

  let imagePath = null;

  // Récupère la bannière active existante (il n’y en a qu’une seule).
  const { data: existante } = await supabase
    .from('banniere_accueil')
    .select('id, image_path')
    .eq('active', true)
    .maybeSingle();

  // Gère l’upload / suppression de l’image dans le bucket « bannieres ».
  if (image instanceof File) {
    const extension = image.type.split('/').pop();
    const chemin = `bannieres/${crypto.randomUUID()}.${extension}`;

    const { error: erreurUpload } = await supabase.storage
      .from('bannieres')
      .upload(chemin, image, {
        contentType: image.type,
        upsert: false,
        cacheControl: '31536000',
      });

    if (erreurUpload) {
      return Response.json({ error: 'Erreur lors de l’upload de l’image' }, { status: 500 });
    }

    imagePath = chemin;

    // Supprime l’ancienne image si elle existe.
    if (existante?.image_path) {
      await supabase.storage.from('bannieres').remove([existante.image_path]);
    }
  } else if (supprimerImage && existante?.image_path) {
    await supabase.storage.from('bannieres').remove([existante.image_path]);
    imagePath = null;
  } else if (existante) {
    // Conserve l’image actuelle si aucune nouvelle n’est envoyée.
    imagePath = existante.image_path;
  }

  const payload = {
    titre: String(titre).trim(),
    texte: String(texte).trim(),
    couleur_fond: String(couleurFond).trim(),
    couleur_titre: String(couleurTitre).trim(),
    couleur_texte: String(couleurTexte).trim(),
    image_path: imagePath,
    image_alt: String(titre).trim(),
    active: true,
    updated_at: new Date().toISOString(),
  };

  let erreurDb;
  if (existante) {
    const { error } = await supabase
      .from('banniere_accueil')
      .update(payload)
      .eq('id', existante.id);
    erreurDb = error;
  } else {
    const { error } = await supabase.from('banniere_accueil').insert([
      { ...payload, created_at: new Date().toISOString() },
    ]);
    erreurDb = error;
  }

  if (erreurDb) {
    if (imagePath) {
      await supabase.storage.from('bannieres').remove([imagePath]);
    }
    return Response.json({ error: 'Erreur lors de l’enregistrement' }, { status: 500 });
  }

  return Response.json({ success: true });
}
