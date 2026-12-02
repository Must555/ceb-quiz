// Outils communs aux exercices de 1re primaire (nombres jusqu'à 20, comptine jusqu'à 39).
// Réponses : un nombre tapé sur le pavé, ou une proposition touchée (texte ou dessin { v, html }).
import { lireNombre, melanger } from '../../outils.js';
import { OBJETS } from '../../dessins.js';

export const LIMITE = 20; // champ des nombres et des calculs en P1 (référentiel, p. 31-33)
export const COMPTINE = 39; // chaîne orale

export function estJuste(q, reponse) {
  if (q.choix) return String(reponse) === String(q.bonne);
  return lireNombre(reponse) === Number(q.bonne);
}

// Propositions : la bonne + des voisins plausibles (uniques, entre min et max), mélangées.
export function propositions(rnd, bonne, candidats, { n = 3, min = 0, max = LIMITE } = {}) {
  const autres = [...new Set(candidats.filter((c) => c !== bonne && c >= min && c <= max))];
  return melanger([bonne, ...melanger(autres, rnd).slice(0, n - 1)], rnd).map(String);
}

// Dessin centré dans un énoncé ou une explication.
export const dessin = (...h) => `<span class="dessin">${h.join('')}</span>`;
// Choix sous forme de dessins.
export const choixDessin = (v, html) => ({ v: String(v), html });

// Objets des collections et des histoires de P1.
export const COLLECTION = ['pomme', 'ballon', 'etoile', 'fleur', 'oeuf', 'carotte', 'cadeau', 'champignon', 'papillon', 'grenouille', 'livre', 'diamant'];
export const pl = (o, n) => (n === 1 ? OBJETS[o].s : OBJETS[o].p);
// « 3 pommes », « 1 œuf ».
export const qte = (n, o) => `${n} ${pl(o, n)}`;
// Article indéfini pluriel ou « de » + nom : « Combien de pommes ? »
export const dePl = (o) => `${/^[aeiouyhœé]/i.test(OBJETS[o].p) ? "d'" : 'de '}${OBJETS[o].p}`;
export const combienDe = (o) => `Combien ${dePl(o)}`;
