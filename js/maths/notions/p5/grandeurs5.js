// Outils communs des grandeurs de 5e primaire : toutes les unités avec préfixes (kilo… milli), les aires
// (m², dm², cm², mm²), les mesures en nombres entiers dans la plus petite unité (jamais de virgule flottante).
import { espacer } from '../../lettres.js';
import { lireNombre } from '../../outils.js';
export { euros, egalEuros, frac, lireFraction, simplifier, pgcd, pl } from '../p4/grandeurs.js';

// Exposant de 10 par rapport à la plus petite unité de la grandeur.
export const UNITES5 = {
  longueur: { km: 6, hm: 5, dam: 4, m: 3, dm: 2, cm: 1, mm: 0 },
  masse: { kg: 6, hg: 5, dag: 4, g: 3, dg: 2, cg: 1, mg: 0 },
  capacite: { hl: 5, dal: 4, l: 3, dl: 2, cl: 1, ml: 0 },
  aire: { 'm²': 6, 'dm²': 4, 'cm²': 2, 'mm²': 0 },
};
export const grandeur5 = (u) => Object.keys(UNITES5).find((g) => u in UNITES5[g]);
const exp = (u) => UNITES5[grandeur5(u)][u];

// v (entier, en plus petite unité) écrit dans l'unité u : « 2,5 kg », « 300 cm² ».
export function nombreEn5(v, u) {
  const k = exp(u), ent = Math.floor(v / 10 ** k), dec = String(v % 10 ** k).padStart(k, '0').replace(/0+$/, '');
  return espacer(ent) + (dec ? `,${dec}` : '');
}
export const mesure5 = (v, u) => `${nombreEn5(v, u)} ${u}`;
// Combien de chiffres après la virgule pour écrire v en u (0 si entier).
export const decimalesEn = (v, u) => (nombreEn5(v, u).split(',')[1] ?? '').length;

// « 12 cm2 », « 12 cm 2 » → « 12 cm² » ; une unité tapée doit être celle demandée.
const uniteTapee = (r) => String(r ?? '').trim().replace(/\s*([kh]?m|dam|dm|cm|mm)\s*2$/i, '$1²').match(/[\d\s,.]\s*([a-zA-Z²]+)\.?$/)?.[1]?.toLowerCase();
export function egalEn5(reponse, v, u) {
  const tapee = uniteTapee(reponse);
  if (tapee && grandeur5(tapee) && tapee !== u) return false;
  let t = String(reponse ?? '').trim().replace(/\s*(mm|cm|dm|m)\s*2$/i, ' $1²');
  const k = exp(u), attendue = nombreEn5(v, u);
  if (!attendue.includes(',') && /^\d{1,3}(\.\d{3})+(\s|$)/.test(t)) t = t.replace(/\./g, ''); // « 2.500 » : point des milliers (habitude belge)
  const r = lireNombre(t, 6);
  if (r === null || Number.isNaN(r)) return false;
  return r * 10 ** k === v * 1e6;
}

// Durées et heures en minutes depuis minuit : 585 → « 9 h 45 ».
export const hm = (t) => `${Math.floor(t / 60) % 24} h ${String(t % 60).padStart(2, '0')}`;
// « 9 h 45 », « 9h45 », « 9:45 », « 9 h » → minutes depuis minuit.
export function lireHeure(r) {
  const m = String(r ?? '').trim().toLowerCase().match(/^(\d{1,2})\s*(?:h\.?|:|\.|heures?)\s*(\d{1,2})?\s*(?:min)?\.?$/); // « 9 h 45 », « 9h45 », « 9:45 », « 9.45 », « 9 h. 45 »
  if (!m) return null;
  const h = Number(m[1]), mi = Number(m[2] ?? 0);
  return h < 24 && mi < 60 ? h * 60 + mi : null;
}
// « 35 min », « 35 », « 1 h » (= 60), « 1 h 05 » → minutes.
export function lireDuree(r) {
  const t = String(r ?? '').trim().toLowerCase();
  const h = t.match(/^(\d+)\s*h(?:eures?)?\s*(\d+)?\s*(?:min(?:utes?)?)?\.?$/);
  if (h) return Number(h[1]) * 60 + Number(h[2] ?? 0);
  return lireNombre(t);
}
// Une unité tapée après le nombre doit être une de celles attendues (« 18 cm² » refusé pour des m²).
export function uniteOk(r, attendues) {
  const u = String(r ?? '').trim().replace(/\s*(mm|cm|dm|m)\s*2$/i, ' $1²').match(/\d\s*([a-zA-Zéèûà²³-]+(?:\s[a-zéè-]+)?)\.?$/)?.[1]?.toLowerCase();
  const connue = /^(km|hm|dam|m|dm|cm|mm|m²|dm²|cm²|mm²|kg|hg|dag|g|dg|cg|mg|hl|dal|l|dl|cl|ml|h|heures?|min|minutes?|jours?|demi-journées?|semaines?|mois|ans?)$/.test(u ?? '');
  return !u || !connue || attendues.some((a) => u === a || u.startsWith(a)); // un mot inconnu (« billes ») ne gêne pas
}
export const duree = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')} min` : ''}` : `${m} min`);
