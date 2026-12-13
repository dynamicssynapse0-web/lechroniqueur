import { construireEmbedVideo } from '../lib/video-url';
import './video.css';

export default function CarteVideo({ video }) {
  const { externalUrl } = construireEmbedVideo(video.video_url);
  const titre = video.titre || 'Vidéo';

  return (
    <article className="carte-video">
      <p className="etiquette-rubrique">{video.categorie}</p>
      <h3 className="carte-video-titre">{video.titre}</h3>
      {video.commentaire && <p className="carte-video-commentaire">{video.commentaire}</p>}
      {externalUrl ? (
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-video-voir"
          aria-label={`Ouvrir ${titre} sur YouTube`}
        >
          <span aria-hidden="true">▶</span> Voir la vidéo
        </a>
      ) : (
        <button type="button" className="btn-video-voir" disabled aria-label="Lien vidéo indisponible">
          <span aria-hidden="true">▶</span> Voir la vidéo
        </button>
      )}
    </article>
  );
}
