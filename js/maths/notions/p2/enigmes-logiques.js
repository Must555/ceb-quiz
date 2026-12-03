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
  { choses: ['le chat', 'le chien', 'le lapin'], titres: ['chat', 'chien', 'lapin'], a: (p, c) => `${p} a ${c}.`, na: (p, c) => `${p} n'a pas ${c}.`, q: (c) => `Qui a ${c} ?`, v: 'a' },
  { choses: ['le bonnet rouge', 'le bonnet bleu', 'le bonnet vert'], titres: ['rouge', 'bleu', 'vert'], a: (p, c) => `${p} porte ${c}.`, na: (p, c) => `${p} ne porte pas ${c}.`, q: (c) => `Qui porte ${c} ?`, v: 'porte' },
  { choses: ['la pomme', 'la banane', 'la poire'], titres: ['pomme', 'banane', 'poire'], a: (p, c) => `${p} mange ${c}.`, na: (p, c) => `${p} ne mange pas ${c}.`, q: (c) => `Qui mange ${c} ?`, v: 'mange' },
  { choses: ['le vélo', 'la trottinette', 'le skate'], titres: ['vélo', 'trottinette', 'skate'], a: (p, c) => `${p} a ${c}.`, na: (p, c) => `${p} n'a pas ${c}.`, q: (c) => `Qui a ${c} ?`, v: 'a' },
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
      return { ...base, type, id: `s-${t}-${sol.join('')}-${indices.map((x) => x.join('')).sort().join('.')}`, enonce: `Lis les indices et trouve la solution complète. Chaque enfant a une seule chose, et toutes les choses sont différentes.${liste(lignes)}${dessin(grilleVide(enfants, th))}`, choix: melanger([phrase(sol), ...faux.map(phrase)], rnd), bonne: phrase(sol) };
    }
    const donnees = indices.filter((x) => x[2]).map((x) => x[1]), libres = [0, 1, 2].filter((x) => !donnees.includes(x));
    if (!libres.length) return null;
    const c = choisir(rnd, libres);
    return { ...base, type: 'enigme', c, id: `e-${t}-${sol.join('')}-${indices.map((x) => x.join('')).sort().join('.')}-${c}`, enonce: `Lis les indices. Chaque enfant a une seule chose, et toutes les choses sont différentes.${liste(lignes)}<b>${th.q(th.choses[c])}</b>${dessin(grilleVide(enfants, th))}`, consigneVoix: `${lignes.join(' ')} ${th.q(th.choses[c])}`, choix: [...enfants], bonne: enfants[sol.indexOf(c)] };
  });
}

export function explication(q) {
  const th = THEMES[q.t];
  if (q.type === 'croix') return `<p>${q.oui ? `L'indice dit que c'est vrai : c'est sûr, je mets <b>✓</b>. Puis je mets ✗ dans le reste de la ligne et de la colonne.` : `L'indice dit que c'est impossible : je mets <b>✗</b>.`}</p>`;
  if (q.type === 'derniere') return `<p>${q.enfants[q.e]} a une seule chose. Deux cases sont barrées : la dernière est forcément ✓. ${q.enfants[q.e]} ${th.v} <b>${q.bonne}</b>.</p>`;
  const cases = q.enfants.map((_, e) => th.titres.map((__, c) => (q.sol[e] === c ? '✓' : '✗')));
  return `<p>Je note chaque indice dans le tableau (✓ sûr, ✗ impossible). Dans chaque ligne et chaque colonne, il n'y a qu'un seul ✓ : quand deux cases sont barrées, la troisième est ✓.</p>${dessin(tableau2(q.enfants, th.titres, cases))}<p>Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'enigme' ? `C'est bien ${q.bonne}.` : '');
