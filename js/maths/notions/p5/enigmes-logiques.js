// P5 · Données et logique · « Énigmes logiques (25 cases) »
// (référentiel FWB, 5e primaire, bloc 4.1, p. 92-93 : résoudre des problèmes de logique déductive en complétant un
// tableau à double entrée limité à 25 cases). Chaque énigme est vérifiée : une seule solution.
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { PRENOMS } from '../../contextes.js';
import { tableau2 } from '../../dessins-geo.js';
import { dessin, situation, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Les règles du tableau, des indices « oui »', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Des indices « oui » et « non »', emoji: '1f680' },
  { nom: 'Défi', detail: 'Presque uniquement des indices « non »', emoji: '1f3c6' },
];
const du = (c) => c.replace(/^le /, 'du ').replace(/^la /, 'de la ').replace(/^l'/, 'de l\'');
const de = (c) => c.replace(/^(le |la |l')/, (m) => (m === 'l\'' ? 'd\'' : 'de ')).replace(/^de ([aeiouéh])/, 'd\'$1');
const THEMES = [
  { choses: ['le football', 'la natation', 'la danse', 'le judo', 'le tennis'], titres: ['football', 'natation', 'danse', 'judo', 'tennis'], a: (p, c) => `${p} fait ${du(c)}.`, na: (p, c) => `${p} ne fait pas ${de(c)}.`, qui: (c) => `Qui fait ${du(c)} ?`, quoi: (p) => `Quel sport fait ${p} ?` },
  { choses: ['le piano', 'la guitare', 'le violon', 'la flute', 'la batterie'], titres: ['piano', 'guitare', 'violon', 'flute', 'batterie'], a: (p, c) => `${p} joue ${du(c)}.`, na: (p, c) => `${p} ne joue pas ${de(c)}.`, qui: (c) => `Qui joue ${du(c)} ?`, quoi: (p) => `De quel instrument joue ${p} ?` },
  { choses: ['le chat', 'le chien', 'le lapin', 'le hamster', 'le perroquet'], titres: ['chat', 'chien', 'lapin', 'hamster', 'perroquet'], a: (p, c) => `${p} a ${c.replace(/^le /, 'un ')}.`, na: (p, c) => `${p} n'a pas de ${c.replace(/^le /, '')}.`, qui: (c) => `Qui a ${c.replace(/^le /, 'un ')} ?`, quoi: (p) => `Quel animal a ${p} ?` },
  { choses: ['le vélo rouge', 'le vélo bleu', 'le vélo vert', 'le vélo jaune', 'le vélo noir'], titres: ['rouge', 'bleu', 'vert', 'jaune', 'noir'], a: (p, c) => `${p} a ${c}.`, na: (p, c) => `${p} n'a pas ${c}.`, qui: (c) => `Qui a ${c} ?`, quoi: (p) => `Quel vélo a ${p} ?` },
];
const PERMS = (() => { const r = []; const f = (a, rest) => (rest.length ? rest.forEach((x, i) => f([...a, x], rest.filter((_, j) => j !== i))) : r.push(a)); f([], [0, 1, 2, 3, 4]); return r; })();
export const compatibles = (indices) => PERMS.filter((p) => indices.every(([e, c, oui]) => (p[e] === c) === oui));
const vide = '<button type="button" class="m-case" aria-label="Case à remplir">&nbsp;</button>';

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['regle', 'enigme', 'regle', 'case'], ['enigme', 'case', 'enigme', 'regle'], ['enigme', 'enigme', 'case']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), t = Math.floor(rnd() * THEMES.length), th = THEMES[t], enfants = melanger([...PRENOMS], rnd).slice(0, 5);
    if (type === 'regle') { // les règles du tableau, sur une ligne
      const e = Math.floor(rnd() * 5), c = Math.floor(rnd() * 5), sorte = choisir(rnd, ['oui', 'quatre', 'colonne']), autre = (c + 1 + Math.floor(rnd() * 4)) % 5;
      if (sorte === 'oui') return situation({ id: `r-o-${t}-${e}${c}${autre}`, question: `Indice : « ${th.a(enfants[e], th.choses[c])} » Que mets-tu dans la case ${enfants[e]} – ${th.titres[autre]} ?`, choix: ['✓', '✗', 'je ne peux pas savoir'], bonne: '✗', pourquoi: `${enfants[e]} n'a qu'une réponse : ${th.titres[c]}. Toutes les autres cases de sa ligne reçoivent ✗.` });
      if (sorte === 'quatre') return situation({ id: `r-q-${t}-${e}${c}`, question: `Dans la ligne de ${enfants[e]}, il y a déjà 4 ✗. Seule la case « ${th.titres[c]} » est vide. Que mets-tu dedans ?`, choix: ['✓', '✗', 'je ne peux pas savoir'], bonne: '✓', pourquoi: `${enfants[e]} a forcément une réponse : c'est la seule case qui reste, « ${th.titres[c]} ». ✓` });
      const e2 = (e + 1 + Math.floor(rnd() * 4)) % 5;
      return situation({ id: `r-c-${t}-${e}${c}${e2}`, question: `Indice : « ${th.a(enfants[e], th.choses[c])} » Que mets-tu dans la case ${enfants[e2]} – ${th.titres[c]} ?`, choix: ['✓', '✗', 'je ne peux pas savoir'], bonne: '✗', pourquoi: `« ${th.titres[c]} » ne va qu'à une seule personne, ${enfants[e]}. Les autres cases de la colonne reçoivent ✗.` });
    }
    // une énigme complète, vérifiée
    const sol = choisir(rnd, PERMS), tous = []; for (let e = 0; e < 5; e++) for (let c = 0; c < 5; c++) tous.push([e, c, sol[e] === c]);
    const maxOui = [3, 2, 1][niveau], maxInd = [8, 9, 11][niveau];
    let indices = [];
    for (const x of melanger(tous, rnd)) {
      if (compatibles(indices).length === 1) break;
      if (x[2] && indices.filter((y) => y[2]).length >= maxOui) continue;
      if (compatibles([...indices, x]).length < compatibles(indices).length) indices.push(x);
    }
    if (compatibles(indices).length !== 1 || indices.length > maxInd) return null;
    indices = melanger(indices, rnd);
    const lignes = indices.map(([e, c, oui]) => (oui ? th.a : th.na)(enfants[e], th.choses[c])), grille = tableau2(enfants, th.titres, enfants.map(() => th.titres.map(() => vide)));
    const intro = `Lis les indices. Chaque enfant a une seule chose du tableau, et deux enfants n'ont jamais la même. Remplis le tableau (✓ ou ✗) pour t'aider.<ul class="indices">${lignes.map((l) => `<li>${l}</li>`).join('')}</ul>`;
    if (type === 'case') { // une case précise, qui n'est pas donnée par un indice
      const libres = tous.filter(([e, c]) => !indices.some((x) => x[0] === e && x[1] === c)), [e, c, oui] = choisir(rnd, libres);
      return { type, th: t, enfants, sol, e, c, id: `c-${t}-${sol.join('')}-${indices.map((x) => x.join('')).sort().join('.')}-${e}${c}`, enonce: `${intro}<b>Que mets-tu dans la case ${enfants[e]} – ${th.titres[c]} ?</b>${dessin(grille)}`, consigneVoix: `${lignes.join(' ')} Que mets-tu dans la case ${enfants[e]}, ${th.titres[c]} ?`, choix: ['✓', '✗'], bonne: oui ? '✓' : '✗' };
    }
    const donnes = indices.filter((x) => x[2]), sorte = choisir(rnd, ['qui', 'quoi']), libres = [0, 1, 2, 3, 4].filter((k) => !donnes.some((x) => (sorte === 'qui' ? x[1] : x[0]) === k));
    if (!libres.length) return null;
    const k = choisir(rnd, libres), question = sorte === 'qui' ? th.qui(th.choses[k]) : th.quoi(enfants[k]), bonne = sorte === 'qui' ? enfants[sol.indexOf(k)] : th.titres[sol[k]];
    return { type: 'enigme', th: t, enfants, sol, sorte, k, id: `e-${t}-${sol.join('')}-${indices.map((x) => x.join('')).sort().join('.')}-${sorte}${k}`, enonce: `${intro}<b>${question}</b>${dessin(grille)}`, consigneVoix: `${lignes.join(' ')} ${question}`, choix: sorte === 'qui' ? [...enfants] : [...th.titres], bonne };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const th = THEMES[q.th], cases = q.enfants.map((_, e) => th.titres.map((__, c) => (q.sol[e] === c ? '✓' : '✗')));
  const debut = '<p>Je note chaque indice : ✓ pour « oui », ✗ pour « non ». Après un ✓, je mets des ✗ dans le reste de sa ligne et de sa colonne. Quand il ne reste qu\'une case libre dans une ligne ou une colonne, c\'est un ✓.</p>';
  if (q.type === 'case') return `${debut}${dessin(tableau2(q.enfants, th.titres, cases))}<p>${q.enfants[q.e]} : ${th.titres[q.sol[q.e]]}. La case ${q.enfants[q.e]} – ${th.titres[q.c]} reçoit donc <b>${q.bonne}</b>.</p>`;
  const decisif = q.sorte === 'quoi' ? `Dans la ligne ${/^[AEIOUÉÈH]/.test(q.enfants[q.k]) ? 'd\'' : 'de '}${q.enfants[q.k]}, il y a ✗ partout sauf pour <b>${q.bonne}</b>.` : `Dans la colonne « ${th.titres[q.k]} », il y a ✗ partout sauf pour <b>${q.bonne}</b>.`;
  return `${debut}${dessin(tableau2(q.enfants, th.titres, cases))}<p>${decisif}</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : `C'est bien ${q.bonne}.`);
