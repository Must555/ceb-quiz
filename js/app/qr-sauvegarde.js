// QR code de sauvegarde (application Mission CEB et « Mon profil » de Mission Maths).
// Le lien …/app/#import=<code> doit rester assez court pour un QR code lisible à l'écran par un téléphone :
// au plus 1 000 caractères (QR de version 22 au maximum, environ 113 modules de côté).
import { exporterPourQR } from './store.js';
import { qrSvg } from './qr.js';

export const LIEN_MAX = 1000;

const CONTENU = [
  'Ce QR code contient toute ta progression (sauf la liste des questions déjà vues).',
  'Ce QR code contient ton joueur, ton niveau, tes badges, ton coach et tes étoiles Mission Maths. Pour emporter aussi le détail de tes parties (jours, sessions), utilise plutôt « Copier mon code ».',
  'Ce QR code contient ton joueur, ton niveau, tes badges et tes étoiles Mission Maths. Ton historique Mission CEB est trop grand pour un QR code : pour l\'emporter aussi, utilise plutôt « Copier mon code ».',
];

// urlApp : adresse absolue de l'application (…/app/).
export async function blocQR(joueur, urlApp) {
  const base = `${urlApp}#import=`;
  const r = await exporterPourQR(joueur, LIEN_MAX - base.length);
  if (!r || !r.tient) return '<p class="mute-t">Le QR code n\'a pas pu être créé : utilise « Copier mon code ».</p>';
  return `<div class="qr-boite">${qrSvg(base + r.code, { niveau: 'L', titre: 'QR code de sauvegarde' })}</div>
<p class="qr-aide">Sur l'autre appareil, ouvre l'appareil photo et vise ce code : le lien ouvre Mission CEB et propose d'importer ta progression. Ne partage pas ce code.</p>
<p class="qr-aide">${CONTENU[r.palier]}</p>`;
}
