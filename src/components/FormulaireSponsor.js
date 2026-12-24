'use client';

import { useState, useEffect } from 'react';
import { creerClientNavigateur } from '../lib/supabase/client';
import { verifierPhoto, EXTENSIONS_PHOTO } from '../lib/verifierPhoto';
import { redimensionnerImage } from '../lib/image-compression';
import {
  creerSponsor,
  modifierSponsor,
  activerDesactiverSponsor,
} from '../app/admin/partenaires/actions';

export default function FormulaireSponsor({
  sponsor,
  onSucces,
}) {
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');
  const [logo, setLogo] = useState(null);
  const [apercuLogo, setApercuLogo] = useState('');
  const [logoUrl, setLogoUrl] = useState(sponsor?.logo_url ? urlLogoApi(sponsor.logo_url) : '');

  const valeurs = {
    id: sponsor?.id ?? '',
    nom: sponsor?.nom ?? '',
    site_web: sponsor?.site_web ?? '',
    description: sponsor?.description ?? '',
    statut: sponsor?.statut ?? 'actif',
    date_debut: sponsor?.date_debut ?? '',
    date_fin: sponsor?.date_fin ?? '',
    logo_url: sponsor?.logo_url ?? '',
  };

  async function choisirLogo(e) {
    const fichier = e.target.files?.[0];
    if (!fichier) return;

    const probleme = await verifierPhoto(fichier);
    if (probleme) {
      setErreur(probleme);
      return;
    }

    setLogo(fichier);
    setApercuLogo(URL.createObjectURL(fichier));
    setErreur('');
  }

  async function soumettre(e) {
    e.preventDefault();
    setEnCours(true);
    setMessage('');
    setErreur('');

    const supabase = creerClientNavigateur();
    let chemin = '';

    if (logo) {
      const logoCompresse = await redimensionnerImage(logo, {
        maxWidth: 400,
        maxHeight: 400,
        quality: 0.8,
      });
      chemin = `sponsors/${crypto.randomUUID()}.jpg`;
      const { error } = await supabase.storage
        .from('logos-sponsors')
        .upload(chemin, logoCompresse, {
          contentType: logoCompresse.type,
          upsert: false,
          cacheControl: '31536000',
        });
      if (error) {
        setEnCours(false);
        setErreur("L'envoi du logo a échoué. Réessayez.");
        return;
      }
    }

    const formData = new FormData();
    formData.append('id', valeurs.id);
    formData.append('nom', valeurs.nom);
    formData.append('site_web', valeurs.site_web);
    formData.append('description', valeurs.description);
    formData.append('statut', valeurs.statut);
    formData.append('date_debut', valeurs.date_debut);
    formData.append('date_fin', valeurs.date_fin);
    formData.append('logo_url', chemin || valeurs.logo_url);

    const action = valeurs.id ? modifierSponsor : creerSponsor;
    const resultat = await action(formData);

    if (resultat?.erreur) {
      if (chemin) await supabase.storage.from('logos-sponsors').remove([chemin]);
      setEnCours(false);
      setErreur(resultat.erreur);
      return;
    }

    setEnCours(false);
    setMessage(valeurs.id ? 'Sponsor modifié.' : 'Sponsor ajouté.');
    setLogo(null);
    setApercuLogo('');
    if (onSucces) onSucces();
  }

  function annuler() {
    setLogo(null);
    setApercuLogo('');
    setErreur('');
    setMessage('');
    if (onSucces) onSucces();
  }

  return (
    <form onSubmit={soumettre} className="formulaire-sponsor" noValidate>
      <h3>{sponsor ? 'Modifier le sponsor' : 'Ajouter un sponsor'}</h3>

      <div className="champ">
        <label htmlFor="nom">Nom de l'entreprise *</label>
        <input
          id="nom"
          name="nom"
          value={valeurs.nom}
          onChange={(e) => {
            valeurs.nom = e.target.value;
            setErreur('');
          }}
          required
        />
      </div>

      <div className="champ">
        <label htmlFor="site_web">Site web</label>
        <input
          id="site_web"
          name="site_web"
          type="url"
          value={valeurs.site_web}
          onChange={(e) => {
            valeurs.site_web = e.target.value;
          }}
        />
      </div>

      <div className="champ">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={3}
          value={valeurs.description}
          onChange={(e) => {
            valeurs.description = e.target.value;
          }}
        />
      </div>

      <div className="champ">
        <label htmlFor="logo">Logo</label>
        <input
          id="logo"
          name="logo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={choisirLogo}
        />
        {apercuLogo && (
          <div className="apercu">
            <img src={apercuLogo} alt="Aperçu" />
          </div>
        )}
        {logoUrl && !apercuLogo && (
          <div className="apercu">
            <img src={logoUrl} alt="Logo actuel" />
          </div>
        )}
      </div>

      <div className="champ">
        <label htmlFor="statut">Statut</label>
        <select
          id="statut"
          name="statut"
          value={valeurs.statut}
          onChange={(e) => {
            valeurs.statut = e.target.value;
          }}
        >
          <option value="actif">Actif</option>
          <option value="inactif">Inactif</option>
        </select>
      </div>

      <div className="champ">
        <label htmlFor="date_debut">Date de début</label>
        <input
          id="date_debut"
          name="date_debut"
          type="date"
          value={valeurs.date_debut}
          onChange={(e) => {
            valeurs.date_debut = e.target.value;
          }}
        />
      </div>

      <div className="champ">
        <label htmlFor="date_fin">Date de fin</label>
        <input
          id="date_fin"
          name="date_fin"
          type="date"
          value={valeurs.date_fin}
          onChange={(e) => {
            valeurs.date_fin = e.target.value;
          }}
        />
      </div>

      {erreur && <p className="erreur" role="alert">{erreur}</p>}
      {message && <p className="info" role="status">{message}</p>}

      <div className="actions">
        <button type="submit" className="btn-principal" disabled={enCours}>
          {enCours ? 'Enregistrement…' : 'Enregistrer'}
        </button>
        <button type="button" className="btn-secondaire btn-lien-pdf" onClick={annuler}>
          Annuler
        </button>
      </div>
    </form>
  );
}

function urlLogoApi(chemin) {
  if (!chemin) return '';
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/logos-sponsors/${chemin}`;
}
