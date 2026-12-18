'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Avatar from './Avatar';
import BoutonCertifie from './BoutonCertifie';
import { urlImage, urlImageProxy } from '../lib/images';
import { auteurAffichage } from '../lib/journalistes';
import { formaterDate } from '../lib/format';
import './carte-article.css';

export default function CarteArticle({
  article,
  grande = false,
  niveau = 'h3',
  sansAuteur = false,
}) {
  const Titre = niveau;
  const image = urlImageProxy(article.image_path);
  const j = article.auteur;
  const auteur = auteurAffichage(j);
  const lien = `/article/${article.slug}`;
  const imageAvecResume = Boolean(image && article.resume);
  const carteRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = carteRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <article
      ref={carteRef}
      className={`${grande ? 'carte-article grande' : 'carte-article'} ${isVisible ? 'is-visible' : ''}`}
    >
      <div className={imageAvecResume ? 'carte-image carte-image-resume' : 'carte-image'}>
        <Link href={lien} className="carte-image-lien" tabIndex={-1} aria-hidden="true">
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" loading={grande ? 'eager' : 'lazy'} decoding="async" />
          )}
        </Link>
        {imageAvecResume && <p className="carte-resume-overlay">{article.resume}</p>}
      </div>
      <div className="carte-corps">
        {article.categorie && <p className="etiquette-rubrique">{article.categorie}</p>}
        <Titre>
          <Link href={lien}>{article.titre}</Link>
        </Titre>
        {!image && article.resume && <p className="carte-resume">{article.resume}</p>}
        <div className="carte-meta">
          {!sansAuteur && (
            <Avatar taille="s" photoUrl={auteur.photoUrl} initiales={auteur.initiales} />
          )}
          <p>
            {!sansAuteur && (
              <>
                {auteur.lien ? (
                  <Link href={auteur.lien}>{auteur.nom}</Link>
                ) : (
                  auteur.nom
                )}
                {j?.media ? `, ${j.media}` : ''} ·{' '}
              </>
            )}
            <time dateTime={article.publie_le}>{formaterDate(article.publie_le)}</time>
          </p>
          {!sansAuteur && auteur.lien && <BoutonCertifie href={auteur.lien} />}
        </div>
      </div>
    </article>
  );
}
