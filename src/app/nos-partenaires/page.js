import Link from 'next/link';
import { SITE_URL } from '../../lib/site-url';
import { creerClientPublic } from '../../lib/supabase/public';
import './nos-partenaires.css';

export const revalidate = 60;

export const metadata = {
  title: 'Nos partenaires - lechroniqueur',
  description:
    'Découvrez les entreprises et institutions qui soutiennent lechroniqueur à travers nos partenariats commerciaux.',
  alternates: { canonical: '/nos-partenaires' },
};

export default async function NosPartenaires() {
  const supabase = creerClientPublic();

  const { data: partenaires } = await supabase
    .from('sponsors')
    .select('nom, logo_url, site_web, description')
    .eq('statut', 'actif')
    .order('nom', { ascending: true });

  return (
    <div className="nos-partenaires">
      <header className="entete-page">
        <div className="conteneur entete-interne">
          <h1>Nos partenaires</h1>
          <p className="chapeau">
            Ces entreprises et institutions soutiennent lechroniqueur à travers
            des partenariats commerciaux. Merci à eux.
          </p>
        </div>
      </header>

      <main className="conteneur">
        {partenaires && partenaires.length > 0 ? (
          <section className="grille-partenaires" aria-label="Nos partenaires">
            {partenaires.map((p) => (
              <a
                key={p.nom}
                href={p.site_web || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="carte-partenaire"
              >
                <div className="logo-conteneur">
                  {p.logo_url ? (
                    <img src={p.logo_url} alt={p.nom} loading="lazy" />
                  ) : (
                    <span className="logo-placeholder">{p.nom}</span>
                  )}
                </div>
                {p.description && <p className="desc-partenaire">{p.description}</p>}
              </a>
            ))}
          </section>
        ) : (
          <section className="vide-partenaires">
            <h2>Aucun partenaire pour le moment</h2>
            <p>
              Votre entreprise souhaite apparaître ici ? Découvrez nos offres
              et contactez-nous.
            </p>
            <Link href="/devenir-partenaire" className="btn-principal btn-lien">
              Devenir partenaire
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}
