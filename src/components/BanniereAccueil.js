'use client';

import { urlBanniere } from '../lib/banniere';
import '../components/banniere-accueil.css';

/**
 * Bannière de la page d'accueil : une image et un texte côte à côte.
 * Les données proviennent de Supabase et ne sont modifiables que par un
 * administrateur connecté (voir src/app/admin/banniere).
 */
export default function BanniereAccueil({
  titre,
  texte,
  image_path,
  image_alt,
}) {
  const imageUrl = image_path ? urlBanniere(image_path) : null;

  return (
    <div className="banniere-accueil" role="banner" aria-label={titre}>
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
        <h2 className="banniere-titre">{titre}</h2>
        <p className="banniere-corps">{texte}</p>
      </div>
    </div>
  );
}
