'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Avatar from './Avatar';
import BoutonCertifie from './BoutonCertifie';
import CarteArticle from './CarteArticle';
import CarteVideo from './CarteVideo';
import { normaliser } from '../lib/journalistes';

const ARTICLES_PAR_LOT = 6;

function AuteurArticle({ vue, className }) {
  return (
    <div className={className}>
      <Avatar taille="m" photoUrl={vue.photoUrl} initiales={vue.initiales} />
      <p>
        <strong>
          {vue.auteurLien ? <Link href={vue.auteurLien}>{vue.auteurNom}</Link> : vue.auteurNom}
        </strong>
        <span>
          {vue.auteurMedia ? `${vue.auteurMedia} · ` : ''}
          <time dateTime={vue.dateIso}>{vue.dateTexte}</time>
        </span>
      </p>
      {vue.auteurLien && <BoutonCertifie href={vue.auteurLien} />}
    </div>
  );
}

function IconeRecherche() {
  return (
    <svg
      className="recherche-icone"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m16.5 16.5 4 4" />
    </svg>
  );
}

function UnePrincipale({ vue }) {
  return (
    <article className="une-principale">
      <div className="une-en-tete">
        {/* Profil de l'auteur dans un avatar circulaire + bouton certifié */}
        <Avatar
          taille="m"
          photoUrl={vue.photoUrl ?? ''}
          initiales={vue.initiales ?? '?'}
        />
        {vue.auteurLien && <BoutonCertifie href={vue.auteurLien} />}
      </div>

      <Link
        href={vue.lien}
        className="une-principale-image"
        tabIndex={-1}
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={vue.imageUrl} alt="" fetchPriority="high" />
      </Link>
      {vue.categorie && <p className="etiquette-rubrique">{vue.categorie}</p>}
      <h3>
        <Link href={vue.lien}>{vue.titre}</Link>
      </h3>
      {vue.resume && <p className="carte-resume">{vue.resume}</p>}
      <AuteurArticle vue={vue} className="une-principale-auteur" />
      <Link href={vue.lien} className="btn-principal btn-lien une-principale-lire">
        Lire l’article <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}

function CarteLaterale({ vue }) {
  return (
    <li>
      <Link href={vue.lien} className="une-liste-lien">
        <span className="une-liste-vignette" aria-hidden="true">
          {vue.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={vue.imageUrl} alt="" loading="lazy" decoding="async" />
          )}
        </span>
        <span className="une-liste-texte">
          {vue.categorie && <span className="etiquette-rubrique">{vue.categorie}</span>}
          <span className="une-liste-titre">{vue.titre}</span>
          <span className="une-liste-meta">
            {vue.auteurNom}
            {vue.auteurMedia ? `, ${vue.auteurMedia}` : ''} · {vue.dateTexte}
          </span>
        </span>
      </Link>
    </li>
  );
}

export default function AccueilFiltre({ articles, rubriques = [], videos = [] }) {
  const [recherche, setRecherche] = useState('');
  const [rubrique, setRubrique] = useState('');
  const [nbAffiches, setNbAffiches] = useState(ARTICLES_PAR_LOT);
  const champRecherche = useRef(null);

  const compteurs = useMemo(() => {
    const parRubrique = new Map();
    for (const article of articles) {
      if (article.categorie) {
        parRubrique.set(article.categorie, (parRubrique.get(article.categorie) ?? 0) + 1);
      }
    }
    for (const video of videos) {
      if (video.categorie) {
        parRubrique.set(video.categorie, (parRubrique.get(video.categorie) ?? 0) + 1);
      }
    }
    return parRubrique;
  }, [articles, videos]);

  const mots = normaliser(recherche).split(' ').filter(Boolean);
  const actif = mots.length > 0 || rubrique !== '';

  const visibles = articles.filter((a) => {
    if (rubrique && a.categorie !== rubrique) return false;
    return mots.every((mot) => a.recherche.includes(mot));
  });

  const videosVisibles = videos.filter((v) => {
    if (rubrique && v.categorie !== rubrique) return false;
    const rechercheVideo = normaliser(
      [v.titre, v.categorie, v.commentaire, v.video_url, v.provider].join(' ')
    );
    return mots.every((mot) => rechercheVideo.includes(mot));
  });

  function reinitialiser() {
    setRecherche('');
    setRubrique('');
    setNbAffiches(ARTICLES_PAR_LOT);
    champRecherche.current?.focus();
  }

  function changerRecherche(e) {
    setRecherche(e.target.value);
    setNbAffiches(ARTICLES_PAR_LOT);
  }

  function effacerRecherche() {
    setRecherche('');
    setNbAffiches(ARTICLES_PAR_LOT);
    champRecherche.current?.focus();
  }

  function choisirRubrique(nom) {
    setRubrique(nom);
    setNbAffiches(ARTICLES_PAR_LOT);
  }

  const une = visibles[0];
  const laterales = visibles.slice(1, 4);
  const reste = visibles.slice(4);
  const affiches = reste.slice(0, nbAffiches);
  const restants = reste.length - affiches.length;

  const titrePrincipal = actif
    ? visibles.length > 1
      ? 'Articles correspondants'
      : 'Article correspondant'
    : 'À la une';

  return (
    <div className="accueil-filtre">
      <div className="barre-filtres" role="search">
        <div className="recherche-articles">
          <IconeRecherche />
          <label htmlFor="filtre-recherche" className="sr-only">
            Rechercher un article, un mot-clé ou un journaliste
          </label>
          <input
            ref={champRecherche}
            id="filtre-recherche"
            type="search"
            value={recherche}
            onChange={changerRecherche}
            placeholder="Rechercher un article, un sujet ou un journaliste…"
            autoComplete="off"
          />
          {recherche && (
            <button
              type="button"
              className="recherche-effacer"
              onClick={effacerRecherche}
              aria-label="Effacer la recherche"
            >
              <span aria-hidden="true">✕</span>
            </button>
          )}
        </div>

        <div className="pilules-rubriques" role="group" aria-label="Filtrer par rubrique">
          <button
            type="button"
            className={rubrique === '' ? 'pilule-rubrique active' : 'pilule-rubrique'}
            aria-pressed={rubrique === ''}
            onClick={() => choisirRubrique('')}
          >
            Tout
            <span className="pilule-compte">{articles.length + videos.length}</span>
          </button>
          {rubriques.map((r) => (
            <button
              key={r.slug}
              type="button"
              className={rubrique === r.nom ? 'pilule-rubrique active' : 'pilule-rubrique'}
              aria-pressed={rubrique === r.nom}
              onClick={() => choisirRubrique(r.nom)}
            >
              {r.nom}
              <span className="pilule-compte">{compteurs.get(r.nom) ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="filtres-resume" role="status" aria-live="polite">
        <p>
          {rubrique ? (
            <>
              <span className="etiquette-rubrique">{rubrique}</span>
              <span className="filtres-separateur" aria-hidden="true">·</span>
            </>
          ) : (
            <span className="filtres-rubrique">Tous les articles</span>
          )}
          <strong>{visibles.length}</strong>{' '}
          publication{visibles.length > 1 ? 's' : ''}
          {actif ? ` trouvée${visibles.length > 1 ? 's' : ''}` : ''}
        </p>
        {actif && (
          <button type="button" className="fil-effacer" onClick={reinitialiser}>
            Réinitialiser les filtres
          </button>
        )}
      </div>

      {visibles.length === 0 && videosVisibles.length === 0 ? (
        <div className="vide-articles">
          <p className="vide-articles-titre">Aucun article ne correspond à votre recherche.</p>
          <p>Essayez un autre mot-clé ou choisissez une autre rubrique.</p>
          <button type="button" className="btn-secondaire" onClick={reinitialiser}>
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <>
          {visibles.length > 0 && (
            <section className="une-colonne" aria-labelledby="titre-une">
              <h2 id="titre-une" className="titre-section titre-colonne">
                {titrePrincipal}
              </h2>

              {visibles.length === 1 ? (
                <div className="carte-unique">
                  <CarteArticle article={une} grande />
                </div>
              ) : (
                <div className="une-editoriale">
                  <UnePrincipale vue={une} />

                  <div className="une-laterale">
                    <h3 className="sous-titre-colonne">À découvrir aussi</h3>
                    <ul className="une-liste">
                      {laterales.map((a) => (
                        <CarteLaterale key={a.id} vue={a} />
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </section>
          )}

          {reste.length > 0 && (
            <section className="fil-publications" aria-labelledby="titre-fil">
              <div className="entete-section">
                <h2 id="titre-fil" className="titre-section titre-colonne">
                  {actif ? 'Autres résultats' : 'Dernières publications'}
                </h2>
                {!actif && <p className="entete-section-note">Mises en ligne récemment</p>}
              </div>

              <div className="grille-articles grille-actualites">
                {affiches.map((a) => (
                  <CarteArticle key={a.id} article={a} />
                ))}
              </div>

              {restants > 0 && (
                <div className="charger-plus">
                  <button
                    type="button"
                    className="btn-charger"
                    onClick={() => setNbAffiches((n) => n + ARTICLES_PAR_LOT)}
                  >
                    Afficher plus d’articles
                    <span>{restants}</span>
                  </button>
                  <p className="charger-progression">
                    {Math.min(4 + affiches.length, visibles.length)} articles affichés sur{' '}
                    {visibles.length}
                  </p>
                </div>
              )}
            </section>
          )}
        </>
      )}

      {videosVisibles.length > 0 && (
        <section className="fil-publications videos-a-la-demande" aria-labelledby="titre-videos">
          <div className="entete-section">
            <h2 id="titre-videos" className="titre-section titre-colonne">Vidéos à la demande</h2>
            <p className="entete-section-note">Lecteur intégré au clic, hébergeur externe</p>
          </div>

          <div className="videos-grille">
            {videosVisibles.map((v) => (
              <CarteVideo key={v.id} video={v} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
