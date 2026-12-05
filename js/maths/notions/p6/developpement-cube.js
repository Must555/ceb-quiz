// P6 · Géométrie · « Développement du cube ; assemblages de 5 cubes »
// (référentiel FWB, 6e primaire, bloc 1.2 : développements du cube ; assemblages de cinq cubes au plus, leurs vues).
// Nouveau en 6e : les faces opposées du dé (elles font toujours 7), les cubes cachés, les vues de face, de dessus,
// de droite. Repris de 4e : « développement ou pas ? », « la face opposée ».
import { choisir, melanger, entre } from '../../outils.js';
import { patron, plier, HEXAMINOS, OPPOSEE } from '../../dessins-geo4.js';
import { cubes } from '../../dessins-p5.js';
import { vue, vueFace, vueDessus, vueDroite, cleVue } from '../../dessins-p6geo.js';
import { dessin, choixDessin } from '../p4/geo.js';
import * as P4 from '../p4/developpements-cube-pave.js';
import { lecon } from './geo6.js';

export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Développement ou pas ? Le dé', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Faces opposées, compter les cubes', emoji: '1f680' },
  { nom: 'Défi', detail: 'Les vues, les cubes cachés', emoji: '1f3c6' },
];
const VALIDES = HEXAMINOS.filter((c) => plier(c));
// Assemblages de 4 ou 5 cubes collés par une face ; x de 0 à 2, y (hauteur) 0 ou 1, z (profondeur) 0 ou 1.
// Un cube en hauteur repose sur un cube. Un cube du fond n'a aucun cube juste devant lui (ni devant à droite,
// ni devant au-dessus) : on voit donc toujours une partie de chaque cube.
const k3 = (p) => p.join(',');
const ASSEMBLAGES = (() => {
  const pos = []; for (let x = 0; x < 3; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) pos.push([x, y, z]);
  const out = new Map();
  const ok = (l) => {
    const e = new Set(l.map(k3));
    if (l.some(([x, y, z]) => y === 1 && !e.has(k3([x, 0, z])))) return false;
    if (l.some(([x, y, z]) => z === 1 && [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]].some(([a, b]) => e.has(k3([a, b, 0]))))) return false;
    const vus = new Set([k3(l[0])]), file = [l[0]];
    while (file.length) { const [x, y, z] = file.pop(); for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const k = k3([x + a, y + b, z + c]); if (e.has(k) && !vus.has(k)) { vus.add(k); file.push([x + a, y + b, z + c]); } } }
    return vus.size === l.length;
  };
  const rec = (i, l) => {
    if (l.length >= 4 && ok(l)) out.set(l.map(k3).sort().join(';'), [...l]);
    if (l.length === 5 || i === pos.length) return;
    rec(i + 1, [...l, pos[i]]); rec(i + 1, l);
  };
  rec(0, []);
  // On garde ceux qui ont des cubes au fond ou en hauteur, et dont les trois vues sont différentes.
  return [...out.values()].filter((l) => l.some((p) => p[1] || p[2]) && new Set([vueFace(l), vueDessus(l), vueDroite(l)].map(cleVue)).size === 3);
})();
const NOMS_VUE = { face: 'de face', dessus: 'de dessus', droite: 'de droite' };
const VUES = { face: vueFace, dessus: vueDessus, droite: vueDroite };
const propres = {
  de: (niveau, rnd) => { const a = entre(rnd, 1, 6), pos = choisir(rnd, [['dessous', 'dessus'], ['devant', 'derrière'], ['à gauche', 'à droite']]); return { type: 'de', a, id: `d-${a}-${pos[0]}`, enonce: `Sur un dé, la face ${a} est ${pos[0] === 'dessous' ? 'en dessous' : pos[0]}. Quelle face est ${pos[1] === 'dessus' ? 'au-dessus' : pos[1]} ?`, saisie: true, bonne: 7 - a }; },
  deplie: (niveau, rnd) => {
    const c = choisir(rnd, VALIDES), f = plier(c), paires = melanger([[1, 6], [2, 5], [3, 4]], rnd), nums = {};
    ['B', 'N', 'E'].forEach((face, i) => { const [p, q] = rnd() < 0.5 ? paires[i] : [paires[i][1], paires[i][0]]; nums[face] = p; nums[OPPOSEE[face]] = q; });
    const cases = Object.keys(f), cache = choisir(rnd, cases), et = {};
    for (const k of cases) et[k] = k === cache ? '?' : String(nums[f[k]]);
    const opp = cases.find((k) => f[k] === OPPOSEE[f[cache]]);
    return { type: 'deplie', opp: et[opp], id: `p-${c.map(k3).join('')}-${cases.map((k) => et[k]).join('')}`, enonce: `Voici le développement d'un dé. Sur un dé, deux faces opposées font toujours 7. Quel nombre faut-il écrire à la place du « ? » ?${dessin(patron(c, { etiquettes: et }))}`, saisie: true, bonne: nums[f[cache]] };
  },
  compter: (niveau, rnd) => { const l = choisir(rnd, ASSEMBLAGES); return { type: 'compter', n: l.length, id: `c-${l.map(k3).join(';')}`, enonce: `Combien de cubes y a-t-il dans cet assemblage ?${dessin(cubes(l, { c: 34 }))}`, saisie: true, bonne: l.length }; },
  pile: (niveau, rnd) => {
    const n = entre(rnd, 3, 4), hauts = Array.from({ length: n }, () => entre(rnd, 1, 2)), cases = choisir(rnd, n === 3 ? [[[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [2, 0]]] : [[[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]]]);
    while (hauts.reduce((s, x) => s + x, 0) > 5) hauts[hauts.indexOf(2)] = 1;
    if (hauts.every((h) => h === 1)) hauts[entre(rnd, 0, n - 1)] = 2;
    const W = Math.max(...cases.map((p) => p[0])) + 1, H = Math.max(...cases.map((p) => p[1])) + 1, c = 40;
    const svg = `<svg class="g4" viewBox="0 0 ${W * c + 6} ${H * c + 6}" width="${W * c + 6}" role="img" aria-label="Vue de dessus avec les nombres de cubes">${cases.map(([x, y], i) => `<rect x="${3 + x * c}" y="${3 + (H - 1 - y) * c}" width="${c}" height="${c}" class="pt-c"/><text x="${3 + x * c + c / 2}" y="${3 + (H - 1 - y) * c + c / 2 + 7}" class="pt-t" text-anchor="middle">${hauts[i]}</text>`).join('')}</svg>`;
    return { type: 'pile', hauts, id: `l-${cases.map(k3).join('')}-${hauts.join('')}`, enonce: `Voici un assemblage vu de dessus. Le nombre dans chaque case dit combien de cubes sont empilés à cet endroit. Combien de cubes y a-t-il en tout ?${dessin(svg)}`, saisie: true, bonne: hauts.reduce((s, x) => s + x, 0) };
  },
  vue: (niveau, rnd) => {
    const l = choisir(rnd, ASSEMBLAGES), quelle = choisir(rnd, niveau < 2 ? ['face', 'dessus'] : ['face', 'dessus', 'droite']);
    const props = [['face', vueFace(l)], ['dessus', vueDessus(l)], ['droite', vueDroite(l)]];
    const ordre = melanger(props, rnd), k = ordre.findIndex((p) => p[0] === quelle);
    return { type: 'vue', quelle, id: `v-${l.map(k3).join(';')}-${quelle}-${ordre.map((p) => p[0]).join('')}`, enonce: `Quel dessin montre cet assemblage vu <b>${NOMS_VUE[quelle]}</b> ?${dessin(cubes(l, { c: 34 }))}`, choix: ordre.map((p, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${vue(p[1], { c: 18 })}`)), bonne: 'ABC'[k], autres: ordre.map((p) => p[0]) };
  },
};
export const { creerQuestion, estJuste, explication, bravo, texte } = lecon({
  propres,
  repris: { patron: [P4, [0, 1, 2], 'patron'], opposee: [P4, [1, 1, 2], 'opposee'] },
  plan: [['patron', 'de', 'patron', 'compter'], ['opposee', 'deplie', 'compter', 'patron', 'pile'], ['deplie', 'vue', 'pile', 'opposee', 'vue']],
  explication: (q) => {
    if (q.type === 'de') return `<p>Sur un dé, deux faces opposées font toujours 7. 7 − ${q.a} = <b>${q.bonne}</b>.</p>`;
    if (q.type === 'deplie') return `<p>Je plie dans ma tête : la face « ? » est opposée à la face ${q.opp}. Deux faces opposées font 7, donc 7 − ${q.opp} = <b>${q.bonne}</b>.</p>`;
    if (q.type === 'compter') return `<p>Je compte les cubes un par un, sans oublier ceux du fond et ceux du dessus : il y en a <b>${q.bonne}</b>.</p>`;
    if (q.type === 'pile') return `<p>J'additionne les cubes de chaque case, même ceux qu'on ne voit pas d'en haut : ${q.hauts.join(' + ')} = <b>${q.bonne}</b>.</p>`;
    return `<p>Vu ${NOMS_VUE[q.quelle]}, on voit ${q.quelle === 'dessus' ? 'le dessus des cubes, comme un oiseau, le devant en bas du dessin' : q.quelle === 'face' ? 'le devant des cubes, comme sur une photo prise en face' : 'le côté droit des cubes, le devant à gauche du dessin'}. C'est le dessin <b>${q.bonne}</b>.</p>`;
  },
});
