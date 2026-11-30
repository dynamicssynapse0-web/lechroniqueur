// Normalise un numéro camerounais au format international E.164 (+237...).
// Accepte par exemple : 676978878, +237676978878, +237 67 69 78 878.
export function normaliserTelephone(saisie) {
  if (typeof saisie !== 'string') return null;

  let chiffres = saisie.replace(/[\s.\-()]/g, '');
  if (chiffres.startsWith('+')) chiffres = chiffres.slice(1);
  if (chiffres.startsWith('237')) chiffres = chiffres.slice(3);

  // Les numéros mobiles camerounais ont 9 chiffres après l'indicatif du pays.
  if (!/^[6-9]\d{8}$/.test(chiffres)) return null;
  return `+237${chiffres}`;
}

// L'API WhatsApp attend une destination E.164 avec le signe « + ».
// Sans le « + », Meta prépend l'indicatif du numéro Business (ex. +237237...)
// et le message part vers un mauvais numéro.
export function telephoneWhatsapp(e164) {
  return typeof e164 === 'string' && /^\+[1-9]\d{7,14}$/.test(e164) ? e164 : '';
}
