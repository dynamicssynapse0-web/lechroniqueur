/**
 * Compresse et redimensionne une image AVANT l'envoi vers Supabase Storage.
 * Réduit drastiquement le poids stocké et la bande passante utilisée.
 *
 * @param {File} file - Fichier image original
 * @param {Object} options
 * @param {number} options.maxWidth - Largeur max en px
 * @param {number} options.maxHeight - Hauteur max en px
 * @param {number} options.quality - Qualité JPEG/WEBP (0 à 1)
 * @returns {Promise<File>} Fichier compressé prêt à uploader
 */
export function redimensionnerImage(file, { maxWidth = 1200, maxHeight = 1200, quality = 0.75 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      resolve(file);
      return;
    }

    const img = new Image();
    img.src = URL.createObjectURL(file);

    img.onload = () => {
      let { width, height } = img;

      // Calcul des nouvelles dimensions en conservant le ratio
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      if (height > maxHeight) {
        width = Math.round((width * maxHeight) / height);
        height = maxHeight;
      }

      // Si l'image est déjà plus petite, on ne l'agrandit pas
      if (width >= img.width && height >= img.height) {
        URL.revokeObjectURL(img.src);
        resolve(file);
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          const nom = file.name.replace(/\.[^/.]+$/, '') + '.jpg';
          const compresse = new File([blob], nom, {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
          URL.revokeObjectURL(img.src);
          resolve(compresse);
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      reject(new Error('Impossible de lire l\'image'));
    };
  });
}

/**
 * Génère une miniature compressée d'une image.
 * @param {File} file
 * @param {Object} options
 * @returns {Promise<File>}
 */
export function genererMiniature(file, { maxWidth = 400, maxHeight = 400, quality = 0.6 } = {}) {
  return redimensionnerImage(file, { maxWidth, maxHeight, quality });
}

/**
 * Prépare un fichier pour l'upload : retourne l'original compressé + une miniature.
 * @param {File} file
 * @param {string} type - 'couverture' | 'photo' | 'logo' | 'template'
 * @returns {Promise<{ original: File, miniature: File }>}
 */
export async function preparerImage(file, type = 'couverture') {
  const presets = {
    couverture: { maxWidth: 1400, maxHeight: 900, quality: 0.7 },
    miniature: { maxWidth: 400, maxHeight: 260, quality: 0.55 },
    photo: { maxWidth: 800, maxHeight: 800, quality: 0.7 },
    logo: { maxWidth: 400, maxHeight: 400, quality: 0.8 },
    template: { maxWidth: 900, maxHeight: 600, quality: 0.75 },
  };

  const p = presets[type] || presets.couverture;

  const original = await redimensionnerImage(file, p);
  const miniature = await genererMiniature(file, p);

  return { original, miniature };
}
