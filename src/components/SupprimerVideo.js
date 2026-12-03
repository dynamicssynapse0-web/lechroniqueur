'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supprimerVideo } from '../app/espace/actions';

export default function SupprimerVideo({ id, titre }) {
  const router = useRouter();
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState('');

  async function supprimer() {
    if (!window.confirm(`Supprimer la vidéo « ${titre} » ?`)) return;
    setEnCours(true);
    setErreur('');
    const resultat = await supprimerVideo(id);
    setEnCours(false);
    if (resultat?.erreur) {
      setErreur(resultat.erreur);
      return;
    }
    router.refresh();
  }

  return (
    <>
      <button type="button" className="btn-secondaire" disabled={enCours} onClick={supprimer}>
        {enCours ? 'Suppression…' : 'Supprimer'}
      </button>
      {erreur && <p className="erreur" role="alert">{erreur}</p>}
    </>
  );
}
