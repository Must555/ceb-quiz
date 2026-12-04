// P6 · Grandeurs et mesures · « Les volumes : m³, dm³, cm³, mm³ »
// (référentiel FWB, 6e primaire, bloc 2.2, p. 98-99 : unités de volume m³, dm³, cm³, mm³ ; conversions ; choisir
// l'estimation la plus plausible pour le volume d'une boite ou un volume en litres). Mesures en mm³ entiers.
import { entre, choisir, melanger, sansDoublon, grand, choisirType, lireNombre } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { mesure6, nombreEn6, egalEn6 } from './grandeurs6.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'm³, dm³, cm³ : × 1 000, des nombres entiers', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Nombres décimaux, dm³ et litres', emoji: '1f680' },
  { nom: 'Défi', detail: 'mm³, m³ et litres, comparer, problèmes', emoji: '1f3c6' },
];
const E = { 'm³': 1e9, 'dm³': 1e6, 'cm³': 1e3, 'mm³': 1 };
const e = espacer;
// Volumes vraisemblables : [objet, nombre, bonne unité].
const OBJETS = [['un dé à jouer', 1, 'cm³'], ['un sac à dos d\'école', 20, 'dm³'], ['une boite à chaussures', 6, 'dm³'], ['une piscine de jardin', 15, 'm³'], ['un morceau de sucre', 3, 'cm³'], ['une salle de classe', 180, 'm³'], ['un frigo', 300, 'dm³']];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['convertir', 'convertir', 'unite', 'litres', 'probleme'], ['convertir', 'litres', 'unite', 'convertir', 'probleme', 'comparer'], ['convertir', 'comparer', 'litres', 'probleme', 'convertir']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'convertir') {
      const paires = niveau === 0 ? [['m³', 'dm³'], ['dm³', 'cm³'], ['cm³', 'dm³'], ['dm³', 'm³']] : niveau === 1 ? [['dm³', 'cm³'], ['cm³', 'dm³'], ['m³', 'dm³'], ['dm³', 'm³'], ['m³', 'cm³']] : [['cm³', 'mm³'], ['mm³', 'cm³'], ['m³', 'cm³'], ['cm³', 'm³'], ['dm³', 'mm³']];
      const [u1, u2] = choisir(rnd, paires);
      const v = niveau === 0 ? (E[u1] > E[u2] ? entre(rnd, 2, 40) * E[u1] : entre(rnd, 2, 40) * E[u2]) : choisir(rnd, [entre(rnd, 11, 99) * (E[u1] / 10), entre(rnd, 101, 999) * (E[u1] / 100), entre(rnd, 2, 30) * E[u1] + entre(rnd, 1, 9) * (E[u1] / 10), entre(rnd, 2, 900) * Math.max(E[u1], E[u2]) / 10]);
      const dec = (x) => (x.split(',')[1] ?? '').length; // 6e : décimaux jusqu'au millième
      if (!Number.isInteger(v) || v <= 0 || dec(nombreEn6(v, u1)) > 3 || dec(nombreEn6(v, u2)) > 3 || nombreEn6(v, u2).replace(/\D/g, '').length > 9) return null;
      return { type, v, u1, u2, id: `c-${v}-${u1}-${u2}`, enonce: `Convertis :${grand(`${mesure6(v, u1)} = … ${u2}`)}`, saisie: true, bonne: nombreEn6(v, u2) };
    }
    if (type === 'unite') {
      const [obj, n, u] = choisir(rnd, OBJETS);
      return situation({ id: `u-${obj}`, question: `Quel est le volume le plus vraisemblable pour ${obj} ?`, choix: ['cm³', 'dm³', 'm³'].map((x) => `${n} ${x}`), bonne: `${n} ${u}`, pourquoi: `${n} ${u} : c'est la bonne taille. Un cm³, c'est à peu près un dé ; un dm³, une brique de lait de 1 litre ; un m³, un cube de 1 m de côté.` });
    }
    if (type === 'litres') { // 1 dm³ = 1 l ; 1 m³ = 1 000 l ; 1 cm³ = 1 ml
      const [u1, u2, f] = choisir(rnd, niveau === 0 ? [['dm³', 'l', 1], ['l', 'dm³', 1]] : niveau === 1 ? [['dm³', 'l', 1], ['m³', 'l', 1000], ['l', 'dm³', 1], ['cm³', 'ml', 1]] : [['m³', 'l', 1000], ['l', 'm³', 1 / 1000], ['cm³', 'ml', 1], ['dm³', 'cl', 100]]);
      const n = niveau === 0 ? entre(rnd, 2, 60) : f < 1 ? entre(rnd, 2, 30) * 100 : choisir(rnd, [entre(rnd, 2, 60), entre(rnd, 11, 99) / 10]);
      const r = Math.round(n * f * 1000) / 1000, ecr = (x) => e(Math.floor(x)) + (x % 1 ? `,${String(Math.round((x % 1) * 1000)).padStart(3, '0').replace(/0+$/, '')}` : '');
      return { type, n, u1, u2, r, id: `l-${n}-${u1}-${u2}`, enonce: `Complète :${grand(`${ecr(n)} ${u1} = … ${u2}`)}`, saisie: true, bonne: ecr(r) };
    }
    if (type === 'comparer') {
      const a = entre(rnd, 2, 9) * 1e6 + choisir(rnd, [0, 500, 250]) * 1e3, b = choisir(rnd, [a + 50 * 1e3, a - 50 * 1e3, a * 10, a / 10]);
      if (!Number.isInteger(b) || a === b) return null;
      const [x, ux] = [a, 'dm³'], [y, uy] = [b, choisir(rnd, ['cm³', 'm³'])];
      if (nombreEn6(y, uy).replace(/\D/g, '').length > 8 || (nombreEn6(y, uy).split(',')[1] ?? '').length > 3) return null; // millièmes au plus
      return { type, a, b, id: `co-${a}-${b}-${uy}`, enonce: `Quel volume est le plus grand ?`, choix: melanger([mesure6(x, ux), mesure6(y, uy)], rnd), bonne: a > b ? mesure6(x, ux) : mesure6(y, uy) };
    }
    return pb(rnd, niveau);
  });
}

function pb(rnd, niveau) {
  const qui = prenom(rnd), s = choisir(rnd, niveau === 0 ? ['aquarium', 'bouteilles'] : ['aquarium', 'bouteilles', 'citerne']);
  if (s === 'aquarium') { const c = choisir(rnd, [5, 8, 12, 15, 20, 25]), m = `0,${String(c).padStart(2, '0')}`.replace(/0$/, ''); return probleme({ id: `pb-a-${c}`, histoire: `L'aquarium de ${qui} a un volume de ${m} m³.`, question: 'Combien de litres d\'eau peut-il contenir ?', calcul: `${m} × 1 000`, implicites: [1000], bonne: String(c * 10), cherche: 'la capacité : 1 m³ = 1 000 dm³ = 1 000 l.', etapes: [`${m} × 1 000 = ${c * 10} dm³`, `1 dm³ = 1 l, donc ${c * 10} l`], phrase: `L'aquarium contient ${c * 10} litres.` }); }
  if (s === 'bouteilles') { const b = choisir(rnd, [[25, 4], [50, 2], [20, 5], [10, 10]]), n = entre(rnd, 3, Math.floor(200 / b[0])); return probleme({ id: `pb-b-${b[0]}-${n}`, histoire: `${qui} remplit ${n} bouteilles de ${b[0]} cl avec de l'eau d'une cruche.`, question: 'Combien de dm³ d\'eau a-t-' + il(qui) + ' versés ?', calcul: `(${n} × ${b[0]}) : 100`, implicites: [100], bonne: String((n * b[0]) / 100).replace('.', ','), cherche: 'l\'eau versée en cl, puis en litres (1 l = 100 cl), donc en dm³.', etapes: [`${n} × ${b[0]} = ${n * b[0]} cl`, `${n * b[0]} cl = ${String((n * b[0]) / 100).replace('.', ',')} l = ${String((n * b[0]) / 100).replace('.', ',')} dm³`], phrase: `${qui} a versé ${String((n * b[0]) / 100).replace('.', ',')} dm³ d'eau.` }); }
  const m = choisir(rnd, [2, 3, 5]), j = choisir(rnd, [100, 200, 250, 500]);
  return probleme({ id: `pb-c-${m}-${j}`, histoire: `La citerne d'eau de pluie de la maison de ${qui} contient ${m} m³. Chaque jour, on y prend ${j} litres pour le jardin.`, question: 'Pendant combien de jours peut-on arroser ?', calcul: `(${m} × 1 000) : ${j}`, implicites: [1000], bonne: String((m * 1000) / j), cherche: 'la capacité en litres (1 m³ = 1 000 l), puis le nombre de jours.', etapes: [`${m} m³ = ${e(m * 1000)} l`, `${e(m * 1000)} : ${j} = ${(m * 1000) / j}`], phrase: `On peut arroser pendant ${(m * 1000) / j} jours.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'probleme' || q.type === 'litres') return lireNombre(String(r ?? '').replace(/\s*(dm|cm|m)\s*3$|\s*[a-zé³]+\.?$/i, ''), 3) === lireNombre(q.bonne, 3);
  return egalEn6(r, q.v, q.u2);
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'comparer') return `<p>J'écris les deux volumes dans la même unité : ${mesure6(q.a, 'dm³')} et ${mesure6(q.b, 'dm³')}. Le plus grand est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'litres') return `<p>1 dm³ = 1 l ; 1 m³ = 1 000 dm³ = 1 000 l ; 1 cm³ = 1 ml ; 1 l = 100 cl. Réponse : <b>${q.bonne} ${q.u2}</b>.</p>`;
  const g = E[q.u1] > E[q.u2], f = g ? E[q.u1] / E[q.u2] : E[q.u2] / E[q.u1];
  return `<p>1 ${g ? q.u1 : q.u2} = ${e(f)} ${g ? q.u2 : q.u1}. ${g ? `Je multiplie par ${e(f)}` : `Je divise par ${e(f)}`} (d'une unité de volume à la suivante, × 1 000) : ${mesure6(q.v, q.u1)} = <b>${mesure6(q.v, q.u2)}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
