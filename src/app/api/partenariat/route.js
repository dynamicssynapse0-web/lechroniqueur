import { creerClientAdmin } from '../../../lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json();

    const {
      entreprise,
      responsable,
      email,
      telephone,
      type,
      message,
    } = body;

    if (!entreprise || !responsable || !email || !type || !message) {
      return new Response(
        JSON.stringify({ error: 'Tous les champs obligatoires doivent être remplis.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const supabase = creerClientAdmin();

    const { error } = await supabase.from('demandes_partenariat').insert([
      {
        entreprise,
        responsable,
        email,
        telephone: telephone || null,
        type,
        message,
        statut: 'nouveau',
        created_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      console.error(error);
      return new Response(
        JSON.stringify({ error: 'Impossible d’enregistrer la demande.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Demande enregistrée avec succès.' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: 'Erreur serveur.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
