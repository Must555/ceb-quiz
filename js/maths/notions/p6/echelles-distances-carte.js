// P6 · Grandeurs et mesures · « Échelles et distances sur une carte »
// (référentiel FWB, 6e primaire, bloc 2.5, p. 102 : dessiner à l'échelle 1/50 ou 1/100 ; dimensions réelles, ou
// inversement, à partir de plans ou de cartes (1/100 000, 1/250 000) ; distance réelle à partir d'une échelle linéaire).
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType, fmt } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: '1/50 et 1/100 : plans', emoji: '1f331' },
  { nom: 'Entrainement', detail: '1/100 000 et 1/250 000 : cartes', emoji: '1f680' },
  { nom: 'Défi', detail: 'Échelle linéaire, distance sur la carte, problèmes', emoji: '1f3c6' },
];
const e = espacer;
const dc = (v) => fmt(Math.round(v * 10), 1).replace(/,0$/, ''); // un nombre à un chiffre après la virgule au plus
// 1 cm sur le plan ou la carte = combien dans la réalité ?
const UN_CM = { 50: '50 cm', 100: '1 m', 100000: '1 km', 250000: '2,5 km' };
// Échelle linéaire : une barre de n cm qui représente r km, et un trajet de t cm mesuré à côté.
function echelleLineaire(n, r, t) {
  const k = 30, W = Math.max(n, t) * k + 60;
  let s = `<rect x="20" y="10" width="${n * k}" height="10" class="g4-fig"/>`;
  for (let i = 0; i <= n; i++) s += `<line x1="${20 + i * k}" y1="6" x2="${20 + i * k}" y2="24" class="g4-tick"/>`;
  s += `<text x="20" y="40" class="g4-lettre" text-anchor="middle">0</text><text x="${20 + n * k}" y="40" class="g4-lettre" text-anchor="middle">${r} km</text>`;
  s += `<line x1="20" y1="62" x2="${20 + t * k}" y2="62" class="g4-pointille"/><circle cx="20" cy="62" r="5" class="g4-pt"/><circle cx="${20 + t * k}" cy="62" r="5" class="g4-pt"/><text x="${20 + (t * k) / 2}" y="82" class="g4-lettre" text-anchor="middle">${t} cm sur la carte</text>`;
  return `<svg class="g4" viewBox="0 0 ${W} 92" width="${W}" role="img" aria-label="Échelle : ${n} cm pour ${r} km ; un trajet de ${t} cm">${s}</svg>`;
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['reel', 'uncm', 'reel', 'plan', 'probleme'], ['reel', 'uncm', 'reel', 'piege', 'probleme'], ['carte', 'lineaire', 'reel', 'probleme', 'compare', 'lineaire']][niveau];
  const ECH = niveau === 0 ? [50, 100] : [100000, 250000];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), E = choisir(rnd, niveau === 2 ? [50, 100, 100000, 250000] : ECH);
    if (type === 'uncm') return { type, E, id: `u-${E}`, enonce: `Sur ${E < 1000 ? 'un plan' : 'une carte'} à l'échelle <b>1/${e(E)}</b>, que représente <b>1 cm</b> dans la réalité ?`, choix: melanger([UN_CM[E], ...melanger(Object.values(UN_CM).filter((x) => x !== UN_CM[E]), rnd).slice(0, 2)], rnd), bonne: UN_CM[E] };
    if (type === 'reel') { // distance réelle : en m pour les plans, en km pour les cartes
      const c = E < 1000 ? entre(rnd, 2, 16) : entre(rnd, 2, 20), r = (c * E) / (E < 1000 ? 100 : 100000);
      return { type, E, c, r, id: `r-${E}-${c}`, enonce: `Sur ${E < 1000 ? 'un plan' : 'une carte'} à l'échelle <b>1/${e(E)}</b>, ${E < 1000 ? 'un mur' : 'une route'} mesure <b>${c} cm</b>. <b>Quelle est sa longueur réelle, en ${E < 1000 ? 'm' : 'km'} ?</b>`, saisie: true, bonne: dc(r) };
    }
    if (type === 'plan' || type === 'carte') { // l'inverse : la longueur sur le plan ou la carte
      const r = E < 1000 ? choisir(rnd, [2, 3, 4, 5, 6, 8, 10]) : choisir(rnd, E === 100000 ? [3, 7, 12, 15, 25] : [5, 10, 15, 20, 25, 30, 40]), c = (r * (E < 1000 ? 100 : 100000)) / E;
      return { type, E, r, c, id: `p-${E}-${r}`, enonce: `${E < 1000 ? `Une pièce mesure <b>${r} m</b> de long. On la dessine` : `Deux villages sont à <b>${r} km</b> l'un de l'autre. On les place`} à l'échelle <b>1/${e(E)}</b>. <b>Quelle longueur faut-il sur ${E < 1000 ? 'le plan' : 'la carte'}, en cm ?</b>`, saisie: true, bonne: dc(c) };
    }
    if (type === 'lineaire') {
      const [n, rk] = choisir(rnd, [[1, 5], [2, 10], [1, 2], [2, 5], [1, 10]]), t = entre(rnd, 2, 7);
      return { type, n, rk, t, id: `l-${n}-${rk}-${t}`, enonce: `Voici l'échelle d'une carte et un trajet mesuré sur cette carte. <b>Quelle est la longueur réelle du trajet, en km ?</b><span class="dessin">${echelleLineaire(n, rk, t)}</span>`, saisie: true, bonne: dc((t * rk) / n) };
    }
    if (type === 'piege') { // les unités : 6 cm au 1/100 000 = 600 000 cm = 6 km
      const c = entre(rnd, 2, 9);
      return { type, c, id: `q-${c}`, enonce: `Sur une carte au <b>1/100 000</b>, deux villes sont à <b>${c} cm</b>. Quelle est la distance réelle ?`, choix: melanger([`${c} km`, `${e(c * 100000)} km`, `${c * 100} m`], rnd), bonne: `${c} km` };
    }
    if (type === 'compare') {
      const [a, b, quoi] = choisir(rnd, [[100000, 250000, 'une carte'], [50, 100, 'un plan']]), petit = rnd() < 0.5;
      return { type, a, b, petit, id: `c-${a}-${petit}`, enonce: `Quel ${quoi === 'un plan' ? 'plan' : 'carte'} montre les choses <b>${petit ? 'en plus petit' : 'en plus grand'}</b> ?`.replace('Quel carte', 'Quelle carte'), choix: [`${quoi} au 1/${e(a)}`, `${quoi} au 1/${e(b)}`], bonne: `${quoi} au 1/${e(petit ? b : a)}` };
    }
    return pb(rnd, niveau);
  });
}

function pb(rnd, niveau) {
  const qui = prenom(rnd);
  if (niveau === 0 || rnd() < 0.4) { const L = choisir(rnd, [3, 4, 5]), l = choisir(rnd, [2, 3]); return probleme({ id: `pb-p-${L}-${l}`, histoire: `${qui} dessine le plan de sa chambre à l'échelle 1/50. La chambre mesure ${L} m sur ${l} m.`, question: 'Quelle longueur doit avoir la chambre sur le plan, en cm ?', calcul: `(${L} × 100) : 50`, implicites: [100], bonne: String((L * 100) / 50), cherche: 'la longueur réelle en cm, puis divisée par 50.', etapes: [`${L} m = ${L * 100} cm`, `${L * 100} : 50 = ${(L * 100) / 50} cm`], phrase: `Sur le plan, la chambre mesure ${(L * 100) / 50} cm de long.` }); }
  const c = entre(rnd, 3, 16), v = choisir(rnd, [10, 15, 20]);
  return probleme({ id: `pb-v-${c}-${v}`, histoire: `Sur une carte au 1/250 000, ${qui} mesure ${c} cm entre sa maison et la mer. ${il(qui) === 'elle' ? 'Elle' : 'Il'} y va à vélo, à ${v} km par heure.`, question: 'Quelle est la distance réelle en ligne droite, en km ?', calcul: `${c} × 2,5`, implicites: [2.5], bonne: dc(c * 2.5), cherche: 'la distance réelle : au 1/250 000, 1 cm représente 2,5 km. (La vitesse ne sert pas ici.)', etapes: ['1 cm représente 250 000 cm, c\'est-à-dire 2,5 km.', `${c} × 2,5 = ${dc(c * 2.5)} km`], phrase: `En ligne droite, la maison de ${qui} est à ${dc(c * 2.5)} km de la mer.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(String(r ?? '').replace(/\s*(km|m|cm)\.?$/i, ''), 1) === lireNombre(q.bonne, 1);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'uncm') return `<p>À l'échelle 1/${e(q.E)}, 1 cm représente ${e(q.E)} cm${q.bonne === `${e(q.E)} cm` ? '' : `, soit <b>${q.bonne}</b>`}. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'reel') return `<p>Distance réelle = ${q.c} × ${e(q.E)} = ${e(q.c * q.E)} cm = <b>${q.bonne} ${q.E < 1000 ? 'm' : 'km'}</b>. (1 cm représente ${UN_CM[q.E]}.)</p>`;
  if (q.type === 'plan' || q.type === 'carte') return `<p>${q.r} ${q.E < 1000 ? 'm' : 'km'} = ${e(q.r * (q.E < 1000 ? 100 : 100000))} cm. Sur ${q.E < 1000 ? 'le plan' : 'la carte'} : ${e(q.r * (q.E < 1000 ? 100 : 100000))} : ${e(q.E)} = <b>${q.bonne} cm</b>.</p>`;
  if (q.type === 'lineaire') return `<p>Sur l'échelle, ${q.n} cm représente${q.n > 1 ? 'nt' : ''} ${q.rk} km${q.n > 1 ? `, donc 1 cm représente ${dc(q.rk / q.n)} km` : ''}. Pour ${q.t} cm : ${q.t} × ${dc(q.rk / q.n)} = <b>${q.bonne} km</b>.</p>`;
  if (q.type === 'piege') return `<p>${q.c} × 100 000 = ${e(q.c * 100000)} <b>cm</b>, et 100 000 cm = 1 km : la distance est de <b>${q.c} km</b>.</p>`;
  return `<p>Plus le dénominateur est grand, plus la réalité a été réduite : au 1/${e(q.b)}, 1 cm représente ${UN_CM[q.b]} ; au 1/${e(q.a)}, 1 cm représente ${UN_CM[q.a]}. Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
