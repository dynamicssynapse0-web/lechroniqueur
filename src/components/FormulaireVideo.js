'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { creerClientNavigateur } from '../lib/supabase/client';
import { revalidateVideosPubliees } from '../app/espace/actions';
import { fournisseurVideo, normaliserVideoUrl, FOURNISSEURS_VIDEO } from '../lib/video-url';
import { RUBRIQUES } from '../lib/rubriques';
import './video.css';

const CHAMPS_INITIAUX = {
  titre: '',
  categorie: '',
  commentaire: '',
  video_url: '',
  statut: 'brouillon',
};

function valeursDepuisVideo(video) {
  if (!video) return CHAMPS_INITIAUX;
  return {
    titre: video.titre ?? '',
    categorie: video.categorie ?? '',
    commentaire: video.commentaire ?? '',
    video_url: video.video_url ?? '',
    statut: video.statut ?? 'brouillon',
  };
}

export default function FormulaireVideo({ utilisateurId, videoInitial = null }) {
  const router = useRouter();
  const [valeurs, setValeurs] = useState(() => valeursDepuisVideo(videoInitial));
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');

  const provider = useMemo(() => fournisseurVideo(valeurs.video_url), [valeurs.video_url]);
  const videoUrlNormalisee = useMemo(() => normaliserVideoUrl(valeurs.video_url), [valeurs.video_url]);
  const nomProvider = FOURNISSEURS_VIDEO.find((f) => f.id === provider)?.nom ?? 'Autre';

  function changer(e) {
    const { name, value } = e.target;
    setValeurs((v) => ({ ...v, [name]: value }));
    setErreur('');
    setMessage('');
  }

  function valider(publier) {
    if (valeurs.titre.trim().length < 3) return 'Donnez un titre d’au moins 3 caractères.';
    if (!valeurs.categorie) return 'Choisissez une catégorie.';
    if (!videoUrlNormalisee) return 'Mets un lien vidéo https valide.';
    if (publier && valeurs.commentaire.trim().length < 10) return 'Ajoute un commentaire d’au moins 10 caractères.';
    return '';
  }

  async function sauvegarder(publier) {
    setErreur('');
    setMessage('');

    const probleme = valider(publier);
    if (probleme) {
      setErreur(probleme);
      return;
    }

    setEnCours(true);
    const supabase = creerClientNavigateur();

    const statut = publier ? 'publie' : 'brouillon';
    const champs = {
      titre: valeurs.titre.trim(),
      categorie: valeurs.categorie,
      commentaire: valeurs.commentaire.trim(),
      video_url: videoUrlNormalisee,
      provider,
      statut,
      publie_le: statut === 'publie'
        ? (videoInitial?.publie_le ?? new Date().toISOString())
        : null,
    };

    const requete = videoInitial
      ? supabase.from('videos').update(champs).eq('id', videoInitial.id).eq('auteur_id', utilisateurId)
      : supabase.from('videos').insert({ ...champs, auteur_id: utilisateurId });

    const { data, error } = await requete.select('id').single();

    if (error || !data) {
      setEnCours(false);
      setErreur(
        error?.code === '42501'
          ? 'Tu n’as pas l’autorisation d’enregistrer cette vidéo. Ton compte doit être actif.'
          : 'Enregistrement impossible. Vérifie la table videos et réessaie.'
      );
      return;
    }

    try {
      await revalidateVideosPubliees();
    } catch {
      // ISR 60 s reprendra le relais.
    }

    setEnCours(false);
    setValeurs((v) => ({ ...v, statut }));
    setMessage(statut === 'publie' ? 'Vidéo publiée.' : 'Brouillon enregistré.');
    router.refresh();

    if (!videoInitial) {
      router.push(`/espace/videos/modifier/${data.id}`);
    }
  }

  return (
    <form className="formulaire formulaire-video" onSubmit={(e) => e.preventDefault()} noValidate>
      <div className="grille-champs">
        <div className="champ">
          <label htmlFor="titre-video">Titre</label>
          <input
            id="titre-video"
            name="titre"
            type="text"
            maxLength={160}
            value={valeurs.titre}
            onChange={changer}
            required
          />
        </div>

        <div className="champ">
          <label htmlFor="categorie-video">Catégorie</label>
          <select id="categorie-video" name="categorie" value={valeurs.categorie} onChange={changer} required>
            <option value="">Choisissez une catégorie</option>
            {RUBRIQUES.map((r) => (
              <option key={r.slug} value={r.nom}>{r.nom}</option>
            ))}
          </select>
        </div>

        <div className="champ champ-large">
          <label htmlFor="video-url">Lien de la vidéo (https)</label>
          <input
            id="video-url"
            name="video_url"
            type="url"
            inputMode="url"
            placeholder="https://www.youtube.com/watch?v=… ou https://www.facebook.com/…"
            value={valeurs.video_url}
            onChange={changer}
            required
          />
          <p className="aide">
            YouTube, Facebook, Vimeo ou autre lien externe. Fournisseur détecté : <strong>{nomProvider}</strong>.
            {!videoUrlNormalisee && valeurs.video_url ? ' Lien https invalide.' : ''}
          </p>
        </div>

        <div className="champ champ-large">
          <label htmlFor="commentaire-video">Commentaire / description</label>
          <textarea
            id="commentaire-video"
            name="commentaire"
            rows={5}
            maxLength={1000}
            value={valeurs.commentaire}
            onChange={changer}
            required
          />
          <p className="aide">Explique la vidéo en quelques phrases. Source et droits de diffusion : à indiquer si utile.</p>
        </div>
      </div>

      {erreur && <p className="erreur" role="alert">{erreur}</p>}
      {message && <p className="info" role="status">{message}</p>}

      <div className="actions-video">
        <button type="button" className="btn-principal" disabled={enCours} onClick={() => sauvegarder(true)}>
          {enCours ? 'Enregistrement…' : valeurs.statut === 'publie' ? 'Mettre à jour et publier' : 'Publier la vidéo'}
        </button>
        <button type="button" className="btn-secondaire" disabled={enCours} onClick={() => sauvegarder(false)}>
          Enregistrer en brouillon
        </button>
        <Link href="/espace/videos" className="btn-secondaire btn-lien">Annuler</Link>
      </div>
    </form>
  );
}
