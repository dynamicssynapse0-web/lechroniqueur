export function urlTemplateImage(chemin) {
  if (!chemin) return null;
  const { NEXT_PUBLIC_SUPABASE_URL } = process.env;
  if (!NEXT_PUBLIC_SUPABASE_URL) return null;
  return `${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/templates_images/${chemin}`;
}
