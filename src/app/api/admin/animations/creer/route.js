import { creerClientServeur } from '../../../../../lib/supabase/serveur';

export async function POST(req) {
  const supabase = await creerClientServeur();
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
    return Response.json({ error: 'Accès réservé à l\'administrateur' }, { status: 403 });
  }

  const formData = await req.formData();
  const titre = formData.get('titre');
  const texte = formData.get('texte');
  const image = formData.get('image');

  if (!titre || !texte || !image) {
    return Response.json({ error: 'Tous les champs sont requis' }, { status: 400 });
  }

  if (!(image instanceof File)) {
    return Response.json({ error: 'L\'image est invalide' }, { status: 400 });
  }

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
    return Response.json({ error: 'Erreur lors de l\'upload de l\'image' }, { status: 500 });
  }

  const { error: erreurDb } = await supabase
    .from('template_chroniqueur')
    .insert([
      {
        titre: String(titre).trim(),
        texte: String(texte).trim(),
        image_path: chemin,
        publie: true,
      },
    ]);

  if (erreurDb) {
    await supabase.storage.from('templates_images').remove([chemin]);
    return Response.json({ error: 'Erreur lors de l\'enregistrement' }, { status: 500 });
  }

  return Response.json({ success: true });
}
