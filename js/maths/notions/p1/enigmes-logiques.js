// P1 · Données et logique · « Énigmes logiques (tableau de 9 cases) »
// (référentiel FWB, 1re primaire, bloc 4.1, p. 34 : résoudre des problèmes de logique déductive en complétant
// un tableau à double entrée limité à neuf cases).
import { choisir, melanger, sansDoublon } from '../../outils.js';
import { PRENOMS } from '../../contextes.js';
import { tableau2 } from '../../dessins-geo.js';
import { estJuste, dessin } from './commun.js';

export { estJuste };
// Notion sans problème « de calcul » : les questions elles-mêmes sont des situations à résoudre.
export const SANS_PROBLEME = true;

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Un indice « oui » pour commencer', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Des indices « oui » et « non »', emoji: '1f680' },
  { nom: 'Défi', detail: 'Seulement des indices « non »', emoji: '1f3c6' },
];

const THEMES = [
  { choses: ['le chat', 'le chien', 'le lapin'], titres: ['chat', 'chien', 'lapin'], a: (p, c) => `${p} a ${c}.`, na: (p, c) => `${p} n'a pas ${c}.`, q: (c) => `Qui a ${c} ?` },
  { choses: ['le bonnet rouge', 'le bonnet bleu', 'le bonnet vert'], titres: ['rouge', 'bleu', 'vert'], a: (p, c) => `${p} porte ${c}.`, na: (p, c) => `${p} ne porte pas ${c}.`, q: (c) => `Qui porte ${c} ?` },
  { choses: ['la pomme', 'la banane', 'la poire'], titres: ['pomme', 'banane', 'poire'], a: (p, c) => `${p} mange ${c}.`, na: (p, c) => `${p} ne mange pas ${c}.`, q: (c) => `Qui mange ${c} ?` },
];
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
// Indice : [enfant, chose, vrai/faux]. Solutions possibles = permutations compatibles avec tous les indices.
const compatibles = (indices) => PERMS.filter((p) => indices.every(([e, c, oui]) => (p[e] === c) === oui));

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  return sansDoublon(deja, () => {
    const th = choisir(rnd, THEMES), enfants = melanger([...PRENOMS], rnd).slice(0, 3), sol = choisir(rnd, PERMS);
    const tous = [];
    for (let e = 0; e < 3; e++) for (let c = 0; c < 3; c++) tous.push([e, c, sol[e] === c]);
    let indices = [];
    if (niveau === 0) indices.push(choisir(rnd, tous.filter((x) => x[2])));
    const pioche = melanger(tous.filter((x) => (niveau === 2 ? !x[2] : true) && !indices.includes(x)), rnd);
    for (const x of pioche) { if (compatibles(indices).length === 1) break; if (compatibles([...indices, x]).length < compatibles(indices).length) indices.push(x); }
    if (compatibles(indices).length !== 1 || indices.length > 4) return null;
    indices = melanger(indices, rnd);
    const donnees = indices.filter((x) => x[2]).map((x) => x[1]);
    const libres = [0, 1, 2].filter((x) => !donnees.includes(x));
    if (!libres.length) return null;
    const c = choisir(rnd, libres), qui = enfants[sol.indexOf(c)]; // jamais la chose déjà donnée par un indice « oui »
    const lignes = indices.map(([e, ch, oui]) => (oui ? th.a : th.na)(enfants[e], th.choses[ch]));
    // Grille à remplir : chaque case se touche (✓, puis ✗, puis vide) — brouillon, non corrigé.
    const grille = tableau2(enfants, th.titres, enfants.map(() => th.titres.map(() => '<button type="button" class="m-case" aria-label="Case à remplir">&nbsp;</button>')));
    return { type: 'enigme', th: THEMES.indexOf(th), enfants, sol, indices, c, id: `e-${THEMES.indexOf(th)}-${sol.join('')}-${indices.map((x) => x.join('')).sort().join('.')}-${c}`, enonce: `Lis les indices. Chaque enfant a une seule chose, et toutes les choses sont différentes.<ul class="indices">${lignes.map((l) => `<li>${l}</li>`).join('')}</ul><b>${th.q(th.choses[c])}</b>${dessin(grille)}`, consigneVoix: `${lignes.join(' ')} ${th.q(th.choses[c])}`, choix: [...enfants], bonne: qui };
  });
}

// Correction : le tableau rempli pas à pas.
export function explication(q) {
  const th = THEMES[q.th];
  const cases = q.enfants.map((_, e) => th.titres.map((__, c) => (q.sol[e] === c ? '✓' : '✗')));
  return `<p>Je note les indices dans le tableau (✓ oui, ✗ non). Dans chaque ligne et chaque colonne, il n'y a qu'un seul ✓ : quand deux cases sont barrées, la troisième est ✓.</p>${dessin(tableau2(q.enfants, th.titres, cases))}<p>${th.q(th.choses[q.c]).replace('?', ':')} <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => `C'est bien ${q.bonne}.`;
