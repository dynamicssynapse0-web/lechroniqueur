import AccueilFiltre from '../components/AccueilFiltre';
import Publicite from '../components/Publicite';
import { lireArticlesPublies } from '../lib/publics';
import { urlImage, urlImageProxy } from '../lib/images';
import { rubriquesDepuisArticles } from '../lib/rubriques';
import { formaterDate } from '../lib/format';
import { auteurAffichage, normaliser } from '../lib/journalistes';
import { lireVideosPubliees } from '../lib/videos';

export const revalidate = 0;

export const metadata = {
  alternates: { canonical: '/' },
};

const LIMITE_ARTICLES = 500;

function versVue(a) {
  const j = a.auteur;
  const auteur = auteurAffichage(j);
  return {
    ...a,
    lien: `/article/${a.slug}`,
    imageUrl: urlImageProxy(a.image_path),
    dateTexte: formaterDate(a.publie_le),
    dateIso: a.publie_le,
    auteurNom: auteur.nom,
    auteurMedia: j?.media || '',
    auteurLien: auteur.lien,
    photoUrl: auteur.photoUrl,
    initiales: auteur.initiales,
    recherche: normaliser(
      [a.titre, a.resume, a.categorie, auteur.nom, j?.media || ''].join(' ')
    ),
  };
}

export default async function Accueil() {
  const [articles, videos] = await Promise.all([
    lireArticlesPublies({ limite: LIMITE_ARTICLES }),
    lireVideosPubliees({ limite: 12 }),
  ]);
  const vues = articles.map(versVue);
  const rubriques = rubriquesDepuisArticles([...articles, ...videos]);

  return (
    <section id="articles" className="accueil">
      <header className="accueil-intro">
        <p className="accueil-sur-titre">L’actualité racontée par des journalistes vérifiés</p>
        <header className="accueil-logo-simulation">
          <img
            src="https://via.placeholder.com/200x80?text=Logo+Medirapress"
            alt="Logo du journal"
            className="logo-simulation"
          />
        </header>
        <h1>Les articles de ceux qui font l’actualité</h1>
        <div className="accueil-defilement-container">
          <span className="accueil-defilement-item">L’actualité sans filtre.</span>
          <span className="accueil-defilement-item">Le journalisme de terrain, sans intermédiaire.</span>
          <span className="accueil-defilement-item">Des faits, pas des opinions.</span>
        </div>
        <p className="accueil-chapeau">
          Enquêtes, analyses et reportages de journalistes vérifiés, à découvrir dès maintenant.
        </p>
      </header>

      <Publicite emplacement="homepage" />

      {vues.length === 0 && videos.length === 0 ? (
        <p className="vide">Aucun article n’est publié pour le moment.</p>
      ) : (
        <AccueilFiltre articles={vues} rubriques={rubriques} videos={videos} />
      )}
    </section>
  );
}
