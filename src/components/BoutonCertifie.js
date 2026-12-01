import Link from 'next/link';
import './bouton-certifie.css';

// Bouton « Certifié » : ouvre le profil public du journaliste.
export default function BoutonCertifie({ href, libelle = 'Certifié', className = '' }) {
  const classes = ['bouton-certifie', className].filter(Boolean).join(' ');
  const contenu = (
    <>
      <span className="bouton-certifie-icone" aria-hidden="true">✓</span>
      <span>{libelle}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes} aria-label="Journaliste certifié — voir le profil">
        {contenu}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} aria-label="Journaliste certifié">
      {contenu}
    </button>
  );
}
