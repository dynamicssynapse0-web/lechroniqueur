export const FOURNISSEURS_VIDEO = [
  { id: 'youtube', nom: 'YouTube' },
  { id: 'facebook', nom: 'Facebook' },
  { id: 'vimeo', nom: 'Vimeo' },
  { id: 'autre', nom: 'Autre (lien externe)' },
];

const HOTES = {
  youtube: new Set([
    'youtube.com',
    'www.youtube.com',
    'm.youtube.com',
    'music.youtube.com',
    'youtu.be',
    'www.youtu.be',
    'youtube-nocookie.com',
    'www.youtube-nocookie.com',
  ]),
  facebook: new Set([
    'facebook.com',
    'www.facebook.com',
    'm.facebook.com',
    'fb.com',
    'www.fb.com',
    'fb.watch',
    'www.fb.watch',
  ]),
  vimeo: new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com']),
};

const ID_YOUTUBE = /^[A-Za-z0-9_-]{11}$/;
const ID_VIMEO = /^\d+$/;

function hoteSansWWW(hostname) {
  return hostname.replace(/^www\./, '');
}

export function normaliserVideoUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return null;

  try {
    const u = new URL(url.trim());
    if (u.protocol !== 'https:') return null;
    if (u.username || u.password) return null;
    if (!u.hostname || u.hostname.includes(' ')) return null;
    u.hash = '';
    return u.toString();
  } catch {
    return null;
  }
}

export function fournisseurVideo(url) {
  const normalise = normaliserVideoUrl(url);
  if (!normalise) return 'autre';

  const host = hoteSansWWW(new URL(normalise).hostname).toLowerCase();
  if (HOTES.youtube.has(host) || HOTES.youtube.has(`www.${host}`)) return 'youtube';
  if (HOTES.facebook.has(host) || HOTES.facebook.has(`www.${host}`)) return 'facebook';
  if (HOTES.vimeo.has(host) || HOTES.vimeo.has(`www.${host}`)) return 'vimeo';
  return 'autre';
}

function idYoutube(u) {
  const host = hoteSansWWW(u.hostname).toLowerCase();

  if (host === 'youtu.be') {
    const id = u.pathname.slice(1).split('/')[0];
    return ID_YOUTUBE.test(id) ? id : null;
  }

  if (u.searchParams.get('v') && ID_YOUTUBE.test(u.searchParams.get('v'))) {
    return u.searchParams.get('v');
  }

  const morceaux = u.pathname.split('/').filter(Boolean);
  const clefs = ['embed', 'shorts', 'live', 'v'];
  const index = morceaux.findIndex((m) => clefs.includes(m.toLowerCase()));
  if (index >= 0 && ID_YOUTUBE.test(morceaux[index + 1] ?? '')) return morceaux[index + 1];

  if (host === 'youtube-nocookie.com' && ID_YOUTUBE.test(morceaux[1] ?? '')) return morceaux[1];
  return null;
}

function idVimeo(u) {
  const morceaux = u.pathname.split('/').filter(Boolean);
  for (let i = morceaux.length - 1; i >= 0; i--) {
    if (ID_VIMEO.test(morceaux[i])) return morceaux[i];
  }
  return null;
}

export function construireEmbedVideo(url) {
  const externe = normaliserVideoUrl(url);
  if (!externe) return { provider: 'autre', embedUrl: null, externalUrl: null };

  const u = new URL(externe);
  const provider = fournisseurVideo(externe);

  if (provider === 'youtube') {
    const id = idYoutube(u);
    if (!id) return { provider, embedUrl: null, externalUrl: externe };
    return {
      provider,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`,
      externalUrl: `https://www.youtube.com/watch?v=${id}`,
    };
  }

  if (provider === 'facebook') {
    return {
      provider,
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(externe)}&show_text=false&autoplay=true`,
      externalUrl: externe,
    };
  }

  if (provider === 'vimeo') {
    const id = idVimeo(u);
    if (!id) return { provider, embedUrl: null, externalUrl: externe };
    return {
      provider,
      embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1`,
      externalUrl: externe,
    };
  }

  return { provider: 'autre', embedUrl: null, externalUrl: externe };
}

export function nomFournisseurVideo(provider) {
  return FOURNISSEURS_VIDEO.find((f) => f.id === provider)?.nom ?? 'Autre';
}
