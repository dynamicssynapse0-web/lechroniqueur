'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  listerDemandesPartenariat,
  traiterDemande,
  supprimerDemande,
} from './actions';

const LIBELLE_STATUT = {
  nouveau: 'Nouveau',
  traite: 'Traité',
  refuse: 'Refusé',
};

export default function DemandesClient({ demandesInitiaux }) {
  const [demandes, setDemandes] = useState(demandesInitiaux ?? []);
  const [chargement, setChargement] = useState(false);

  async function charger() {
    setChargement(true);
    const { data, erreur } = await listerDemandesPartenariat();
    if (erreur) {
      alert(erreur);
    } else {
      setDemandes(data ?? []);
    }
    setChargement(false);
  }

  useEffect(() => {
    charger();
  }, []);

  async function traiter(id, statut) {
    const formData = new FormData();
    formData.append('id', id);
    formData.append('statut', statut);
    const resultat = await traiterDemande(formData);
    if (resultat?.erreur) {
      alert(resultat.erreur);
    } else {
      charger();
    }
  }

  async function supprimer(id) {
    if (!confirm('Supprimer cette demande ?')) return;
    const formData = new FormData();
    formData.append('id', id);
    const resultat = await supprimerDemande(formData);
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
    <section className="admin-demandes">
      <div className="entete-admin">
        <h1>Demandes de partenariat</h1>
        <div className="actions-admin">
          <Link href="/admin" className="btn-secondaire btn-lien-pdf">
            Retour à l’administration
          </Link>
        </div>
      </div>

      {demandes.length === 0 && (
        <p className="vide">Aucune demande de partenariat pour le moment.</p>
      )}

      <table className="tableau-demandes">
        <thead>
          <tr>
            <th>Entreprise</th>
            <th>Responsable</th>
            <th>Email</th>
            <th>Téléphone</th>
            <th>Type</th>
            <th>Statut</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {demandes.map((d) => (
            <tr key={d.id}>
              <td>{d.entreprise}</td>
              <td>{d.responsable}</td>
              <td>{d.email}</td>
              <td>{d.telephone || '—'}</td>
              <td>{d.type}</td>
              <td>
                <select
                  value={d.statut}
                  onChange={(e) => traiter(d.id, e.target.value)}
                  className="select-statut"
                >
                  <option value="nouveau">Nouveau</option>
                  <option value="traite">Traité</option>
                  <option value="refuse">Refusé</option>
                </select>
              </td>
              <td>
                {d.created_at ? new Date(d.created_at).toLocaleDateString('fr-FR') : '—'}
              </td>
              <td className="actions-ligne">
                <button
                  type="button"
                  className="btn-secondaire btn-lien-pdf btn-supprimer"
                  onClick={() => supprimer(d.id)}
                >
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="aide">
        Les demandes arrivent depuis la page « Devenir partenaire ». Modifiez
        le statut pour suivre leur avancement.
      </p>
    </section>
  );
}
