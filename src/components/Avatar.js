import './avatar.css';
import { urlImageProxy } from '../lib/images';

// Photo de profil ronde, ou les initiales quand il n'y a pas de photo.
// Décorative : le nom de la personne est toujours écrit à côté.
// Utilise urlImageProxy pour le caching browser
export default function Avatar({ photoUrl = '', initiales = '?', taille = 'm' }) {
  return (
    <span className={`pdp pdp-${taille}`} aria-hidden="true">
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={urlImageProxy(photoUrl)} alt="" loading="lazy" />
      ) : (
        initiales
      )}
    </span>
  );
}
