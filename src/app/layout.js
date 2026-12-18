import './globals.css';
import './publics.css';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { lireRubriquesDisponibles } from '../lib/publics';
import { SITE_URL } from '../lib/site-url';

export const revalidate = 60;

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'lechroniqueur : la plateforme des journalistes',
    template: '%s | lechroniqueur',
  },
  description:
    'Lisez les articles de journalistes vérifiés et découvrez leur travail sur lechroniqueur.',
  authors: [{ name: 'SIMO KAIGOM AUBIN', url: SITE_URL }],
  openGraph: {
    type: 'website',
    siteName: 'lechroniqueur — Site créé par SIMO KAIGOM AUBIN, expert en data science',
    locale: 'fr_FR',
    title: 'lechroniqueur : la plateforme des journalistes',
    description: 'Articles et annuaire de journalistes vérifiés.',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport = { themeColor: '#0b1733' };

export default async function RootLayout({ children }) {
  const rubriques = await lireRubriquesDisponibles();

  return (
    <html lang="fr">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'lechroniqueur',
              url: SITE_URL,
              founder: {
                '@type': 'Person',
                name: 'SIMO KAIGOM AUBIN',
                jobTitle: 'Expert en data science',
              },
              description:
                'Lisez les articles de journalistes vérifiés et découvrez leur travail sur lechroniqueur.',
            }).replace(/</g, '\\u003c'),
          }}
        />
        <a href="#contenu" className="lien-evitement">Aller au contenu</a>
        <Header rubriques={rubriques} />
        <main id="contenu" className="conteneur contenu">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
