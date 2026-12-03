import { nomFournisseurVideo } from '../lib/video-url';
import VideoLecteur from './VideoLecteur';
import './video.css';

export default function CarteVideo({ video }) {
  return (
    <article className="carte-video">
      <p className="etiquette-rubrique">{video.categorie}</p>
      <h3 className="carte-video-titre">{video.titre}</h3>
      {video.commentaire && <p className="carte-video-commentaire">{video.commentaire}</p>}
      <VideoLecteur
        video={video}
        libelle={`Voir la vidéo : ${video.titre}`}
        fournisseur={nomFournisseurVideo(video.provider)}
      />
    </article>
  );
}
