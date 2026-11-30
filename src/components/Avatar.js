import './avatar.css';

// Photo de profil ronde, ou les initiales quand il n'y a pas de photo.
// Décorative : le nom de la personne est toujours écrit à côté.
// Indique l'état de connexion : point vert = connecté, point rouge = déconnecté
export default function Avatar({ photoUrl = '', initiales = '?', taille = 'm', estConnecte }) {
  return (
    <span className={`pdp pdp-${taille}`} aria-hidden="true">
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photoUrl} alt="" loading="lazy" />
      ) : (
        initiales
      )}
      {estConnecte !== undefined && (
        <span className="indicateur-connexion {" + (estConnecte ? 'indicateur-connecte' : 'indicateur-deconnecte') + "}" />
      )}
    </span>
  );
}
