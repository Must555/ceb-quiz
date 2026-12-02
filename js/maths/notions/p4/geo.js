// Outils communs de la géométrie et des données de 4e primaire : dessin centré, propositions en dessins,
// situations de tous les jours (choix + « pourquoi »), réponse juste (proposition, nombre ou case « C4 »).
import { lireNombre } from '../../outils.js';
import { elider } from '../../contextes.js';
import { lireCase } from '../../dessins-geo4.js';

export const dessin = (...h) => `<span class="dessin">${h.join('')}</span>`;
export const choixDessin = (v, html) => ({ v: String(v), html });
export const pl = (n, mot, plur = `${mot}s`) => `${n} ${n > 1 ? plur : mot}`;
export const maj = (s) => s[0].toUpperCase() + s.slice(1);

// Situation de tous les jours, sans calcul : histoire + question, réponse choisie, « pourquoi » montré ensuite.
export function situation({ id, histoire = '', question, choix, bonne, pourquoi, ...autres }) {
  [histoire, question, pourquoi] = [histoire, question, pourquoi].map(elider);
  return { type: 'situation', id, enonce: `${histoire ? `<span class="histoire">${histoire}</span> ` : ''}<b>${question}</b>`, choix, bonne, pourquoi, ...autres };
}

export function estJuste(q, r) {
  if (q.choix) return String(r) === String(q.bonne);
  if (q.case) { const a = lireCase(r), b = lireCase(q.bonne); return !!a && a[0] === b[0] && a[1] === b[1]; }
  // « aucun », « zéro » valent 0 ; « × 3 », « x3 », « fois 3 » valent 3.
  const t = String(r ?? '').trim().replace(/^(aucun|aucune|zéro|zero)\b.*$/i, '0').replace(/^(?:[×xX*]|fois)\s*/, '');
  return lireNombre(t) === Number(q.bonne);
}
