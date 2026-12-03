// Outils communs aux exercices de 3e primaire (nombres jusqu'à 1 000 ; × et : jusqu'à 100).
// Réponses : un nombre tapé au clavier (« 347 », « 1 000 », « 1.000 », « 347 élèves »), ou une proposition touchée.
import { melanger, lireNombre } from '../../outils.js';
import { enLettres, espacer } from '../../lettres.js';

export const LIMITE = 1000; // référentiel P3, p. 58-62 : nombres jusqu'à 1 000
export const nom = (n) => enLettres(n);
export const esp = (n) => espacer(n);
export { dessin, choixDessin, situation } from '../p1/commun.js';

export function estJuste(q, r) {
  if (q.choix) return String(r ?? '').trim() === String(q.bonne);
  if (q.texte) return String(r ?? '').trim().toLowerCase().replace(/\s+/g, ' ') === String(q.bonne).toLowerCase();
  const v = lireNombre(r);
  return v !== null && !Number.isNaN(v) && v === lireNombre(q.bonne);
}

// Propositions : la bonne + des voisins plausibles (uniques, entre min et max), mélangées ; écrites avec espace des milliers.
export function propositions(rnd, bonne, candidats, { n = 4, min = 0, max = LIMITE } = {}) {
  const autres = [...new Set(candidats.filter((c) => c !== bonne && Number.isInteger(c) && c >= min && c <= max))];
  return melanger([bonne, ...melanger(autres, rnd).slice(0, n - 1)], rnd).map(esp);
}
// « 3 centaines, 4 dizaines et 7 unités » (les rangs à 0 sont dits « 0 dizaine »).
export const CDU = (n) => {
  const c = Math.floor(n / 100), d = Math.floor(n / 10) % 10, u = n % 10, p = (k, mot) => `${k} ${mot}${k > 1 ? 's' : ''}`;
  return `${p(c, 'centaine')}, ${p(d, 'dizaine')} et ${p(u, 'unité')}`;
};

// « de images » → « d'images », « de œufs » → « d'œufs ».
export const de = (mot) => (/^[aeiouéèêœ]/i.test(mot) ? `d'${mot}` : `de ${mot}`);
