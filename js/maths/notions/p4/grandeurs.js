// Outils communs des grandeurs de 4e primaire : unités et conversions (nombres entiers dans la plus petite unité,
// jamais de nombre à virgule flottante), écriture des mesures, lecture des réponses avec virgule.
import { espacer } from '../../lettres.js';
import { lireNombre } from '../../outils.js';

// Unités : exposant de 10 par rapport à la plus petite unité de la grandeur.
export const UNITES = {
  longueur: { km: 6, hm: 5, dam: 4, m: 3, dm: 2, cm: 1, mm: 0 },
  capacite: { l: 3, dl: 2, cl: 1, ml: 0 },
  masse: { kg: 6, g: 3, mg: 0 },
};
export const grandeurDe = (u) => Object.keys(UNITES).find((g) => u in UNITES[g]);
const exp = (u) => UNITES[grandeurDe(u)][u];

// v (entier, en plus petite unité) écrit dans l'unité u : « 2,5 km », « 300 cm », « 1 250 m ».
export function nombreEn(v, u) {
  const k = exp(u);
  const ent = Math.floor(v / 10 ** k), dec = String(v % 10 ** k).padStart(k, '0').replace(/0+$/, '');
  return espacer(ent) + (dec ? `,${dec}` : '');
}
export const mesure = (v, u) => `${nombreEn(v, u)} ${u}`;
// La réponse tapée vaut-elle v exprimé en u ? (accepte « 2,5 », « 2.5 », « 2,50 », « 2,5 km »)
// Une unité tapée doit être celle qui est demandée : « 3,5 cm » est refusé pour « … m ».
export function egalEn(reponse, v, u) {
  const tapee = String(reponse ?? '').trim().match(/[\d\s,.]\s*([a-zA-Z]+)\.?$/)?.[1]?.toLowerCase();
  if (tapee && grandeurDe(tapee) && tapee !== u) return false;
  const k = exp(u), r = lireNombre(reponse, 3);
  if (r === null || Number.isNaN(r)) return false;
  return r * 10 ** k === v * 1000;
}
// Mesure complexe : « 2 m 35 cm » (deux unités qui se suivent dans la liste donnée).
export function complexe(v, u1, u2) {
  const k1 = exp(u1), k2 = exp(u2), a = Math.floor(v / 10 ** k1), b = (v % 10 ** k1) / 10 ** k2;
  return `${espacer(a)} ${u1} ${espacer(b)} ${u2}`;
}

// Euros en centimes : 150 → « 1,50 € ».
export const euros = (c) => `${espacer(Math.floor(c / 100))}${c % 100 ? `,${String(c % 100).padStart(2, '0')}` : ''}\u00a0€`;
// Accepte aussi l'écriture courante « 9 € 25 » / « 9 euros 25 ».
export const egalEuros = (reponse, c) => { const r = lireNombre(String(reponse ?? '').trim().replace(/^(\d+)\s*(?:€|euros?)\s*(\d{2})$/i, '$1,$2'), 2); return r !== null && !Number.isNaN(r) && r === c; };

// Fractions : pgcd, simplification, lecture « 3/4 ».
export const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
export const simplifier = (n, d) => { const g = pgcd(n, d); return [n / g, d / g]; };
export function lireFraction(reponse) {
  const m = String(reponse ?? '').replace(/\s/g, '').match(/^(\d+)\/(\d+)(?:[^\d/].*)?$/); // « 3/4 », « 3/4 m », « 3/4 de mètre »
  if (!m || Number(m[2]) === 0) return null;
  return [Number(m[1]), Number(m[2])];
}
// HTML d'une fraction écrite en colonne.
export const frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
// « 12 cm2 » tapé sans exposant : on le lit comme « 12 cm² ».
export const carre = (reponse) => String(reponse ?? '').replace(/(mm|cm|dm|m|km)2\s*$/i, '$1²');
// Pluriel simple : pl(1, 'part') → « 1 part », pl(3, 'part') → « 3 parts ».
export const pl = (n, mot, plur = `${mot}s`) => `${n} ${n > 1 ? plur : mot}`;
