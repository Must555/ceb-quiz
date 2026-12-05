// P4 · Nombres et calculs · « Calcul mental : décomposer, distribuer, compenser »
// (référentiel FWB, 4e primaire, bloc 3.2, p. 75-76 : égalités jusqu'à 10 000 pour + et −, jusqu'à 1 000 pour × et : ;
// calcul mental par décomposition, distributivité, compensation ; multiplications par 9, 11, 5, 50 ;
// divisions par 10, 100, 5, 4, 8).
import { espacer } from '../../lettres.js';
import { entre, choisir, sansDoublon, lireNombre, grand } from '../../outils.js';
import { prenom, deuxPrenoms, probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: '× 5, : 10, : 100, + 99, − 99', emoji: '1f331' },
  { nom: 'Entrainement', detail: '× 9, × 11, × 50, : 4, distribuer', emoji: '1f680' },
  { nom: 'Défi', detail: ': 5, : 8, × 11, compenser', emoji: '1f3c6' },
];

const e = (n) => espacer(n);

// Chaque stratégie fabrique un calcul et ses étapes (texte), avec le résultat.
export const STRATEGIES = {
  x5: { nom: '× 5', creer: (rnd) => { const n = entre(rnd, 12, 198); return { calcul: `${e(n)} × 5`, resultat: n * 5, etapes: [`× 5, c'est × 10 puis la moitié.`, `${e(n)} × 10 = ${e(n * 10)}`, `La moitié de ${e(n * 10)}, c'est ${e(n * 5)}`] }; } },
  x9: { nom: '× 9', creer: (rnd) => { const n = entre(rnd, 12, 99); return { calcul: `${n} × 9`, resultat: n * 9, etapes: [`× 9, c'est × 10 moins 1 fois le nombre.`, `${n} × 10 = ${e(n * 10)}`, `${e(n * 10)} − ${n} = ${e(n * 9)}`] }; } },
  x11: { nom: '× 11', creer: (rnd) => { const n = entre(rnd, 12, 90); return { calcul: `${n} × 11`, resultat: n * 11, etapes: [`× 11, c'est × 10 plus 1 fois le nombre.`, `${n} × 10 = ${e(n * 10)}`, `${e(n * 10)} + ${n} = ${e(n * 11)}`] }; } },
  x50: { nom: '× 50', creer: (rnd) => { const n = entre(rnd, 3, 20); return { calcul: `${n} × 50`, resultat: n * 50, etapes: [`× 50, c'est × 100 puis la moitié.`, `${n} × 100 = ${e(n * 100)}`, `La moitié de ${e(n * 100)}, c'est ${e(n * 50)}`] }; } },
  d10: { nom: ': 10', creer: (rnd) => { const q = entre(rnd, 3, 100); return { calcul: `${e(q * 10)} : 10`, resultat: q, etapes: [`Diviser par 10, c'est faire reculer chaque chiffre d'un rang (on enlève le 0 des unités).`, `${e(q * 10)} : 10 = ${q}`] }; } },
  d100: { nom: ': 100', creer: (rnd) => { const q = entre(rnd, 2, 10); return { calcul: `${e(q * 100)} : 100`, resultat: q, etapes: [`Diviser par 100, c'est faire reculer chaque chiffre de deux rangs (on enlève deux 0).`, `${e(q * 100)} : 100 = ${q}`] }; } },
  d5: { nom: ': 5', creer: (rnd) => { const q = entre(rnd, 12, 200); return { calcul: `${e(q * 5)} : 5`, resultat: q, etapes: [`Diviser par 5, c'est multiplier par 2, puis diviser par 10.`, `${e(q * 5)} × 2 = ${e(q * 10)}`, `${e(q * 10)} : 10 = ${q}`] }; } },
  d4: { nom: ': 4', creer: (rnd) => { const q = entre(rnd, 12, 250); return { calcul: `${e(q * 4)} : 4`, resultat: q, etapes: [`Diviser par 4, c'est prendre la moitié de la moitié.`, `La moitié de ${e(q * 4)}, c'est ${e(q * 2)}`, `La moitié de ${e(q * 2)}, c'est ${q}`] }; } },
  d8: { nom: ': 8', creer: (rnd) => { const q = entre(rnd, 12, 125); return { calcul: `${e(q * 8)} : 8`, resultat: q, etapes: [`Diviser par 8, c'est prendre la moitié trois fois de suite.`, `La moitié de ${e(q * 8)}, c'est ${e(q * 4)}`, `La moitié de ${e(q * 4)}, c'est ${e(q * 2)}`, `La moitié de ${e(q * 2)}, c'est ${q}`] }; } },
  plus99: { nom: 'Compenser (+ 99)', creer: (rnd) => { const a = entre(rnd, 120, 4000), k = choisir(rnd, [99, 98, 199]); const r = 100 * Math.ceil(k / 100); return { calcul: `${e(a)} + ${k}`, resultat: a + k, etapes: [`${k}, c'est ${r} − ${r - k} : j'ajoute ${r}, puis j'enlève ${r - k}.`, `${e(a)} + ${r} = ${e(a + r)}`, `${e(a + r)} − ${r - k} = ${e(a + k)}`] }; } },
  moins99: { nom: 'Compenser (− 99)', creer: (rnd) => { const a = entre(rnd, 300, 9000), k = choisir(rnd, [99, 98, 199, 198]); const r = 100 * Math.ceil(k / 100); return { calcul: `${e(a)} − ${k}`, resultat: a - k, etapes: [`${k}, c'est ${r} − ${r - k} : j'enlève ${r}, puis je rajoute ${r - k}.`, `${e(a)} − ${r} = ${e(a - r)}`, `${e(a - r)} + ${r - k} = ${e(a - k)}`] }; } },
  decomposer: { nom: 'Décomposer', creer: (rnd) => {
    const a = entre(rnd, 11, 89) * 100, b = entre(rnd, 11, 49) * 10;
    if (b % 100 === 0) return null;
    if (rnd() < 0.5 && a + b <= 10000) return { calcul: `${e(a)} + ${b}`, resultat: a + b, etapes: [`Je décompose ${b} = ${Math.floor(b / 100) * 100} + ${b % 100}.`, `${e(a)} + ${Math.floor(b / 100) * 100} = ${e(a + Math.floor(b / 100) * 100)}`, `${e(a + Math.floor(b / 100) * 100)} + ${b % 100} = ${e(a + b)}`] };
    return { calcul: `${e(a)} − ${b}`, resultat: a - b, etapes: [`Je décompose ${b} = ${Math.floor(b / 100) * 100} + ${b % 100}.`, `${e(a)} − ${Math.floor(b / 100) * 100} = ${e(a - Math.floor(b / 100) * 100)}`, `${e(a - Math.floor(b / 100) * 100)} − ${b % 100} = ${e(a - b)}`] };
  } },
  distribuer: { nom: 'Distribuer', creer: (rnd) => {
    const a = entre(rnd, 3, 9); const b = entre(rnd, 12, Math.min(99, Math.floor(1000 / a)));
    if (b % 10 === 0) return null;
    const d = Math.floor(b / 10) * 10, u = b % 10;
    return { calcul: `${a} × ${b}`, resultat: a * b, etapes: [`${b} = ${d} + ${u}, donc ${a} × ${b} = (${a} × ${d}) + (${a} × ${u}).`, `${a} × ${d} = ${e(a * d)} et ${a} × ${u} = ${a * u}`, `${e(a * d)} + ${a * u} = ${e(a * b)}`] };
  } },
};

const PAR_NIVEAU = [
  ['x5', 'd10', 'd100', 'plus99', 'moins99', 'decomposer'],
  ['x9', 'x11', 'x50', 'd4', 'distribuer', 'plus99', 'moins99', 'decomposer'],
  ['d5', 'd8', 'x11', 'x9', 'distribuer', 'plus99', 'moins99'],
];

// Problèmes de la vie courante, chacun résolu avec une astuce de calcul mental.
const PROBLEMES = {
  x9: (rnd) => { const n = entre(rnd, 12, 99); return { s: 'x9', n, histoire: `Un livre coute 9 €. L'école en achète ${n}.`, question: 'Combien paie-t-elle, en euros ?', calcul: `${n} × 9`, r: n * 9, unite: '€', etapesPerso: [`× 9, c'est × 10 moins 1 fois le nombre.`, `${n} × 10 = ${e(n * 10)}`, `${e(n * 10)} − ${n} = ${e(n * 9)}`] }; },
  x5: (rnd) => { const n = entre(rnd, 12, 198); return { s: 'x5', n, histoire: `Une place de cinéma coute 5 €. ${n} enfants vont voir le film.`, question: 'Combien coutent toutes les places, en euros ?', calcul: `${n} × 5`, r: n * 5, unite: '€', etapesPerso: [`× 5, c'est × 10 puis la moitié.`, `${n} × 10 = ${e(n * 10)}`, `La moitié de ${e(n * 10)}, c'est ${e(n * 5)}`] }; },
  x11: (rnd) => { const n = entre(rnd, 12, 40); return { s: 'x11', n, histoire: `Une équipe de football a 11 joueurs. Un grand tournoi réunit ${n} équipes.`, question: 'Combien y a-t-il de joueurs en tout ?', calcul: `${n} × 11`, r: n * 11, unite: 'joueurs', etapesPerso: [`× 11, c'est × 10 plus 1 fois le nombre.`, `${n} × 10 = ${e(n * 10)}`, `${e(n * 10)} + ${n} = ${e(n * 11)}`] }; },
  d4: (rnd) => { const q = entre(rnd, 12, 250); return { s: 'd4', n: q, histoire: `On partage ${espacer(q * 4)} € en parts égales entre 4 associations.`, question: 'Combien reçoit chaque association, en euros ?', calcul: `${q * 4} : 4`, r: q, unite: '€', etapesPerso: [`: 4, c'est la moitié de la moitié.`, `La moitié de ${e(q * 4)}, c'est ${e(q * 2)}`, `La moitié de ${e(q * 2)}, c'est ${q}`] }; },
  plus99: (rnd) => { const a = entre(rnd, 120, 4000), [x, y] = deuxPrenoms(rnd); return { s: 'plus99', n: a, histoire: `Dans un jeu, ${x} a ${espacer(a)} points. ${y} a 99 points de plus.`, question: `Combien de points a ${y} ?`, calcul: `${a} + 99`, r: a + 99, unite: 'points', etapesPerso: [`+ 99, c'est + 100 − 1.`, `${espacer(a)} + 100 = ${espacer(a + 100)}`, `${espacer(a + 100)} − 1 = ${espacer(a + 99)}`] }; },
};
function probleme6(niveau, rnd) {
  const id = choisir(rnd, niveau === 1 ? ['x5', 'x9', 'x11', 'plus99'] : ['x9', 'x11', 'd4', 'plus99']);
  const p = PROBLEMES[id](rnd);
  const etapes = p.etapesPerso;
  return probleme({ id: `pb-${p.s}-${p.n}`, histoire: p.histoire, question: p.question, calcul: p.calcul, bonne: e(p.r),
    cherche: `le résultat de ${p.calcul.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1\u00a0')}, avec l'astuce « ${STRATEGIES[p.s].nom} ».`, etapes, phrase: `${e(p.r)} ${p.unite}.`, implicites: [100, 10, 2] });
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  return sansDoublon(deja, () => {
    if (niveau > 0 && rnd() < 0.2) return probleme6(niveau, rnd);
    const s = choisir(rnd, PAR_NIVEAU[niveau]);
    const c = STRATEGIES[s].creer(rnd);
    if (!c) return null;
    return { type: s, id: `${s}-${c.calcul}`, ...c, enonce: `Calcule de tête :${grand(c.calcul)}`, saisie: true, bonne: e(c.resultat) };
  });
}

export const estJuste = (q, reponse) => lireNombre(reponse) === (q.type === 'probleme' ? lireNombre(q.bonne) : q.resultat);
export const explication = (q) => (q.type === 'probleme' ? explicationProbleme(q) : `<p>Astuce « ${STRATEGIES[q.type].nom} » :</p><ol class="etapes-calc">${q.etapes.map((x) => `<li>${x}</li>`).join('')}</ol><p>${q.calcul} = <b>${e(q.resultat)}</b></p>`);
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : `${q.calcul} = ${e(q.resultat)}.`);
