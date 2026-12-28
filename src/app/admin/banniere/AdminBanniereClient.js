/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import '../../../components/admin-banniere.css';

const STORAGE_BASE = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/bannieres/`
  : '';

/**
 * Formulaire réservé à l’administrateur pour créer / modifier la bannière
 * d’accueil (image + texte). L’envoi est vérifié côté serveur par l’API route
 * (seul un compte avec le rôle « admin » peut l’enregistrer).
 */
export default function AdminBanniereClient({ banniereInitiale }) {
  const [titre, setTitre] = useState(banniereInitiale?.titre || '');
  const [texte, setTexte] = useState(banniereInitiale?.texte || '');
  const [fichierSelectionne, setFichierSelectionne] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageActuelle, setImageActuelle] = useState(
    banniereInitiale?.image_path || null
  );
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState(null);
  const [typeMessage, setTypeMessage] = useState('info');

  const gererSelectionImage = (e) => {
    const fichier = e.target.files?.[0];
    if (!fichier) return;
    if (!fichier.type.startsWith('image/')) {
      setMessage('Veuillez sélectionner une image.');
      setTypeMessage('erreur');
      return;
    }
    setFichierSelectionne(fichier);
    setImagePreview(URL.createObjectURL(fichier));
    setMessage(null);
  };

  const retirerImage = () => {
    setFichierSelectionne(null);
    setImagePreview(null);
    setImageActuelle('__SUPPRIMER__');
    setMessage(null);
  };

  const gererEnregistrement = async (e) => {
    e.preventDefault();
    setEnvoi(true);
    setMessage(null);

    if (!titre.trim() || !texte.trim()) {
      setMessage('Le titre et le texte sont requis.');
      setTypeMessage('erreur');
      setEnvoi(false);
      return;
    }

    const formData = new FormData();
    formData.append('titre', titre.trim());
    formData.append('texte', texte.trim());

    if (fichierSelectionne) {
      formData.append('image', fichierSelectionne);
    } else if (imageActuelle === '__SUPPRIMER__') {
      formData.append('supprimer_image', '1');
    }

    try {
      const reponse = await fetch('/api/admin/banniere', {
        method: 'POST',
        body: formData,
      });
      const resultat = await reponse.json();

      if (!reponse.ok) {
        setMessage(resultat.error || 'Erreur lors de l’enregistrement.');
        setTypeMessage('erreur');
        setEnvoi(false);
        return;
      }

      setMessage('Bannière enregistrée avec succès.');
      setTypeMessage('succes');
      if (fichierSelectionne && imagePreview) {
        setImageActuelle(imagePreview);
        setFichierSelectionne(null);
      }
    } catch (err) {
      setMessage('Erreur réseau lors de l’enregistrement.');
      setTypeMessage('erreur');
    } finally {
      setEnvoi(false);
    }
  };

  const aUneImage = imageActuelle || imagePreview;
  const imageUrl =
    imagePreview ||
    (imageActuelle && !imageActuelle.startsWith('__')
      ? `${STORAGE_BASE}${imageActuelle}`
      : null);

  return (
    <div className="admin-banniere">
      <h2>Bannière d’accueil</h2>
      <p className="aide">
        Cette bannière s’affiche en haut de la page d’accueil. Seule une
        personne connectée avec le rôle <strong>administrateur</strong> peut la
        modifier.
      </p>

      {message && (
        <div className={`admin-message ${typeMessage}`} role="alert">
          {message}
        </div>
      )}

      <form onSubmit={gererEnregistrement} className="admin-formulaire-banniere">
        <div className="champ">
          <label htmlFor="titre">Titre</label>
          <input
            id="titre"
            name="titre"
            type="text"
            required
            maxLength="120"
            value={titre}
            onChange={(e) => setTitre(e.target.value)}
            placeholder="Ex. L’actualité racontée par des journalistes vérifiés"
          />
        </div>

        <div className="champ">
          <label htmlFor="texte">Texte (à côté de l’image)</label>
          <textarea
            id="texte"
            name="texte"
            required
            maxLength="500"
            rows="4"
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder="Présentez brièvement le journal et son éditorial."
          />
        </div>

        <div className="champ">
          <label htmlFor="image">Image de la bannière (PNG, JPG, WEBP)</label>
          <input
            id="image"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={gererSelectionImage}
          />
          {aUneImage && (
            <div className="apercu-image">
              <img src={imageUrl} alt="Aperçu de la bannière" />
              <button
                type="button"
                onClick={retirerImage}
                className="btn-supprimer-apercu"
              >
                Retirer l’image
              </button>
            </div>
          )}
          <p className="conseil">
            Format recommandé : 1200 × 400 px minimum. L’image est stockée dans
            Supabase.
          </p>
        </div>

        <button
          type="submit"
          disabled={envoi}
          className="btn-principal"
        >
          {envoi ? 'Enregistrement…' : 'Enregistrer la bannière'}
        </button>
      </form>

      <p className="note">
        L’image affichée sur la page publique est mise à jour immédiatement
        après l’enregistrement.
      </p>
    </div>
  );
}
