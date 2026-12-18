import Link from 'next/link';
import { SITE_URL } from '../../lib/site-url';
import { creerClientAdmin } from '../../lib/supabase/admin';
import './devenir-partenaire.css';

export const revalidate = 60;

export const metadata = {
  title: 'Devenir partenaire - lechroniqueur',
  description:
    'Faites rayonner votre marque avec lechroniqueur : bannières publicitaires, articles sponsorisés, partenariat événementiel et annuel. Découvrez nos offres commerciales.',
  alternates: { canonical: '/devenir-partenaire' },
};

async function creerDemandePartenariat(formData) {
  'use server';

  const entreprise = formData.get('entreprise');
  const responsable = formData.get('responsable');
  const email = formData.get('email');
  const telephone = formData.get('telephone');
  const type = formData.get('type');
  const message = formData.get('message');

  if (!entreprise || !responsable || !email || !type || !message) {
    return { error: 'Tous les champs obligatoires doivent être remplis.' };
  }

  const supabase = creerClientAdmin();
  if (!supabase) {
    return { error: 'Le serveur n’est pas configuré pour recevoir les demandes.' };
  }

  const { error } = await supabase.from('demandes_partenariat').insert([
    {
      entreprise: String(entreprise),
      responsable: String(responsable),
      email: String(email),
      telephone: telephone ? String(telephone) : null,
      type: String(type),
      message: String(message),
      statut: 'nouveau',
      created_at: new Date().toISOString(),
    },
  ]);

  if (error) {
    console.error(error);
    return { error: 'Impossible d’enregistrer la demande. Réessayez plus tard.' };
  }

  return { success: true };
}

export default async function DevenirPartenaire() {
  const supabase = creerClientAdmin();

  // Récupère les sponsors actifs pour la section "Ils nous font confiance"
  let partenaires = [];
  if (supabase) {
    const { data } = await supabase
      .from('sponsors')
      .select('nom, logo_url, site_web')
      .eq('statut', 'actif')
      .order('nom', { ascending: true })
      .limit(20);
    partenaires = data ?? [];
  }

  return (
    <div className="devenir-partenaire">
      {/* Hero */}
      <header className="hero">
        <div className="conteneur hero-interne">
          <h1>Faites rayonner votre marque avec lechroniqueur</h1>
          <p className="chapeau">
            Le Chroniqueur accompagne les entreprises, les institutions et les
            organisations dans leur stratégie de visibilité et de
            communication. Grâce à une couverture éditoriale axée sur
            l’actualité, le sport et la culture, nous proposons des solutions
            de communication adaptées aux ambitions de nos partenaires.
          </p>
        </div>
      </header>

      <main className="conteneur">

        {/* Présentation */}
        <section aria-labelledby="presentation">
          <h2 id="presentation" className="titre-section">Pourquoi devenir partenaire ?</h2>
          <p>
            Le Chroniqueur est une plateforme de presse francophone où des
            journalistes et chroniqueurs vérifiés publient leurs articles en
            toute indépendance. En devenant partenaire, vous associez votre
            image à une information de qualité, vérifiée et lue par une
            audience engagée.
          </p>
        </section>

        {/* Offres commerciales */}
        <section aria-labelledby="offres">
          <h2 id="offres" className="titre-section">Nos offres commerciales</h2>
          <div className="grille-offres">
            <article className="carte-offre">
              <h3>Bannières publicitaires</h3>
              <p>
                Visibilité sur la page d’accueil, entre les articles et en
                bas de page. Plusieurs formats disponibles selon l’emplacement
                choisi.
              </p>
            </article>
            <article className="carte-offre">
              <h3>Articles sponsorisés</h3>
              <p>
                Présentation d’une entreprise, d’un produit ou d’un service
                dans un format éditorial clairement identifié comme contenu
                partenaire.
              </p>
            </article>
            <article className="carte-offre">
              <h3>Partenariat événementiel</h3>
              <p>
                Couverture médiatique d’un événement : reportage, interviews,
                galerie photos et diffusion sur nos réseaux sociaux.
              </p>
            </article>
            <article className="carte-offre">
              <h3>Partenariat annuel</h3>
              <p>
                Collaboration commerciale sur plusieurs mois avec présence
                régulière sur le site et dans nos publications.
              </p>
            </article>
          </div>
        </section>

        {/* Autres possibilités */}
        <section aria-labelledby="autres">
          <h2 id="autres" className="titre-section">Autres possibilités de collaboration</h2>
          <ul className="liste-autres">
            <li>Interviews de dirigeants.</li>
            <li>Reportages institutionnels.</li>
            <li>Capsules vidéo promotionnelles.</li>
            <li>Publications sur les réseaux sociaux.</li>
            <li>Sponsoring d’une rubrique sportive ou culturelle.</li>
          </ul>
          <p className="note-editoriale">
            <strong>Transparence éditoriale :</strong> les contenus sponsorisés
            sont systématiquement distingués des articles journalistiques
            indépendants. Ils portent la mention « Contenu partenaire » et ne
            font pas l’objet d’une relecture par la rédaction au-delà de la
            vérification factuelle d’usage.
          </p>
        </section>

        {/* Audience */}
        <section aria-labelledby="audience">
          <h2 id="audience" className="titre-section">Notre audience en chiffres</h2>
          <p className="note-stats">
            Les chiffres ci-dessous sont donnés à titre indicatif et sont
            actualisés régulièrement. Ils s’appuient sur Google Analytics 4 et
            les statistiques de nos réseaux sociaux.
          </p>
          <div className="grille-stats">
            <div className="carte-stat">
              <span className="chiffre">—</span>
              <span className="libelle">Visiteurs mensuels</span>
            </div>
            <div className="carte-stat">
              <span className="chiffre">—</span>
              <span className="libelle">Pages vues par mois</span>
            </div>
            <div className="carte-stat">
              <span className="chiffre">—</span>
              <span className="libelle">Abonnés Facebook</span>
            </div>
            <div className="carte-stat">
              <span className="chiffre">—</span>
              <span className="libelle">Vues vidéo</span>
            </div>
            <div className="carte-stat">
              <span className="chiffre">—</span>
              <span className="libelle">Articles publiés par mois</span>
            </div>
          </div>
          <p className="note-localisation">
            Répartition géographique des visiteurs : principalement Cameroun et
            diaspora francophone.
          </p>
        </section>

        {/* Partenaires */}
        <section aria-labelledby="partenaires">
          <h2 id="partenaires" className="titre-section">Ils nous font confiance</h2>
          <div className="grille-partenaires">
            {partenaires && partenaires.length > 0 ? (
              partenaires.map((p) => (
                <a
                  key={p.nom}
                  href={p.site_web || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="carte-partenaire"
                >
                  {p.logo_url ? (
                    <img src={p.logo_url} alt={p.nom} loading="lazy" />
                  ) : (
                    <span className="logo-placeholder">{p.nom}</span>
                  )}
                </a>
              ))
            ) : (
              <p className="aucun-partenaire">
                Aucun partenaire affiché pour le moment. Votre logo pourrait
                apparaître ici.
              </p>
            )}
          </div>
        </section>

        {/* Emplacements publicitaires */}
        <section aria-labelledby="emplacements">
          <h2 id="emplacements" className="titre-section">Nos emplacements publicitaires</h2>
          <table className="tableau-emplacements">
            <thead>
              <tr>
                <th>Emplacement</th>
                <th>Format</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Haut de page d’accueil</td>
                <td>Bannière horizontale</td>
              </tr>
              <tr>
                <td>Entre les articles</td>
                <td>Bannière publicitaire</td>
              </tr>
              <tr>
                <td>Barre latérale (sidebar)</td>
                <td>Format carré ou vertical</td>
              </tr>
              <tr>
                <td>Bas des articles</td>
                <td>Bannière partenaire</td>
              </tr>
              <tr>
                <td>Page d’accueil</td>
                <td>Article partenaire mis en avant</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Formulaire */}
        <section aria-labelledby="formulaire">
          <h2 id="formulaire" className="titre-section">Soumettre une demande de partenariat</h2>
          <FormulairePartenariat />
        </section>

      </main>
    </div>
  );
}

function FormulairePartenariat() {
  return (
    <form action={creerDemandePartenariat} className="formulaire-partenariat">
      <div className="champ">
        <label htmlFor="entreprise">Nom de l’entreprise *</label>
        <input type="text" id="entreprise" name="entreprise" required />
      </div>
      <div className="champ">
        <label htmlFor="responsable">Nom du responsable *</label>
        <input type="text" id="responsable" name="responsable" required />
      </div>
      <div className="champ">
        <label htmlFor="email">Adresse e-mail professionnelle *</label>
        <input type="email" id="email" name="email" required />
      </div>
      <div className="champ">
        <label htmlFor="telephone">Téléphone</label>
        <input type="tel" id="telephone" name="telephone" />
      </div>
      <div className="champ">
        <label htmlFor="type">Type de partenariat souhaité *</label>
        <select id="type" name="type" required>
          <option value="">Sélectionner</option>
          <option value="banniere">Bannières publicitaires</option>
          <option value="article">Article sponsorisé</option>
          <option value="evenementiel">Partenariat événementiel</option>
          <option value="annuel">Partenariat annuel</option>
          <option value="autre">Autre</option>
        </select>
      </div>
      <div className="champ champ-texte">
        <label htmlFor="message">Description de votre projet *</label>
        <textarea id="message" name="message" rows="5" required></textarea>
      </div>
      <button type="submit" className="btn-principal">
        Soumettre une demande de partenariat
      </button>
    </form>
  );
}
