// P6 · Données et logique · « Énigmes logiques (25 cases) »
// (référentiel FWB, 6e primaire, bloc 4.1 : résoudre des problèmes de logique déductive avec un tableau à double entrée
// de 25 cases au plus). Nouveau en 6e : les indices « ni… ni… » (deux croix), « ni X ni Y » et « l'enfant qui … est plus
// âgé que X » (X n'est pas cet enfant : une croix). Chaque énigme est vérifiée : une seule solution.
import { choisir, melanger, entre } from '../../outils.js';
import { PRENOMS } from '../../contextes.js';
import { tableau2 } from '../../dessins-geo.js';
import { dessin, situation } from '../p4/geo.js';
import * as P5 from '../p5/enigmes-logiques.js';
import { lecon } from './geo6.js';

export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: '16 cases ; « ni… ni… »', emoji: '1f331' },
  { nom: 'Entrainement', detail: '25 cases ; « plus âgé que »', emoji: '1f680' },
  { nom: 'Défi', detail: '25 cases, indices tous mélangés', emoji: '1f3c6' },
];
const du = (c) => c.replace(/^le /, 'du ').replace(/^la /, 'de la ');
const sansArt = (c) => c.replace(/^(le |la )/, '');
const deP = (p) => (/^[AEIOUÉH]/.test(p) ? `d'${p}` : `de ${p}`);
const que = (p) => (/^[AEIOUÉH]/.test(p) ? `qu'${p}` : `que ${p}`);
const THEMES = [
  { choses: ['le foot', 'la natation', 'la danse', 'le judo', 'le tennis'], verbe: 'fait', verbes: 'font',
    a: (p, c) => `${p} fait ${du(c)}.`, na: (p, c) => `${p} ne fait pas ${/^[aeiouéh]/.test(sansArt(c)) ? 'd\'' : 'de '}${sansArt(c)}.`,
    nini: (p, c, d) => `${p} ne fait ni ${sansArt(c)} ni ${sansArt(d)}.`, ninis: (p, q, c) => `Ni ${p} ni ${q} ne font ${/^[aeiouéh]/.test(sansArt(c)) ? 'd\'' : 'de '}${sansArt(c)}.`,
    age: (p, c) => `L'enfant qui fait ${du(c)} est plus âgé ${que(p)}.`, qui: (c) => `Qui fait ${du(c)} ?`, quoi: (p) => `Quel sport fait ${p} ?` },
  { choses: ['le piano', 'la guitare', 'le violon', 'la flute', 'la batterie'], verbe: 'joue', verbes: 'jouent',
    a: (p, c) => `${p} joue ${du(c)}.`, na: (p, c) => `${p} ne joue pas ${/^[aeiouéh]/.test(sansArt(c)) ? 'd\'' : 'de '}${sansArt(c)}.`,
    nini: (p, c, d) => `${p} ne joue ni ${du(c)} ni ${du(d)}.`, ninis: (p, q, c) => `Ni ${p} ni ${q} ne jouent ${/^[aeiouéh]/.test(sansArt(c)) ? 'd\'' : 'de '}${sansArt(c)}.`,
    age: (p, c) => `L'enfant qui joue ${du(c)} est plus âgé ${que(p)}.`, qui: (c) => `Qui joue ${du(c)} ?`, quoi: (p) => `De quel instrument joue ${p} ?` },
  { choses: ['le chat', 'le chien', 'le lapin', 'le hamster', 'le perroquet'],
    a: (p, c) => `${p} a ${c.replace(/^le /, 'un ')}.`, na: (p, c) => `${p} n'a pas de ${sansArt(c)}.`,
    nini: (p, c, d) => `${p} n'a ni ${sansArt(c)} ni ${sansArt(d)}.`, ninis: (p, q, c) => `Ni ${p} ni ${q} n'ont de ${sansArt(c)}.`,
    age: (p, c) => `L'enfant qui a ${c} est plus âgé ${que(p)}.`, qui: (c) => `Qui a ${c} ?`, quoi: (p) => `Quel animal a ${p} ?` },
  { choses: ['la tarte', 'la glace', 'la crêpe', 'la gaufre', 'le yaourt'],
    a: (p, c) => `${p} mange ${c}.`, na: (p, c) => `${p} ne mange pas ${c}.`,
    nini: (p, c, d) => `${p} ne mange ni ${c} ni ${d}.`, ninis: (p, q, c) => `Ni ${p} ni ${q} ne mangent ${c}.`,
    age: (p, c) => `L'enfant qui mange ${c} est plus âgé ${que(p)}.`, qui: (c) => `Qui mange ${c} ?`, quoi: (p) => `Quel dessert mange ${p} ?` },
];
const perms = (n) => { const r = []; const f = (a, rest) => (rest.length ? rest.forEach((x, i) => f([...a, x], rest.filter((_, j) => j !== i))) : r.push(a)); f([], [...Array(n).keys()]); return r; };
const PERMS = { 4: perms(4), 5: perms(5) };
// Un indice = { sorte, cases: [[enfant, chose, oui]] }.
export const compatibles = (n, indices) => PERMS[n].filter((p) => indices.every((i) => i.cases.every(([e, c, oui]) => (p[e] === c) === oui)));
const texteIndice = (th, enf, i) => {
  const [[e, c], x] = i.cases, ch = th.choses;
  return { oui: () => th.a(enf[e], ch[c]), non: () => th.na(enf[e], ch[c]), nini: () => th.nini(enf[e], ch[c], ch[x[1]]), ninis: () => th.ninis(enf[e], enf[x[0]], ch[c]), age: () => th.age(enf[e], ch[c]) }[i.sorte]();
};
const vide = '<button type="button" class="m-case" aria-label="Case à remplir">&nbsp;</button>';
function enigme(niveau, rnd, n) {
  const sol = choisir(rnd, PERMS[n]), cand = [];
  for (let e = 0; e < n; e++) for (let c = 0; c < n; c++) {
    if (sol[e] === c) { cand.push({ sorte: 'oui', cases: [[e, c, true]] }); continue; }
    cand.push({ sorte: choisir(rnd, ['non', 'age']), cases: [[e, c, false]] });
    for (let d = c + 1; d < n; d++) if (sol[e] !== d) cand.push({ sorte: 'nini', cases: [[e, c, false], [e, d, false]] });
    for (let f = e + 1; f < n; f++) if (sol[f] !== c) cand.push({ sorte: 'ninis', cases: [[e, c, false], [f, c, false]] });
  }
  const maxOui = [1, 1, 0][niveau], maxInd = [6, 8, 9][niveau];
  let ind = [];
  for (const x of melanger(cand, rnd)) {
    const k = compatibles(n, ind).length;
    if (k === 1) break;
    if (x.sorte === 'oui' && ind.filter((y) => y.sorte === 'oui').length >= maxOui) continue;
    if (x.cases.some(([e, c]) => ind.some((y) => y.cases.some(([f, d]) => f === e && d === c)))) continue;
    if (compatibles(n, [...ind, x]).length < k) ind.push(x);
  }
  // On retire les indices devenus inutiles : il ne reste que ceux dont on a besoin.
  for (let i = ind.length - 1; i >= 0; i--) { const sans = ind.filter((_, j) => j !== i); if (compatibles(n, sans).length === 1) ind = sans; }
  // « L'enfant qui fait c est plus âgé que p » : jamais de cercle (A plus âgé que B, et B plus âgé que A).
  const ages = ind.filter((i) => i.sorte === 'age').map((i) => [sol.indexOf(i.cases[0][1]), i.cases[0][0]]);
  const cercle = (a, vus = new Set()) => ages.some(([x, y]) => x === a && (vus.has(y) || cercle(y, new Set([...vus, y]))));
  if (ages.some(([x]) => cercle(x, new Set([x])))) return null;
  if (compatibles(n, ind).length !== 1 || ind.length > maxInd || !ind.some((i) => i.sorte === 'nini' || i.sorte === 'ninis')) return null;
  return { sol, ind: melanger(ind, rnd) };
}
const propres = {
  nini: (niveau, rnd) => {
    const t = entre(rnd, 0, THEMES.length - 1), th = THEMES[t], [p] = melanger([...PRENOMS], rnd), [c, d, f] = melanger([0, 1, 2, 3, 4], rnd);
    const bonne = `${sansArt(th.choses[c])} et ${sansArt(th.choses[d])}`;
    return situation({ id: `n-${t}-${p}-${c}${d}${f}`, question: `Indice : « ${th.nini(p, th.choses[c], th.choses[d])} » Dans quelles cases de la ligne ${deP(p)} mets-tu une croix ✗ ?`,
      choix: melanger([bonne, `${sansArt(th.choses[c])} seulement`, `toutes, sauf ${sansArt(th.choses[c])} et ${sansArt(th.choses[d])}`], rnd), bonne,
      pourquoi: `« Ni… ni… » veut dire : pas l'un, et pas l'autre. Je mets deux croix : ${p} – ${sansArt(th.choses[c])} et ${p} – ${sansArt(th.choses[d])}. L'indice ne dit pas ce que ${p} choisit.` });
  },
  age: (niveau, rnd) => {
    const t = entre(rnd, 0, THEMES.length - 1), th = THEMES[t], [p, q] = melanger([...PRENOMS], rnd), c = entre(rnd, 0, 4), autre = rnd() < 0.5;
    return situation({ id: `a-${t}-${p}-${q}-${c}-${autre}`, question: `Indice : « ${th.age(p, th.choses[c])} » Que mets-tu dans la case ${autre ? q : p} – ${sansArt(th.choses[c])} ?`, choix: ['✓', '✗', 'je ne peux pas savoir'], bonne: autre ? 'je ne peux pas savoir' : '✗',
      pourquoi: autre ? `L'indice parle ${deP(p)}, pas ${deP(q)}. Pour ${q}, on ne peut pas encore savoir.` : `Personne ne peut être plus âgé que soi-même : ce n'est donc pas ${p}. Je mets une croix.` });
  },
  enigme4: (niveau, rnd) => propres.enigme(niveau, rnd, 4),
  enigme: (niveau, rnd, n = 5) => {
    const g = enigme(niveau, rnd, n);
    if (!g) return null;
    const t = entre(rnd, 0, THEMES.length - 1), th = THEMES[t], enf = melanger([...PRENOMS], rnd).slice(0, n), titres = th.choses.slice(0, n).map(sansArt), choses = th.choses.slice(0, n);
    const lignes = g.ind.map((i) => texteIndice({ ...th, choses }, enf, i));
    const intro = `Lis les indices. Chaque enfant a une seule chose du tableau, et deux enfants n'ont jamais la même. Remplis le tableau (✓ ou ✗) pour t'aider.<ul class="indices">${lignes.map((l) => `<li>${l}</li>`).join('')}</ul>`;
    const grille = tableau2(enf, titres, enf.map(() => titres.map(() => vide)));
    const sorte = choisir(rnd, ['qui', 'quoi']), k = entre(rnd, 0, n - 1), question = sorte === 'qui' ? th.qui(choses[k]) : th.quoi(enf[k]);
    // La réponse ne doit pas être donnée telle quelle par un indice « oui ».
    if (g.ind.some((i) => i.cases.some(([e, c, v]) => v && (sorte === 'qui' ? c === k : e === k)))) return null;
    const bonne = sorte === 'qui' ? enf[g.sol.indexOf(k)] : titres[g.sol[k]];
    return { type: 'enigme', t, n, enf, titres, sol: g.sol, sorte, k, id: `e${n}-${t}-${g.sol.join('')}-${g.ind.map((i) => i.sorte + i.cases.flat().map(Number).join('')).sort().join('.')}-${sorte}${k}`, enonce: `${intro}<b>${question}</b>${dessin(grille)}`, consigneVoix: `${lignes.join(' ')} ${question}`, choix: sorte === 'qui' ? [...enf] : [...titres], bonne };
  },
  quelIndice: (niveau, rnd) => {
    const t = entre(rnd, 0, THEMES.length - 1), th = THEMES[t], enf = melanger([...PRENOMS], rnd).slice(0, 3), [c, d, f] = melanger([0, 1, 2, 3, 4], rnd);
    const ch = th.choses, bon = choisir(rnd, [th.na(enf[0], ch[c]), th.nini(enf[0], ch[d], ch[c]), th.age(enf[0], ch[c]), th.ninis(enf[1], enf[0], ch[c])]);
    const faux = [th.na(enf[0], ch[f]), th.na(enf[1], ch[c]), th.age(enf[2], ch[c])];
    return situation({ id: `q-${t}-${enf.join()}-${c}${d}${f}-${bon.length}`, question: `Quel indice permet de mettre une croix ✗ dans la case ${enf[0]} – ${sansArt(ch[c])} ?`, choix: melanger([bon, ...melanger(faux, rnd).slice(0, 2)], rnd), bonne: bon,
      pourquoi: `« ${bon} » dit que ${enf[0]} n'a pas ce choix-là : ${sansArt(ch[c])}. Les autres indices parlent d'autres cases.` });
  },
};
export const { creerQuestion, estJuste, explication, bravo, texte } = lecon({
  propres,
  repris: { regle: [P5, 0, 'regle'] },
  plan: [['regle', 'enigme4', 'nini', 'age', 'enigme4'], ['enigme', 'nini', 'age', 'enigme', 'quelIndice'], ['enigme', 'enigme', 'quelIndice', 'enigme']],
  explication: (q) => {
    const th = THEMES[q.t], titres = th.choses.slice(0, q.n).map(sansArt), cases = q.enf.map((_, e) => titres.map((__, c) => (q.sol[e] === c ? '✓' : '✗')));
    const debut = '<p>Je note chaque indice. « Ne… pas » et « plus âgé que » donnent une ✗. « Ni… ni… » donne deux ✗. Quand une ligne ou une colonne n\'a plus qu\'une case libre, c\'est un ✓. Après chaque ✓, je relis les indices.</p>';
    const decisif = q.sorte === 'quoi' ? `Dans la ligne ${deP(q.enf[q.k])}, il y a ✗ partout sauf pour <b>${q.bonne}</b>.` : `Dans la colonne « ${titres[q.k]} », il y a ✗ partout sauf pour <b>${q.bonne}</b>.`;
    return `${debut}${dessin(tableau2(q.enf, titres, cases))}<p>${decisif}</p>`;
  },
  bravo: (q) => `C'est bien ${q.bonne}.`,
});
