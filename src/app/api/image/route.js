import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const chemin = searchParams.get('chemin');

  if (!chemin) {
    return NextResponse.json({ erreur: 'Paramètre "chemin" manquant' }, { status: 400 });
  }

  try {
    // URL publique de l'image dans le bucket couvertures de Supabase
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publicUrl = `${supabaseUrl}/storage/v1/object/public/couvertures/${chemin}`;

    // Télécharger l'image depuis Supabase
    const imageResponse = await fetch(publicUrl, {
      headers: {
        // Pas besoin de auth pour les buckets publics,
        // mais on peut ajouter les cookies si nécessaire
      },
    });

    if (!imageResponse.ok) {
      console.error('Erreur lors du téléchargement de limage:', imageResponse.status);
      return NextResponse.json({ erreur: 'Impossible de charger limage' }, { status: 500 });
    }

    // Récupérer les données de limage
    const arrayBuffer = await imageResponse.arrayBuffer();
    const contentType = imageResponse.headers.get('content-type') || 'image/jpeg';

    // Retourner limage avec des headers de cache longue durée
    const response = new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable', // 1 an de cache
        'ETag': `"${Date.now()}"`,
      },
    });

    return response;
  } catch (error) {
    console.error('Erreur proxy image:', error);
    return NextResponse.json({ erreur: 'Erreur interne' }, { status: 500 });
  }
}