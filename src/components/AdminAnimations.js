'use client';

import { useState, useEffect, useCallback } from 'react';
import { creerClientNavigateur } from '../../lib/supabase/client';
import { urlTemplateImage } from '../../lib/templates';
import { redimensionnerImage } from '../../lib/image-compression';

export default function AdminAnimations() {
  const [templates, setTemplates] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState(null);
  const [typeMessage, setTypeMessage] = useState('info');
  const [imagePreview, setImagePreview] = useState(null);
  const [fichierSelectionne, setFichierSelectionne] = useState(null);

  const supabase = creerClientNavigateur();

  const chargerTemplates = useCallback(async () => {
    try {
      const { data } = await supabase
        .from('template_chroniqueur')
        .select('id, titre, texte, image_path, created_at')
        .eq('publie', true)
        .order('created_at', { ascending: false });

      setTemplates(data ?? []);
    } catch (e) {
      setMessage('Impossible de charger les templates.');
      setTypeMessage('erreur');
    } finally {
      setChargement(false);
    }
  }, [supabase]);

  useEffect(() => {
    chargerTemplates();
  }, [chargerTemplates]);

  const gererSelectionImage = (e) => {
    const fichier = e.target.files?.[0];
    if (!fichier) return;

    if (!fichier.type.startsWith('image/')) {
      setMessage('Veuillez sélectionner une image.');
      setTypeMessage('erreur');
      return;
    }

    setFichierSelectionne(fichier);
    const url = URL.createObjectURL(fichier);
    setImagePreview(url);
    setMessage(null);
  };

  const supprimerImagePreview = () => {
    setFichierSelectionne(null);
    setImagePreview(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
  };

  const gererPublication = async (e) => {
    e.preventDefault();
    setEnvoi(true);
    setMessage(null);

    const formData = new FormData();
    const titreInput = document.querySelector('input[name="titre"]');
    const texteInput = document.querySelector('textarea[name="texte"]');

    // Compression côté client avant envoi (économise le stockage Supabase)
    const imageCompressee = await redimensionnerImage(fichierSelectionne, {
      maxWidth: 900,
      maxHeight: 600,
      quality: 0.75,
    });

    formData.append('titre', titreInput?.value || '');
    formData.append('texte', texteInput?.value || '');
    formData.append('image', imageCompressee);

    try {
      const reponse = await fetch('/api/admin/animations/creer', {
        method: 'POST',
        body: formData,
      });

      const resultat = await reponse.json();

      if (resultat.success) {
        setMessage('Template publié avec succès !');
        setTypeMessage('succes');
        titreInput.value = '';
        texteInput.value = '';
        supprimerImagePreview();
        await chargerTemplates();
      } else {
        setMessage(resultat.error || 'Erreur lors de la publication.');
        setTypeMessage('erreur');
      }
    } catch (err) {
      setMessage('Erreur réseau lors de la publication.');
      setTypeMessage('erreur');
    } finally {
      setEnvoi(false);
    }
  };

  const gererSuppression = async (id, imagePath) => {
    if (!confirm('Supprimer ce template du stream ?')) return;

    try {
      const reponse = await fetch(`/api/admin/animations/supprimer?id=${id}`, {
        method: 'DELETE',
      });

      const resultat = await reponse.json();

      if (resultat.success && imagePath) {
        await supabase.storage.from('templates_images').remove([imagePath]);
      }

      if (resultat.success) {
        await chargerTemplates();
      } else {
        setMessage(resultat.error || 'Erreur lors de la suppression.');
        setTypeMessage('erreur');
      }
    } catch (err) {
      setMessage('Erreur réseau lors de la suppression.');
      setTypeMessage('erreur');
    }
  };

  if (chargement) {
    return (
      <div className="admin-animations-chargement">
        <p>Chargement des templates...</p>
      </div>
    );
  }

  return (
    <div className="admin-animations">
      {message && (
        <div
          className={`admin-message ${typeMessage}`}
          role="alert"
        >
          {message}
        </div>
      )}

      <form onSubmit={gererPublication} className="admin-formulaire-template">
        <h2>Nouvel élément du stream</h2>

        <div className="champ">
          <label htmlFor="titre">Titre</label>
          <input
            id="titre"
            name="titre"
            type="text"
            required
            maxLength="100"
            placeholder="Titre court de l'animation"
          />
        </div>

        <div className="champ">
          <label htmlFor="texte">Texte</label>
          <textarea
            id="texte"
            name="texte"
            required
            maxLength="300"
            rows="3"
            placeholder="Texte qui apparaît à droite de l'image"
          />
        </div>

        <div className="champ">
          <label htmlFor="image">Image (PNG, JPG, WEBP)</label>
          <input
            id="image"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            required
            onChange={gererSelectionImage}
          />
          {fichierSelectionne && (
            <div className="apercu-image">
              <img src={imagePreview} alt="Aperçu" />
              <button
                type="button"
                onClick={supprimerImagePreview}
                className="btn-supprimer-apercu"
              >
                Retirer
              </button>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={envoi}
          className="btn-principal"
        >
          {envoi ? 'Publication…' : 'Publier dans le stream'}
        </button>
      </form>

      <h2>Stream publié ({templates.length})</h2>

      <div className="stream-templates">
        {templates.map((t) => (
          <div
            key={t.id}
            className="carte-template"
            style={{ animationDelay: `${templates.indexOf(t) * 0.1}s` }}
          >
            <img
              src={urlTemplateImage(t.image_path)}
              alt={t.titre}
              className="carte-template-image"
              loading="lazy"
            />
            <div className="carte-template-contenu">
              <h3>{t.titre}</h3>
              <p>{t.texte}</p>
              <small className="carte-template-date">
                {new Date(t.created_at).toLocaleDateString('fr-FR')}
              </small>
            </div>
            <button
              type="button"
              onClick={() => gererSuppression(t.id, t.image_path)}
              className="btn-supprimer-template"
              title="Supprimer"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {templates.length === 0 && (
        <p className="vide">Aucun template publié pour le moment.</p>
      )}
    </div>
  );
}
