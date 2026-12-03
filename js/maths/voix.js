// Lecture à voix haute dans Mission Maths (bouton 🔊), avec la voix de l'appareil (module de Mission CEB).
// Les signes mathématiques sont dits en mots : « 8 + 5 = 13 » → « 8 plus 5 égale 13 ».
import { parler, taire, voixDisponible } from '../app/confort.js';

export { voixDisponible, taire };

// HTML → texte à prononcer.
export function aDire(html) {
  return String(html ?? '')
    .replace(/<(svg|noscript)[\s\S]*?<\/\1>/g, ' ')
    // Le texte barré (la mauvaise réponse d'un piège) est lu : sans lui, la phrase n'a plus de sens.
    .replace(/<[^>]+>/g, ' ')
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
    .replace(/\s+/g, ' ').trim();
}

// Bouton 🔊 : lit le texte rendu par lire() ; un second appui arrête la lecture.
export function boutonVoix(lire, { etiquette = 'Écouter' } = {}) {
  if (!voixDisponible()) return null;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn-voix';
  b.innerHTML = `<span aria-hidden="true">🔊</span><span class="sr">${etiquette}</span>`;
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') { taire(); return; }
    dire(lire(), b);
  });
  return b;
}

// Lit un texte ; le bouton (facultatif) reste « enfoncé » pendant la lecture.
export function dire(texte, bouton) {
  document.querySelectorAll('.btn-voix[aria-pressed="true"]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
  bouton?.setAttribute('aria-pressed', 'true');
  parler(texte, { onFin: () => bouton?.setAttribute('aria-pressed', 'false') });
}
