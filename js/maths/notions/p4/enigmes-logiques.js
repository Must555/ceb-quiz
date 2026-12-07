// P4 · Données et logique · « Énigmes logiques (16 cases) »
// (référentiel FWB, 4e primaire, bloc 4.1, p. 77 : résoudre des problèmes de logique déductive en complétant un
// tableau à double entrée limité à seize cases). Chaque énigme est vérifiée : une seule solution.
import { choisir, melanger, sansDoublon } from '../../outils.js';
import { PRENOMS } from '../../contextes.js';
import { tableau2 } from '../../dessins-geo.js';
import { dessin, estJuste } from './geo.js';

export { estJuste };
// Les questions sont elles-mêmes des situations à résoudre : pas de problème de calcul à part.
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Des indices « oui », une case remplie', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Des indices « oui » et « non »', emoji: '1f680' },
  { nom: 'Défi', detail: 'Presque uniquement des indices « non »', emoji: '1f3c6' },
];
export const THEMES = [
  { choses: ['le football', 'la natation', 'la danse', 'le judo'], titres: ['football', 'natation', 'danse', 'judo'], regle: 'Chaque enfant fait un seul sport, et ils font tous un sport différent.', a: (p, c) => `${p} fait ${c.replace(/^le /, 'du ').replace(/^la /, 'de la ')}.`, na: (p, c) => `${p} ne fait pas ${c.replace(/^le /, 'de ').replace(/^la /, 'de ')}.`, qui: (c) => `Qui fait ${c.replace(/^le /, 'du ').replace(/^la /, 'de la ')} ?`, quoi: (p) => `Quel sport fait ${p} ?` },
  { choses: ['le chat', 'le chien', 'le lapin', 'le hamster'], titres: ['chat', 'chien', 'lapin', 'hamster'], regle: 'Chaque enfant a un seul animal, et ce sont tous des animaux différents.', a: (p, c) => `${p} a ${c}.`, na: (p, c) => `${p} n'a pas ${c}.`, qui: (c) => `Qui a ${c} ?`, quoi: (p) => `Quel animal a ${p} ?` },
  { choses: ['la pomme', 'la banane', 'la poire', 'la fraise'], titres: ['pomme', 'banane', 'poire', 'fraise'], regle: 'Chaque enfant mange un seul fruit, et ce sont tous des fruits différents.', a: (p, c) => `${p} mange ${c}.`, na: (p, c) => `${p} ne mange pas ${c}.`, qui: (c) => `Qui mange ${c} ?`, quoi: (p) => `Quel fruit mange ${p} ?` },
  { choses: ['le vélo rouge', 'le vélo bleu', 'le vélo vert', 'le vélo jaune'], titres: ['rouge', 'bleu', 'vert', 'jaune'], regle: 'Chaque enfant a un seul vélo, et les vélos sont tous de couleurs différentes.', a: (p, c) => `${p} a ${c}.`, na: (p, c) => `${p} n'a pas ${c}.`, qui: (c) => `Qui a ${c} ?`, quoi: (p) => `Quel vélo a ${p} ?` },
];
const PERMS = (() => { const r = []; const f = (a, rest) => (rest.length ? rest.forEach((x, i) => f([...a, x], rest.filter((_, j) => j !== i))) : r.push(a)); f([], [0, 1, 2, 3]); return r; })();
// Indice : [enfant, chose, oui/non]. Solutions = permutations compatibles avec tous les indices.
export const compatibles = (indices) => PERMS.filter((p) => indices.every(([e, c, oui]) => (p[e] === c) === oui));

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  return sansDoublon(deja, () => {
    const th = choisir(rnd, THEMES), enfants = melanger([...PRENOMS], rnd).slice(0, 4), sol = choisir(rnd, PERMS);
    const tous = []; for (let e = 0; e < 4; e++) for (let c = 0; c < 4; c++) tous.push([e, c, sol[e] === c]);
    const maxOui = [3, 2, 1][niveau], maxInd = [5, 6, 7][niveau];
    let indices = niveau === 0 ? melanger(tous.filter((x) => x[2]), rnd).slice(0, 1) : [];
    for (const x of melanger(tous.filter((y) => !indices.includes(y)), rnd)) {
      if (compatibles(indices).length === 1) break;
      if (x[2] && indices.filter((y) => y[2]).length >= maxOui) continue;
      if (compatibles([...indices, x]).length < compatibles(indices).length) indices.push(x);
    }
    if (compatibles(indices).length !== 1 || indices.length > maxInd) return null;
    indices = melanger(indices, rnd);
    // Question : jamais sur ce qu'un indice « oui » donne déjà.
    const donnes = indices.filter((x) => x[2]), sorte = choisir(rnd, ['qui', 'quoi']);
    const libres = [0, 1, 2, 3].filter((k) => !donnes.some((x) => (sorte === 'qui' ? x[1] : x[0]) === k));
    if (!libres.length) return null;
    const k = choisir(rnd, libres);
    const question = sorte === 'qui' ? th.qui(th.choses[k]) : th.quoi(enfants[k]), bonne = sorte === 'qui' ? enfants[sol.indexOf(k)] : th.titres[sol[k]];
    const lignes = indices.map(([e, c, oui]) => (oui ? th.a : th.na)(enfants[e], th.choses[c]));
    const aide = niveau === 0 ? donnes[0] : null; // Découverte : la case du 1er indice « oui » est déjà cochée
    const grille = tableau2(enfants, th.titres, enfants.map((_, e) => th.titres.map((__, c) => `<button type="button" class="m-case" aria-label="Case à remplir">${aide && aide[0] === e && aide[1] === c ? '✓' : '&nbsp;'}</button>`)));
    return { type: 'enigme', th: THEMES.indexOf(th), enfants, sol, indices, sorte, k, id: `e-${THEMES.indexOf(th)}-${sol.join('')}-${indices.map((x) => x.join('')).sort().join('.')}-${sorte}${k}`, enonce: `Lis les indices. ${th.regle} Remplis le tableau (✓ ou ✗) pour t'aider.<ul class="indices">${lignes.map((l) => `<li>${l}</li>`).join('')}</ul><b>${question}</b>${dessin(grille)}`, consigneVoix: `${lignes.join(' ')} ${question}`, choix: sorte === 'qui' ? [...enfants] : [...th.titres], bonne };
  });
}

// Le raisonnement pas à pas, dans l'ordre où un enfant remplit le tableau ; null si les cases « seules » ne suffisent pas.
const deDe = (p) => (/^[AEIOUÉÈH]/.test(p) ? `d'${p}` : `de ${p}`);
function raisonnement(q) {
  const th = THEMES[q.th], E = q.enfants, T = th.titres, g = E.map(() => [null, null, null, null]), et = [];
  const fini = () => (q.sorte === 'quoi' ? g[q.k].includes(true) : g.some((l) => l[q.k] === true));
  const oui = (e, c, debut) => {
    g[e][c] = true; const autres = []; let ligne = 0;
    for (let k = 0; k < 4; k++) { if (k !== c && g[e][k] === null) { g[e][k] = false; ligne++; } if (k !== e && g[k][c] === null) { g[k][c] = false; autres.push(E[k]); } }
    et.push(`${debut} ✓ pour ${E[e]} et « ${T[c]} ». Un seul enfant peut avoir « ${T[c]} »${autres.length ? ` : ✗ pour ${autres.join(', ')} dans cette colonne` : ''}.${ligne ? ` Et ${E[e]} n'a rien d'autre : ✗ dans le reste de sa ligne.` : ''}`);
  };
  q.indices.filter((x) => x[2]).forEach(([e, c]) => { if (!fini()) oui(e, c, `Indice : ${th.a(E[e], th.choses[c]).replace(/\.$/, '')}.`); });
  const non = q.indices.filter((x) => !x[2] && g[x[0]][x[1]] === null);
  if (non.length && !fini()) { non.forEach(([e, c]) => { g[e][c] = false; }); et.push(`Les indices « non » : ✗ pour ${non.map(([e, c]) => `${E[e]} et « ${T[c]} »`).join(', ')}.`); }
  for (let tour = 0; tour < 8 && !fini(); tour++) {
    const e = g.findIndex((l) => !l.includes(true) && l.filter((x) => x === null).length === 1);
    if (e >= 0) { oui(e, g[e].indexOf(null), `Dans la ligne ${deDe(E[e])}, il ne reste qu'une case libre :`); continue; }
    const c = [0, 1, 2, 3].find((k) => !g.some((l) => l[k] === true) && g.filter((l) => l[k] === null).length === 1);
    if (c === undefined) return null;
    oui(g.findIndex((l) => l[c] === null), c, `Dans la colonne « ${T[c]} », il ne reste qu'une case libre :`);
  }
  return fini() ? et : null;
}

export function explication(q) {
  const th = THEMES[q.th], cases = q.enfants.map((_, e) => th.titres.map((__, c) => (q.sol[e] === c ? '✓' : '✗')));
  const etapes = raisonnement(q);
  if (etapes) return `<p>Je note chaque indice dans le tableau : ✓ pour « oui », ✗ pour « non ».</p><ol class="etapes">${etapes.map((x) => `<li>${x}</li>`).join('')}</ol>${dessin(tableau2(q.enfants, th.titres, cases))}<p>Réponse : <b>${q.bonne}</b>.</p>`;
  // La ligne (ou la colonne) qui donne la réponse : trois ✗, il reste une seule case.
  const decisif = q.sorte === 'quoi' ? `Dans la ligne ${/^[AEIOUÉÈH]/.test(q.enfants[q.k]) ? 'd\'' : 'de '}${q.enfants[q.k]}, il y a ✗ pour ${th.titres.filter((_, c) => c !== q.sol[q.k]).join(', ')} : il ne reste que ${th.choses[q.sol[q.k]]} : <b>${q.bonne}</b>.` : `Dans la colonne « ${th.titres[q.k]} », il y a ✗ pour ${q.enfants.filter((_, e) => q.sol[e] !== q.k).join(', ')} : il ne reste ${/^[AEIOUÉÈH]/.test(q.bonne) ? 'qu\'' : 'que '}<b>${q.bonne}</b>.`;
  return `<p>Je note chaque indice : ✓ pour « oui », ✗ pour « non ». Après un ✓, je mets des ✗ dans le reste de sa ligne et de sa colonne. Quand il ne reste qu'une case libre dans une ligne ou une colonne, c'est un ✓.</p>${dessin(tableau2(q.enfants, th.titres, cases))}<p>${decisif}</p>`;
}
export const bravo = (q) => `C'est bien ${q.sorte === 'qui' ? q.bonne : THEMES[q.th].choses[q.sol[q.k]]}.`;
