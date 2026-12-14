'use client';

import { useState, useEffect } from 'react';

const TEXTES = [
  'L’actualité sans filtre.',
  'Le journalisme de terrain, sans intermédiaire.',
  'Des faits, pas des opinions.'
];

export default function DefilementTextes() {
  const [index, setIndex] = useState(0);
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setOpacity(0);
      setTimeout(() => {
        setIndex((i) => (i + 1) % TEXTES.length);
        setOpacity(1);
      }, 500);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <p className="accueil-defilement" style={{ opacity }}>
      {TEXTES[index]}
    </p>
  );
}
