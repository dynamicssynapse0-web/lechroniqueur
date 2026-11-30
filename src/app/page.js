import AccueilFiltre from '../components/AccueilFiltre';
import { lireArticlesPublies } from '../lib/publics';
import { urlImage, urlImageProxy } from '../lib/images';
import { rubriquesDepuisArticles } from '../lib/rubriques';
import { formaterDate } from '../lib/format';
import { auteurAffichage, normaliser } from '../lib/journalistes';

export const revalidate = 60;

export const metadata = {
  alternates: { canonical: '/' },
};

// Assez pour alimenter le fil continu avec l’ensemble des articles publiés.
const LIMITE_ARTICLES = 500;

function versVue(a) {
  const j = a.auteur;
  const auteur = auteurAffichage(j);
  // Pour l'instant, on indique "en ligne"=true pour afficher le point vert
  // Le système complet de détection temps réel sera ajouté plus tard
  const estConnecte = true;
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
    estConnecte,
  };
}

export default async function Accueil() {
  const articles = await lireArticlesPublies({ limite: LIMITE_ARTICLES });
  const vues = articles.map(versVue);
  const rubriques = rubriquesDepuisArticles(articles);

  return (
    <section id="articles" className="accueil">
      <header className="accueil-intro">
        <p className="accueil-sur-titre">L’actualité racontée par des journalistes vérifiés</p>
        <h1>Les articles de ceux qui font l’actualité</h1>
        <p className="accueil-chapeau">
          Enquêtes, analyses et reportages de journalistes vérifiés, à découvrir dès maintenant.
        </p>
      </header>

      {vues.length === 0 ? (
        <p className="vide">Aucun article n’est publié pour le moment.</p>
      ) : (
        <AccueilFiltre articles={vues} rubriques={rubriques} />
      )}
    </section>
  );
}
