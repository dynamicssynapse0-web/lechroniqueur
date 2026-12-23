import { creerClientPublic } from '../../lib/supabase/public';
import { urlTemplateImage } from '../../lib/templates';

export const metadata = {
  title: 'Animations du chroniqueur',
  alternates: { canonical: '/template-animation' },
};

export const revalidate = 60;

export default async function TemplateAnimationPublique() {
  const supabase = creerClientPublic();

  const { data: templates } = await supabase
    .from('template_chroniqueur')
    .select('id, titre, texte, image_path, created_at')
    .eq('publie', true)
    .order('created_at', { ascending: false });

  const liste = templates ?? [];

  return (
    <section id="template-animation" className="template-animation-page">
      <header className="template-animation-header">
        <h1>Animations du chroniqueur</h1>
        <p className="template-animation-chapo">
          Le flux des animations publiées par la rédaction.
        </p>
      </header>

      {liste.length === 0 ? (
        <p className="vide">Aucune animation publiée pour le moment.</p>
      ) : (
        <div className="stream-templates-publique">
          {liste.map((t) => (
            <div
              key={t.id}
              className="carte-template-publique"
              style={{ animationDelay: `${liste.indexOf(t) * 0.15}s` }}
            >
              <img
                src={urlTemplateImage(t.image_path)}
                alt={t.titre}
                className="carte-template-publique-image"
                loading="lazy"
              />
              <div className="carte-template-publique-contenu">
                <h2>{t.titre}</h2>
                <p>{t.texte}</p>
                <time className="carte-template-publique-date">
                  {new Date(t.created_at).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </time>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
