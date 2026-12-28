import { creerClientServeur } from '../../../../../lib/supabase/serveur';

export async function DELETE(req) {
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

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return Response.json({ error: 'ID manquant' }, { status: 400 });
  }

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
    return Response.json({ error: 'Erreur lors de la suppression' }, { status: 500 });
  }

  return Response.json({ success: true });
}
