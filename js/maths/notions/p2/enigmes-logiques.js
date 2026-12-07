// P2 · Données et logique · « Énigmes logiques (9 cases) »
// (référentiel FWB, 2e primaire, p. 47 : résoudre des problèmes de logique déductive en complétant un tableau à
// double entrée limité à neuf cases ; mettre ✓ quand c'est sûr, ✗ quand c'est impossible).
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { PRENOMS, elider } from '../../contextes.js';
import { tableau2 } from '../../dessins-geo.js';
import { estJuste, dessin } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // chaque énigme est déjà un problème à résoudre
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Où mettre ✗ ? Où mettre ✓ ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Des indices « oui » et « non »', emoji: '1f680' },
  { nom: 'Défi', detail: 'Seulement des « non », la solution complète', emoji: '1f3c6' },
];
const THEMES = [
  { choses: ['le chat', 'le chien', 'le lapin'], titres: ['chat', 'chien', 'lapin'], a: (p, c) => `${p} a ${c}.`, na: (p, c) => `${p} n'a pas ${c}.`, q: (c) => `Qui a ${c} ?`, regle: 'Chaque enfant a un seul animal, et ce sont tous des animaux différents.', v: 'a' },
  { choses: ['le bonnet rouge', 'le bonnet bleu', 'le bonnet vert'], titres: ['rouge', 'bleu', 'vert'], a: (p, c) => `${p} porte ${c}.`, na: (p, c) => `${p} ne porte pas ${c}.`, q: (c) => `Qui porte ${c} ?`, regle: 'Chaque enfant porte un seul bonnet, et les bonnets sont tous de couleurs différentes.', v: 'porte' },
  { choses: ['la pomme', 'la banane', 'la poire'], titres: ['pomme', 'banane', 'poire'], a: (p, c) => `${p} mange ${c}.`, na: (p, c) => `${p} ne mange pas ${c}.`, q: (c) => `Qui mange ${c} ?`, regle: 'Chaque enfant mange un seul fruit, et ce sont tous des fruits différents.', v: 'mange' },
  { choses: ['le vélo', 'la trottinette', 'le skate'], titres: ['vélo', 'trottinette', 'skate'], a: (p, c) => `${p} a ${c}.`, na: (p, c) => `${p} n'a pas ${c}.`, q: (c) => `Qui a ${c} ?`, regle: 'Chaque enfant a un seul jouet, et ce sont tous des jouets différents.', v: 'a' },
];
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const compatibles = (indices) => PERMS.filter((p) => indices.every(([e, c, oui]) => (p[e] === c) === oui));
const vide = '<button type="button" class="m-case" aria-label="Case à remplir">&nbsp;</button>';
const grilleVide = (enfants, th) => tableau2(enfants, th.titres, enfants.map(() => th.titres.map(() => vide)));
const liste = (l) => `<ul class="indices">${l.map((x) => `<li>${x}</li>`).join('')}</ul>`;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['croix', 'derniere', 'croix', 'enigme'], ['enigme', 'derniere', 'enigme', 'croix'], ['enigme', 'complete', 'enigme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), t = choisir(rnd, [0, 1, 2, 3]), th = THEMES[t], enfants = melanger([...PRENOMS], rnd).slice(0, 3), sol = choisir(rnd, PERMS);
    if (type === 'croix') {
      // Un indice, une case : ✓ ou ✗ ?
      const e = choisir(rnd, [0, 1, 2]), c = choisir(rnd, [0, 1, 2]), oui = rnd() < 0.5, phrase = (oui ? th.a : th.na)(enfants[e], th.choses[c]);
      return { type, t, enfants, e, c, oui, id: `x-${t}-${enfants[e]}-${c}-${oui}`, enonce: `Indice : « ${phrase} » Que mets-tu dans la case ${enfants[e]}-${th.titres[c]} ?`, choix: ['✓', '✗'], bonne: oui ? '✓' : '✗' };
    }
    if (type === 'derniere') {
      // Une ligne avec deux ✗ : la dernière case est ✓.
      const e = choisir(rnd, [0, 1, 2]), c = sol[e], cases = enfants.map((_, i) => th.titres.map((__, j) => (i === e && j !== c ? '✗' : '&nbsp;')));
      return { type, t, enfants, e, c, id: `d-${t}-${enfants.join('')}-${e}-${c}`, enonce: `${elider(`Dans la ligne de ${enfants[e]}, il y a deux ✗.`)} Complète : « ${enfants[e]} ${th.v} … »${dessin(tableau2(enfants, th.titres, cases))}`, choix: [...th.choses], bonne: th.choses[c] };
    }
    // Une énigme complète : les indices mènent à une seule solution.
    const tous = [];
    for (let e = 0; e < 3; e++) for (let c = 0; c < 3; c++) tous.push([e, c, sol[e] === c]);
    let indices = [];
    if (niveau === 0) indices.push(choisir(rnd, tous.filter((x) => x[2])));
    for (const x of melanger(tous.filter((y) => (niveau === 2 ? !y[2] : true) && !indices.includes(y)), rnd)) { if (compatibles(indices).length === 1) break; if (compatibles([...indices, x]).length < compatibles(indices).length) indices.push(x); }
    if (compatibles(indices).length !== 1 || indices.length > 4) return null;
    indices = melanger(indices, rnd);
    const lignes = indices.map(([e, ch, oui]) => (oui ? th.a : th.na)(enfants[e], th.choses[ch]));
    const base = { t, enfants, sol, indices, consigneVoix: lignes.join(' ') };
    if (type === 'complete') {
      const phrase = (p) => enfants.map((n, e) => `${n} : ${th.titres[p[e]]}`).join(', ');
      const faux = melanger(PERMS.filter((p) => p.join('') !== sol.join('')), rnd).slice(0, 2);
      return { ...base, type, id: `s-${t}-${sol.join('')}-${indices.map((x) => x.join('')).sort().join('.')}`, enonce: `Lis les indices et trouve la solution complète. ${th.regle}${liste(lignes)}${dessin(grilleVide(enfants, th))}`, choix: melanger([phrase(sol), ...faux.map(phrase)], rnd), bonne: phrase(sol) };
    }
    const donnees = indices.filter((x) => x[2]).map((x) => x[1]), libres = [0, 1, 2].filter((x) => !donnees.includes(x));
    if (!libres.length) return null;
    const c = choisir(rnd, libres);
    return { ...base, type: 'enigme', c, id: `e-${t}-${sol.join('')}-${indices.map((x) => x.join('')).sort().join('.')}-${c}`, enonce: `Lis les indices. ${th.regle}${liste(lignes)}<b>${th.q(th.choses[c])}</b>${dessin(grilleVide(enfants, th))}`, consigneVoix: `${lignes.join(' ')} ${th.q(th.choses[c])}`, choix: [...enfants], bonne: enfants[sol.indexOf(c)] };
  });
}

// Le raisonnement pas à pas, dans l'ordre où l'enfant remplit le tableau ; null si les cases « seules » ne suffisent pas.
const deDe = (p) => (/^[AEIOUÉÈH]/.test(p) ? `d'${p}` : `de ${p}`);
function raisonnement(q, fini) {
  const th = THEMES[q.t], E = q.enfants, T = th.titres, g = E.map(() => [null, null, null]), et = [];
  const oui = (e, c, debut) => {
    g[e][c] = true; const autres = []; let ligne = 0;
    for (let k = 0; k < 3; k++) { if (k !== c && g[e][k] === null) { g[e][k] = false; ligne++; } if (k !== e && g[k][c] === null) { g[k][c] = false; autres.push(E[k]); } }
    et.push(`${debut} ✓ pour ${E[e]} et « ${T[c]} ».${autres.length ? ` Personne d'autre ne peut avoir « ${T[c]} » : ✗ pour ${autres.join(' et ')}.` : ''}${ligne ? ` ${E[e]} n'a rien d'autre : ✗ dans le reste de sa ligne.` : ''}`);
  };
  q.indices.filter((x) => x[2]).forEach(([e, c]) => { if (!fini(g)) oui(e, c, `Indice : ${th.a(E[e], th.choses[c]).replace(/\.$/, '')}.`); });
  const non = q.indices.filter((x) => !x[2] && g[x[0]][x[1]] === null);
  if (non.length && !fini(g)) { non.forEach(([e, c]) => { g[e][c] = false; }); et.push(`Les indices « non » : ✗ pour ${non.map(([e, c]) => `${E[e]} et « ${T[c]} »`).join(', ')}.`); }
  for (let tour = 0; tour < 6 && !fini(g); tour++) {
    const e = g.findIndex((l) => !l.includes(true) && l.filter((x) => x === null).length === 1);
    if (e >= 0) { oui(e, g[e].indexOf(null), `Dans la ligne ${deDe(E[e])}, il ne reste qu'une case libre :`); continue; }
    const c = [0, 1, 2].find((k) => !g.some((l) => l[k] === true) && g.filter((l) => l[k] === null).length === 1);
    if (c === undefined) return null;
    oui(g.findIndex((l) => l[c] === null), c, `Dans la colonne « ${T[c]} », il ne reste qu'une case libre :`);
  }
  return fini(g) ? et : null;
}

export function explication(q) {
  const th = THEMES[q.t];
  if (q.type === 'croix') return `<p>${q.oui ? `L'indice dit que c'est vrai : c'est sûr, je mets <b>✓</b>. Puis je mets ✗ dans le reste de la ligne et de la colonne.` : `L'indice dit que c'est impossible : je mets <b>✗</b>.`}</p>`;
  if (q.type === 'derniere') return `<p>${q.enfants[q.e]} a une seule chose. Deux cases sont barrées : la dernière est forcément ✓. ${q.enfants[q.e]} ${th.v} <b>${q.bonne}</b>.</p>`;
  const cases = q.enfants.map((_, e) => th.titres.map((__, c) => (q.sol[e] === c ? '✓' : '✗')));
  const etapes = raisonnement(q, q.type === 'complete' ? (g) => g.every((l) => l.includes(true)) : (g) => g.some((l) => l[q.c] === true));
  if (etapes) return `<p>Je note chaque indice dans le tableau : ✓ quand c'est sûr, ✗ quand c'est impossible.</p><ol class="etapes">${etapes.map((x) => `<li>${x}</li>`).join('')}</ol>${dessin(tableau2(q.enfants, th.titres, cases))}<p>Réponse : <b>${q.bonne}</b>.</p>`;
  return `<p>Je note chaque indice dans le tableau (✓ sûr, ✗ impossible). Dans chaque ligne et chaque colonne, il n'y a qu'un seul ✓ : quand deux cases sont barrées, la troisième est ✓.</p>${dessin(tableau2(q.enfants, th.titres, cases))}<p>Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'enigme' ? `C'est bien ${q.bonne}.` : '');
