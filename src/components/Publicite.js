'use client';

import { useState, useEffect } from 'react';
import './Publicite.css';

export default function Publicite({ emplacement }) {
  const [banniere, setBanniere] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function charger() {
      try {
        const res = await fetch(`/api/pub?emplacement=${emplacement}`);
        const data = await res.json();
        if (data.banniere) {
          setBanniere(data.banniere);
        }
      } catch {
        // silencieux en cas d’erreur réseau
      } finally {
        setChargement(false);
      }
    }
    charger();
  }, [emplacement]);

  if (chargement || !banniere) return null;

  const now = new Date();
  const debut = banniere.date_debut ? new Date(banniere.date_debut) : null;
  const fin = banniere.date_fin ? new Date(banniere.date_fin) : null;

  if (debut && now < debut) return null;
  if (fin && now > fin) return null;

  return (
    <a
      href={banniere.url_clic || '#'}
      target="_blank"
      rel="noopener noreferrer"
      className="publicite-banniere"
      aria-label={banniere.texte_alt || 'Publicité'}
    >
      <img
        src={banniere.image_url}
        alt={banniere.texte_alt || 'Publicité'}
        loading="lazy"
        decoding="async"
        className="publicite-image"
      />
      <span className="publicite-mention">Publicité</span>
    </a>
  );
}
