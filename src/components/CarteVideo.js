import { construireEmbedVideo } from '../lib/video-url';
import './video.css';

function extraireIdYoutube(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com')) return u.searchParams.get('v');
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1);
  } catch {}
  return null;
}

export default function CarteVideo({ video }) {
  const { externalUrl } = construireEmbedVideo(video.video_url);
  const videoId = extraireIdYoutube(video.video_url);
  const vignette = videoId
    ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    : null;
  const titre = video.titre || 'Vidéo';

  return (
    <article className="carte-video">
      <p className="etiquette-rubrique">{video.categorie}</p>
      <h3 className="carte-video-titre">{video.titre}</h3>
      {video.commentaire && <p className="carte-video-commentaire">{video.commentaire}</p>}
      {vignette ? (
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="video-voir"
          aria-label={`Ouvrir ${titre} sur YouTube`}
        >
          <img
            src={vignette}
            alt={titre}
            className="video-vignette"
            loading="lazy"
            decoding="async"
          />
          <span className="video-play">▶</span>
        </a>
      ) : (
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-video-voir"
          aria-label={`Ouvrir ${titre} sur YouTube`}
        >
          <span aria-hidden="true">▶</span> Voir la vidéo
        </a>
      )}
    </article>
  );
}
