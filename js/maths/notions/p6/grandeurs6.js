// Outils communs des grandeurs de 6e primaire : toutes les unités (longueurs, masses, capacités ; aires du km² au mm² et
// mesures agraires ha, a, ca ; volumes du m³ au mm³). Une mesure est un entier dans la plus petite unité de sa grandeur
// (mm, mg, ml, mm², mm³) : jamais de virgule flottante.
import { espacer } from '../../lettres.js';
import { lireNombre } from '../../outils.js';
export { frac, lireFraction, simplifier, pgcd, pl, euros } from '../p4/grandeurs.js';
export { hm, lireHeure, lireDuree, duree } from '../p5/grandeurs5.js';

// Exposant de 10 de chaque unité par rapport à la plus petite de sa grandeur.
export const U6 = {
  longueur: { km: 6, hm: 5, dam: 4, m: 3, dm: 2, cm: 1, mm: 0 },
  masse: { t: 9, kg: 6, hg: 5, dag: 4, g: 3, dg: 2, cg: 1, mg: 0 },
  capacite: { hl: 5, dal: 4, l: 3, dl: 2, cl: 1, ml: 0 },
  aire: { 'km²': 12, 'hm²': 10, 'dam²': 8, 'm²': 6, 'dm²': 4, 'cm²': 2, 'mm²': 0, ha: 10, a: 8, ca: 6 },
  volume: { 'm³': 9, 'dm³': 6, 'cm³': 3, 'mm³': 0 },
};
export const grandeur6 = (u) => Object.keys(U6).find((g) => u in U6[g]);
export const exp6 = (u) => U6[grandeur6(u)][u];

// v (entier, en plus petite unité) écrit dans l'unité u : « 2,5 dm³ », « 23 500 m² ».
export function nombreEn6(v, u) {
  const k = exp6(u), ent = Math.floor(v / 10 ** k), dec = k ? String(v % 10 ** k).padStart(k, '0').replace(/0+$/, '') : '';
  return espacer(ent) + (dec ? `,${dec}` : '');
}
export const mesure6 = (v, u) => `${nombreEn6(v, u)} ${u}`;

// Unité tapée après le nombre (« 12 cm2 », « 12 cm 3 », « 4 ha ») ; null s'il n'y en a pas.
const ecrite = (r) => String(r ?? '').trim().replace(/\s*(km|hm|dam|m|dm|cm|mm)\s*2$/i, '$1²').replace(/\s*(m|dm|cm|mm)\s*3$/i, '$1³').match(/[\d\s,.]\s*([a-zA-Z²³]+)\.?$/)?.[1];
// La réponse vaut-elle v (en plus petite unité), écrite dans l'unité u ? Une autre unité tapée est refusée.
export function egalEn6(reponse, v, u) {
  const tapee = ecrite(reponse);
  if (tapee && grandeur6(tapee) && tapee !== u) return false;
  let t = String(reponse ?? '').trim().replace(/\s*[a-zA-Z²³]+\s*[23]?\.?$/, '').trim();
  if (!nombreEn6(v, u).includes(',') && /^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); // « 2.500 » : point des milliers
  const k = exp6(u), r = lireNombre(t, Math.min(k, 12));
  if (r === null || Number.isNaN(r)) return false;
  return r === v;
}
