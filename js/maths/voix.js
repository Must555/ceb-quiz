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
    .replace(/<div class="ex-dessin">[\s\S]*?<!--\/ex-->/g, ' ') // dessin d'un exemple : on lit l'exemple, pas le dessin
    .replace(/<(svg|noscript)[\s\S]*?<\/\1>/g, ' ')
    // Le texte barré (la mauvaise réponse d'un piège) est lu : sans lui, la phrase n'a plus de sens. Une comparaison ou
    // une égalité barrée sans « pas » devant (« 8 < 3 » barré) est dite fausse, sinon l'oreille entend une règle.
    .replace(/(\b(?:pas|ne|n'|non)\b[^<]{0,25})?<s>([\s\S]*?)<\/s>/g, (m, avant, x) => (avant || !/&lt;|&gt;|[<>=]/.test(x) ? m : `${x}, c'est faux, `))
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;|\u00a0|\u202f/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    // ✓ et ✗ dans une phrase (énigmes : « un indice donne un ✗ ») ; ailleurs ce sont des marques, tues.
    .replace(/\b(?:un|une)\s*[✗✖]/gi, 'une croix').replace(/\b(?:un|une)\s*[✓✔]/gi, 'une coche')
    .replace(/\b(a|déjà)\s+(\d+|deux|trois|quatre)\s*[✗✖]/g, '$1 $2 croix').replace(/(?<!\p{L})(deux|trois|quatre|les|des|ses)\s*[✗✖]/gu, '$1 croix')
    .replace(/\bmets\s*[✗✖]/g, 'mets une croix').replace(/\bmets\s*[✓✔]/g, 'mets une coche').replace(/\best\s*[✓✔]/g, 'est cochée')
    .replace(/[\p{Extended_Pictographic}✔✖✓✗️]/gu, ' ')
    .replace(/(\d)[\s  ](?=\d{3}\b)/g, '$1')
    .replace(/\b(\d+) D\b/g, (m, n) => `${n} dizaine${n > 1 ? 's' : ''}`)
    .replace(/\b(\d+) U\b/g, (m, n) => `${n} unité${n > 1 ? 's' : ''}`)
    .replace(/≠/g, " n'est pas égal à ")
    // « ≈ » : le signe seul (« ≈ : se lit environ ») est nommé ; entre deux nombres, « c'est environ ».
    .replace(/(^|[.;]\s*)≈\s*:/g, '$1le signe environ :').replace(/\s*≈\s*/g, ", c'est environ ")
    .replace(/(\d|…|\?)\s*<\s*(?=\d|…|\?)/g, '$1 est plus petit que ')
    .replace(/(\d|…|\?)\s*>\s*(?=\d|…|\?)/g, '$1 est plus grand que ')
    .replace(/(\d|…)\s*\+\s*(?=\d|…)/g, '$1 plus ')
    .replace(/(\d|…)\s*[−-]\s*(?=\d|…)/g, '$1 moins ')
    .replace(/(\d|…)\s*×\s*(?=\d|…)/g, '$1 fois ')
    // « : » est une division seulement devant un nombre suivi de « = », « ) », « → » ou d'une fin de phrase
    // (« 72 : 9 = 8 », « Calculer 72 : 9. ») ; « Table de 2 : 2, 4, 6 », « de 10 à 15 : 5 », « J'ajoute 100 : 1 556. »
    // ou « les décompositions de 100 : 100 = 25 + 75 » restent des deux-points.
    .replace(/(?<!(?:^|\P{L})(?:à|de|pas|ajoute|enlève|retire|Décomposer)\s+[\d,]*)(\d|…)\s+:\s+(?=(?:…|\d+(?:,\d+)?)\s*(?:=|\)|→|\.(?!\d)|$))/gu, '$1 divisé par ')
    .replace(/(\d|…)\s*=\s*(?=\d|…)/g, '$1 égale ')
    // Un signe seul : « = veut dire… » → « le signe égal veut dire… » ; sinon dit en mots (« 4 cm × 50 = 200 cm »).
    .replace(/(^|[.;:(«]\s*|\bque\s+)([=+×−])(?=\s+(?:veut dire|se lit|se dit)\b)/g, (m, a, x) => `${a}le signe ${{ '=': 'égal', '+': 'plus', '×': 'fois', '−': 'moins' }[x]}`)
    .replace(/\s=\s/g, ' égale ').replace(/\s×\s?/g, ' fois ').replace(/(\s|\()\+(?=\s|\))/g, '$1plus').replace(/(\s|\()−(?=\s|\))/g, '$1moins')
    // « … » est un nombre à trouver à côté d'un signe (« 6 + … = 11 ») ; à la fin d'une liste (« 2, 4, 6… ») : une pause.
    .replace(/…(?=\s*(?:plus|moins|fois|divisé par|égale|n'est pas égal à)\b)|(?<=\b(?:plus|moins|fois|par|égale|à)\s*)…/g, ' combien ')
    .replace(/↔/g, ' correspond à ')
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

// Chaque fichier commence par ~1,5 s de silence : un haut-parleur ou un casque en veille met un instant à se réveiller
// et mangeait la première lettre (au premier clic sur une page). Une fois le son réveillé (un fichier a joué il y a
// moins de 30 s), on saute ce silence : il ne reste qu'environ 0,3 s avant la voix.
const SAUT = 1.25, EVEIL_MS = 30000;
let sonEveille = 0; // dernier moment où un fichier jouait
// Joue un enregistrement ; si le fichier ne charge pas, repli (voix de l'appareil).
export function jouer(url, bouton, repli) {
  const eveille = (lecteur && !lecteur.paused) || Date.now() - sonEveille < EVEIL_MS;
  taire();
  document.querySelectorAll('.btn-voix[aria-pressed="true"]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
  const a = new Audio(eveille ? `${url}#t=${SAUT}` : url);
  if (eveille) a.addEventListener('loadedmetadata', () => { if (a.currentTime < SAUT && a.duration > SAUT + 1) a.currentTime = SAUT; }, { once: true });
  lecteur = a;
  bouton?.setAttribute('aria-pressed', 'true');
  const vivant = () => { sonEveille = Date.now(); };
  a.addEventListener('playing', vivant); a.addEventListener('timeupdate', vivant);
  const fin = () => { vivant(); if (lecteur === a) lecteur = null; bouton?.setAttribute('aria-pressed', 'false'); };
  a.onended = fin;
  a.onerror = () => { fin(); repli?.(); };
  a.play().catch(() => { fin(); repli?.(); });
}
