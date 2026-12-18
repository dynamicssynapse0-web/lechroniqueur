'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import FormulaireSponsor from '../../../components/FormulaireSponsor';
import {
  listerSponsors,
  supprimerSponsor,
  activerDesactiverSponsor,
} from './actions';

export default function PartenairesClient({ sponsorsInitiaux }) {
  const [sponsors, setSponsors] = useState(sponsorsInitiaux ?? []);
  const [chargement, setChargement] = useState(false);
  const [edition, setEdition] = useState(null);

  async function charger() {
    setChargement(true);
    const { data, erreur } = await listerSponsors();
    if (erreur) {
      alert(erreur);
    } else {
      setSponsors(data ?? []);
    }
    setChargement(false);
  }

  useEffect(() => {
    charger();
  }, []);

  async function supprimer(id) {
    if (!confirm('Supprimer ce sponsor ?')) return;
    const formData = new FormData();
    formData.append('id', id);
    const resultat = await supprimerSponsor(formData);
    if (resultat?.erreur) {
      alert(resultat.erreur);
    } else {
      charger();
    }
  }

  async function basculerStatut(id, statutActuel) {
    const formData = new FormData();
    formData.append('id', id);
    formData.append('statut', statutActuel === 'actif' ? 'inactif' : 'actif');
    const resultat = await activerDesactiverSponsor(formData);
    if (resultat?.erreur) {
      alert(resultat.erreur);
    } else {
      charger();
    }
  }

  if (chargement) {
    return <p>Chargement…</p>;
  }

  return (
    <section className="admin-partenaires">
      <div className="entete-admin">
        <h1>Gestion des sponsors</h1>
        <div className="actions-admin">
          <Link href="/admin" className="btn-secondaire btn-lien-pdf">
            Retour à l'administration
          </Link>
          <button
            type="button"
            className="btn-principal"
            onClick={() => setEdition(null)}
          >
            Ajouter un sponsor
          </button>
        </div>
      </div>

      {edition && (
        <div className="bloc-formulaire">
          <FormulaireSponsor sponsor={edition} onSucces={() => {
            setEdition(null);
            charger();
          }} />
        </div>
      )}

      <table className="tableau-sponsors">
        <thead>
          <tr>
            <th>Logo</th>
            <th>Nom</th>
            <th>Site web</th>
            <th>Statut</th>
            <th>Dates</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sponsors.length === 0 && (
            <tr>
              <td colSpan="6" className="vide">Aucun sponsor enregistré.</td>
            </tr>
          )}
          {sponsors.map((s) => (
            <tr key={s.id}>
              <td>
                {s.logo_url ? (
                  <img
                    src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/logos-sponsors/${s.logo_url}`}
                    alt={s.nom}
                    className="logo-sponsor"
                  />
                ) : (
                  <span className="logo-vide">—</span>
                )}
              </td>
              <td>{s.nom}</td>
              <td>
                {s.site_web ? (
                  <a href={s.site_web} target="_blank" rel="noopener noreferrer">
                    {s.site_web}
                  </a>
                ) : (
                  <span className="vide">—</span>
                )}
              </td>
              <td>
                <span
                  className={`statut ${s.statut}`}
                  onClick={() => basculerStatut(s.id, s.statut)}
                  style={{ cursor: 'pointer' }}
                >
                  {s.statut === 'actif' ? 'Actif' : 'Inactif'}
                </span>
              </td>
              <td className="dates">
                {s.date_debut ? new Date(s.date_debut).toLocaleDateString('fr-FR') : '—'}
                {' '}
                {s.date_fin ? `au ${new Date(s.date_fin).toLocaleDateString('fr-FR')}` : ''}
              </td>
              <td className="actions-ligne">
                <button
                  type="button"
                  className="btn-secondaire btn-lien-pdf"
                  onClick={() => setEdition(s)}
                >
                  Modifier
                </button>
                <button
                  type="button"
                  className="btn-secondaire btn-lien-pdf"
                  onClick={() => basculerStatut(s.id, s.statut)}
                >
                  {s.statut === 'actif' ? 'Désactiver' : 'Activer'}
                </button>
                <button
                  type="button"
                  className="btn-secondaire btn-lien-pdf btn-supprimer"
                  onClick={() => supprimer(s.id)}
                >
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="aide">
        Les sponsors actifs apparaissent sur la page publique « Nos partenaires »
        et dans la section « Ils nous font confiance » de « Devenir partenaire ».
      </p>
    </section>
  );
}
