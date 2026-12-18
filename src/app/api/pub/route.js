import { creerClientPublic } from '../../../lib/supabase/public';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const emplacement = searchParams.get('emplacement') || 'homepage';

  const supabase = creerClientPublic();
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from('bannières')
    .select('*')
    .eq('emplacement', emplacement)
    .eq('actif', true)
    .or(`date_debut.is.null,date_debut.lte.${now}`)
    .or(`date_fin.is.null,date_fin.gte.${now}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return new Response(JSON.stringify({ banniere: null }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ banniere: data }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
