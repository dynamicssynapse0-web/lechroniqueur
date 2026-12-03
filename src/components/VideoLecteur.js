'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { construireEmbedVideo, nomFournisseurVideo } from '../lib/video-url';
import './video.css';

export default function VideoLecteur({ video, libelle, fournisseur }) {
  const [ouvert, setOuvert] = useState(false);
  const fermerRef = useRef(null);
  const precedentFocus = useRef(null);
  const { provider, embedUrl, externalUrl } = construireEmbedVideo(video.video_url);
  const titre = video.titre || 'Vidéo';
  const nomProvider = fournisseur ?? nomFournisseurVideo(video.provider ?? provider);

  useEffect(() => {
    if (!ouvert) return undefined;

    precedentFocus.current = document.activeElement;
    const ancienOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    fermerRef.current?.focus();

    function surTouche(e) {
      if (e.key === 'Escape') setOuvert(false);
    }
    document.addEventListener('keydown', surTouche);

    return () => {
      document.body.style.overflow = ancienOverflow;
      document.removeEventListener('keydown', surTouche);
      precedentFocus.current?.focus?.();
    };
  }, [ouvert]);

  const modal = ouvert ? (
    <div className="video-modal-fond" role="presentation" onClick={() => setOuvert(false)}>
      <div
        className="video-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-modal-titre"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="video-modal-entete">
          <h2 id="video-modal-titre">{titre}</h2>
          <button
            ref={fermerRef}
            type="button"
            className="video-modal-fermer"
            onClick={() => setOuvert(false)}
            aria-label="Fermer la vidéo"
          >
            ✕
          </button>
        </div>

        <p className="video-modal-source">Lecteur : {nomProvider}</p>

        {embedUrl ? (
          <div className="video-cadre">
            <iframe
              src={embedUrl}
              title={titre}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        ) : (
          <div className="video-externe">
            <p>Cette vidéo n’a pas de lecteur intégré garanti.</p>
            {externalUrl && (
              <a href={externalUrl} target="_blank" rel="noopener noreferrer">
                Ouvrir la vidéo sur {nomProvider}
              </a>
            )}
          </div>
        )}

        {embedUrl && externalUrl && (
          <p className="video-externe-lien">
            <a href={externalUrl} target="_blank" rel="noopener noreferrer">
              Ouvrir sur {nomProvider}
            </a>
          </p>
        )}

        {video.commentaire && <p className="video-modal-commentaire">{video.commentaire}</p>}
      </div>
    </div>
  ) : null;

  return (
    <>
      <button type="button" className="btn-video-voir" onClick={() => setOuvert(true)} aria-haspopup="dialog">
        <span aria-hidden="true">▶</span>
        {libelle ?? 'Voir la vidéo'}
      </button>
      {ouvert && createPortal(modal, document.body)}
    </>
  );
}
