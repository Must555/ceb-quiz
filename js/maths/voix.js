// Lecture à voix haute dans Mission Maths (bouton 🔊), avec la voix de l'appareil (module de Mission CEB).
// Les signes mathématiques sont dits en mots : « 8 + 5 = 13 » → « 8 plus 5 égale 13 ».
import { parler, taire as taireVoix, voixDisponible } from '../app/confort.js';

export { voixDisponible };

// Fichiers enregistrés (Azure, voix Vivienne) pour les textes fixes des leçons ; la voix de l'appareil sert de repli.
let lecteur = null;
function arreterFichier() { if (lecteur) { lecteur.onended = lecteur.onerror = null; lecteur.pause(); lecteur = null; } }
export function taire() { arreterFichier(); taireVoix(); }
// Empreinte d'un texte (FNV-1a 32 bits) : la même que scripts/maths-audio-textes.py. Un fichier n'est joué que si le
// texte affiché est exactement celui qui a été enregistré.
export function empreinte(s) {
  let h = 0x811c9dc5;
  for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}

// HTML → texte à prononcer.
export function aDire(html) {
  return String(html ?? '')
    .replace(/<(svg|noscript)[\s\S]*?<\/\1>/g, ' ')
    // Le texte barré (la mauvaise réponse d'un piège) est lu : sans lui, la phrase n'a plus de sens.
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;|\u00a0|\u202f/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/[\p{Extended_Pictographic}✔✖✓✗️]/gu, ' ')
    .replace(/(\d)[\s  ](?=\d{3}\b)/g, '$1')
    .replace(/\b(\d+) D\b/g, (m, n) => `${n} dizaine${n > 1 ? 's' : ''}`)
    .replace(/\b(\d+) U\b/g, (m, n) => `${n} unité${n > 1 ? 's' : ''}`)
    .replace(/≠/g, " n'est pas égal à ")
    .replace(/(\d|…|\?)\s*<\s*(?=\d|…|\?)/g, '$1 est plus petit que ')
    .replace(/(\d|…|\?)\s*>\s*(?=\d|…|\?)/g, '$1 est plus grand que ')
    .replace(/(\d|…)\s*\+\s*(?=\d|…)/g, '$1 plus ')
    .replace(/(\d|…)\s*[−-]\s*(?=\d|…)/g, '$1 moins ')
    .replace(/(\d|…)\s*×\s*(?=\d|…)/g, '$1 fois ')
    .replace(/(\d|…)\s+:\s+(?=\d|…)/g, '$1 divisé par ')
    .replace(/(\d|…)\s*=\s*(?=\d|…)/g, '$1 égale ')
    .replace(/…/g, ' combien ')
    .replace(/→/g, ', ')
    .replace(/\s\/\s/g, ' ou ') // « rouge / pas rouge » → « rouge ou pas rouge »
    .replace(/\s+/g, ' ').trim();
}

// Bouton 🔊 : lit le texte rendu par lire() ; un second appui arrête la lecture.
// fichier (facultatif) : texte → adresse d'un enregistrement de ce texte, ou null.
export function boutonVoix(lire, { etiquette = 'Écouter', fichier = null } = {}) {
  if (!voixDisponible()) return null;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn-voix';
  b.innerHTML = `<span aria-hidden="true">🔊</span><span class="sr">${etiquette}</span>`;
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', async () => {
    if (b.getAttribute('aria-pressed') === 'true') { taire(); b.setAttribute('aria-pressed', 'false'); return; }
    const texte = lire(), url = fichier ? await fichier(texte) : null;
    if (url) jouer(url, b, () => dire(texte, b)); else dire(texte, b);
  });
  return b;
}

// Lit un texte ; le bouton (facultatif) reste « enfoncé » pendant la lecture.
export function dire(texte, bouton) {
  arreterFichier();
  document.querySelectorAll('.btn-voix[aria-pressed="true"]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
  bouton?.setAttribute('aria-pressed', 'true');
  parler(texte, { onFin: () => bouton?.setAttribute('aria-pressed', 'false') });
}

// Joue un enregistrement ; si le fichier ne charge pas, repli (voix de l'appareil).
export function jouer(url, bouton, repli) {
  taire();
  document.querySelectorAll('.btn-voix[aria-pressed="true"]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
  const a = new Audio(url);
  lecteur = a;
  bouton?.setAttribute('aria-pressed', 'true');
  const fin = () => { if (lecteur === a) lecteur = null; bouton?.setAttribute('aria-pressed', 'false'); };
  a.onended = fin;
  a.onerror = () => { fin(); repli?.(); };
  a.play().catch(() => { fin(); repli?.(); });
}
