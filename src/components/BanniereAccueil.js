'use client';

import { urlBanniere } from '../lib/banniere';
import '../components/banniere-accueil.css';

/**
 * Bannière de la page d'accueil : une image et un texte côte à côte.
 * Les couleurs (fond, titre, texte) sont personnalisables depuis l'admin.
 */
export default function BanniereAccueil({
  titre,
  texte,
  image_path,
  image_alt,
  couleur_fond,
  couleur_titre,
  couleur_texte,
  couleurs,
}) {
  const imageUrl = image_path ? urlBanniere(image_path) : null;

  // Couleurs : valeurs de la bannière, sinon défaut de la charte graphique
  const fond = couleurs?.couleur_fond ?? couleur_fond ?? '#f5f8ff';
  const titreCouleur = couleurs?.couleur_titre ?? couleur_titre ?? 'var(--bleu)';
  const texteCouleur = couleurs?.couleur_texte ?? couleur_texte ?? '#2c3e50';

  const styleContainer = {
    background: fond,
    color: texteCouleur,
  };

  const styleTitre = {
    color: titreCouleur,
  };

  return (
    <div
      className="banniere-accueil"
      role="banner"
      aria-label={titre}
      style={styleContainer}
    >
      {imageUrl ? (
        <div className="banniere-image">
          <img
            src={imageUrl}
            alt={image_alt || titre}
            className="banniere-img"
            loading="lazy"
          />
        </div>
      ) : null}
      <div className="banniere-texte">
        <h2 className="banniere-titre" style={styleTitre}>
          {titre}
        </h2>
        <p className="banniere-corps" style={{ color: texteCouleur }}>
          {texte}
        </p>
      </div>
    </div>
  );
}
