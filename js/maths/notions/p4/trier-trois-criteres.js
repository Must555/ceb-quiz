// P4 · Données et logique · « Trier avec trois critères ; arbres, tableaux, diagrammes »
// (référentiel FWB, 4e primaire, bloc 4.1, p. 77 : trier selon trois critères considérés successivement ; classer ;
// déterminer le critère d'une organisation ; deux ensembles avec intersection, arbre dichotomique à trois critères,
// tableau à double entrée, diagramme à bandes ; prélever des informations et résoudre des problèmes).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { jeton, ensembles, tableau2 } from '../../dessins-geo.js';
import { venn, arbre, diagramme } from '../../dessins-geo4.js';
import { dessin, maj, estJuste } from './geo.js';

// Les problèmes sont posés sur les données lues (totaux, « combien de plus ») : pas de problème de calcul à part.
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Où va ce jeton ? Lire un tableau', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Arbre, ensembles, diagramme', emoji: '1f680' },
  { nom: 'Défi', detail: 'Trouver le critère, l\'échelle', emoji: '1f3c6' },
];
const FORMES = ['carre', 'disque', 'triangle'], COULEURS = ['rouge', 'bleu', 'jaune'];
const NOMF = { carre: 'carré', disque: 'disque', triangle: 'triangle' };
// Propriétés « a ou n'a pas » : [critère, valeur, titre au masculin].
const PROPS = [...COULEURS.map((c) => ['couleur', c, c]), ...FORMES.map((f) => ['forme', f, NOMF[f]]), ['grand', true, 'grand']];
const a = (o, [crit, val]) => o[crit] === val;
const decrire = (o) => `${o.grand ? 'grand' : 'petit'} ${NOMF[o.forme]} ${o.couleur}`;
const objet = (rnd) => ({ forme: choisir(rnd, FORMES), couleur: choisir(rnd, COULEURS), grand: rnd() < 0.5 });
const cleO = (o) => `${o.forme[0]}${o.couleur[0]}${o.grand ? 'G' : 'p'}`;
const zone = (o, P, Q) => (a(o, P) && a(o, Q) ? 'AB' : a(o, P) ? 'A' : a(o, Q) ? 'B' : 'dehors');
const deux = (rnd) => { const P = choisir(rnd, PROPS); return [P, choisir(rnd, PROPS.filter((x) => x[0] !== P[0]))]; };
const SPORTS = ['football', 'natation', 'danse', 'judo'];
const TRANSPORTS = ['à pied', 'à vélo', 'en voiture', 'en bus'];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['zone', 'zone', 'tableau', 'diagramme'], ['compter', 'arbre', 'diagramme', 'tableau'], ['arbre', 'compter', 'critere', 'diagramme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'zone') {
      const [P, Q] = deux(rnd), o = objet(rnd), z = zone(o, P, Q);
      const choix = [`seulement dans « ${P[2]} »`, `seulement dans « ${Q[2]} »`, 'au milieu, dans les deux', 'dehors'];
      return { type, P, Q, o, z, id: `z-${P[1]}-${Q[1]}-${cleO(o)}`, enonce: `Où faut-il placer ce jeton (${decrire(o)}) ?${dessin(jeton(o), venn(P[2], Q[2], []))}`, choix, bonne: choix[['A', 'B', 'AB', 'dehors'].indexOf(z)] };
    }
    if (type === 'compter') {
      const [P, Q] = deux(rnd), objs = Array.from({ length: entre(rnd, 7, 10) }, () => objet(rnd)).map((o) => ({ ...o, zone: zone(o, P, Q) }));
      const quoi = choisir(rnd, niveau === 2 ? ['A', 'dehors', 'B'] : ['AB', 'A', 'B']);
      const n = objs.filter((o) => (quoi === 'A' ? a(o, P) : quoi === 'B' ? a(o, Q) : quoi === 'AB' ? o.zone === 'AB' : o.zone === 'dehors')).length;
      if (!objs.some((o) => o.zone === 'AB') || n === 0) return null;
      const qu = { A: `Combien de jetons y a-t-il dans l'ensemble « ${P[2]} » (milieu compris) ?`, B: `Combien de jetons y a-t-il dans l'ensemble « ${Q[2]} » (milieu compris) ?`, AB: 'Combien de jetons sont dans les deux ensembles à la fois (au milieu) ?', dehors: 'Combien de jetons sont dehors, dans aucun des deux ensembles ?' }[quoi];
      return { type, P, Q, quoi, n, objs, id: `c-${P[1]}-${Q[1]}-${quoi}-${objs.map(cleO).join('')}`, enonce: `${qu}${dessin(venn(P[2], Q[2], objs))}`, saisie: true, bonne: String(n) };
    }
    if (type === 'arbre') {
      const P = melanger([choisir(rnd, PROPS.filter((x) => x[0] === 'couleur')), choisir(rnd, PROPS.filter((x) => x[0] === 'forme')), PROPS.at(-1)], rnd), o = objet(rnd);
      const chemin = P.map((p) => (a(o, p) ? 0 : 1)), feuille = chemin[0] * 4 + chemin[1] * 2 + chemin[2] + 1;
      const qs = P.map((p) => (p[0] === 'grand' ? 'Grand ?' : `${maj(p[2])} ?`));
      return { type, P, o, chemin, qs, id: `a-${P.map((p) => p[1]).join('')}-${cleO(o)}`, enonce: `Dans quelle case de l'arbre arrive ce jeton (${decrire(o)}) ? À chaque question, oui à gauche, non à droite.${dessin(jeton(o), arbre(qs))}`, saisie: true, bonne: String(feuille) };
    }
    if (type === 'critere') {
      const crit = choisir(rnd, ['couleur', 'forme', 'grand']), val = crit === 'couleur' ? choisir(rnd, COULEURS) : crit === 'forme' ? choisir(rnd, FORMES) : true;
      const objs = Array.from({ length: 7 }, () => objet(rnd)), g1 = objs.filter((o) => o[crit] === val), g2 = objs.filter((o) => o[crit] !== val);
      if (g1.length < 2 || g2.length < 2) return null;
      // Aucun autre critère ne sépare les deux groupes de la même façon.
      for (const c of ['couleur', 'forme', 'grand'].filter((x) => x !== crit)) for (const v of c === 'couleur' ? COULEURS : c === 'forme' ? FORMES : [true, false]) if (g1.every((o) => o[c] === v) || g2.every((o) => o[c] === v)) return null;
      const choix = ['la couleur', 'la forme', 'la taille'];
      return { type, crit, val, id: `cr-${crit}-${g1.map(cleO).join('')}-${g2.map(cleO).join('')}`, enonce: `On a trié ces jetons en deux groupes. Quel critère a-t-on utilisé ?${dessin(ensembles([['groupe 1', g1], ['groupe 2', g2]]))}`, choix, bonne: choix[['couleur', 'forme', 'grand'].indexOf(crit)] };
    }
    if (type === 'tableau') {
      const cols = melanger([...SPORTS], rnd).slice(0, 3), t = [0, 1].map(() => cols.map(() => entre(rnd, 1, 9))), quoi = niveau === 0 ? 'case' : choisir(rnd, ['ligne', 'colonne']);
      if (t.flat().reduce((x, y) => x + y, 0) > 28 || t.flat().reduce((x, y) => x + y, 0) < 15) return null; // une vraie classe
      const i = entre(rnd, 0, 1), j = entre(rnd, 0, 2), lig = ['filles', 'garçons'];
      const n = quoi === 'case' ? t[i][j] : quoi === 'ligne' ? t[i].reduce((x, y) => x + y, 0) : t[0][j] + t[1][j];
      const qu = quoi === 'case' ? `Combien de ${lig[i]} font du ${cols[j]} ?`.replace('du natation', 'de la natation').replace('du danse', 'de la danse') : quoi === 'ligne' ? `Combien de ${lig[i]} font du sport en tout ?` : `Combien d'élèves (filles et garçons) font du ${cols[j]} ?`.replace('du natation', 'de la natation').replace('du danse', 'de la danse');
      return { type, t, cols, i, j, quoi, id: `t-${t.flat().join('.')}-${cols.join('')}-${quoi}-${i}${j}`, enonce: `Le sport des élèves de la classe. ${qu}${dessin(tableau2(lig, cols, t, { coin: 'élèves' }))}`, saisie: true, bonne: String(n) };
    }
    // Diagramme à bandes : lire une valeur, ou un écart (avec l'échelle).
    const echelle = niveau === 0 ? 1 : niveau === 1 ? choisir(rnd, [1, 2]) : choisir(rnd, [2, 5]), vs = TRANSPORTS.map(() => echelle * entre(rnd, 2, niveau === 0 ? 8 : 7));
    const ecole = echelle > 1, ecart = niveau === 2 && rnd() < 0.5, [i, j] = melanger([0, 1, 2, 3], rnd);
    if (!ecole && vs.reduce((x, y) => x + y, 0) > 28) return null; // une classe : au plus 28 élèves
    if (ecart && vs[i] <= vs[j]) return null;
    return { type: 'diagramme', vs, echelle, ecart, i, j, id: `d-${vs.join('.')}-${ecart}-${i}${j}`, enonce: `Comment les élèves ${ecole ? 'de toute l\'école' : 'de la classe'} viennent-ils à l'école ? ${ecart ? `Combien d'élèves de plus viennent <b>${TRANSPORTS[i]}</b> ${/^[àe]/.test(TRANSPORTS[j]) ? 'qu\'' : 'que '}<b>${TRANSPORTS[j]}</b> ?` : `Combien d'élèves viennent <b>${TRANSPORTS[i]}</b> ?`}${echelle > 1 ? ` (Attention : un trait vaut ${echelle}.)` : ''}${dessin(diagramme(TRANSPORTS.map((t, k) => [t, vs[k]]), { echelle }))}`, saisie: true, bonne: String(ecart ? vs[i] - vs[j] : vs[i]) };
  });
}

export { estJuste };

export function explication(q) {
  if (q.type === 'zone') return `<p>Le jeton va-t-il dans « ${q.P[2]} » ? ${a(q.o, q.P) ? 'Oui' : 'Non'}. Va-t-il dans « ${q.Q[2]} » ? ${a(q.o, q.Q) ? 'Oui' : 'Non'}. ${q.z === 'AB' ? 'Les deux : il va <b>au milieu</b>.' : q.z === 'dehors' ? 'Aucun des deux : il va <b>dehors</b>.' : `Il va <b>${q.bonne}</b>.`}</p>`;
  if (q.type === 'compter') return `<p>${q.quoi === 'A' || q.quoi === 'B' ? `Je compte les jetons de l'ensemble « ${(q.quoi === 'A' ? q.P : q.Q)[2]} », <b>sans oublier ceux du milieu</b> : ${q.n}.` : q.quoi === 'AB' ? `Je compte les jetons du milieu : ${q.n}.` : `Je compte les jetons dehors : ${q.n}.`} Réponse : <b>${q.n}</b>.</p>`;
  if (q.type === 'arbre') return `<p>${q.qs.map((x, k) => `${x} ${q.chemin[k] ? 'non' : 'oui'}`).join(' → ')} : le jeton arrive dans la case <b>${q.bonne}</b>.</p>${dessin(arbre(q.qs, { chemin: q.chemin }))}`;
  if (q.type === 'critere') return `<p>${q.crit === 'couleur' ? `Dans le groupe 1, tous les jetons sont ${q.val}s ; dans le groupe 2, aucun.` : q.crit === 'forme' ? `Dans le groupe 1, tous les jetons sont des ${NOMF[q.val]}s ; dans le groupe 2, aucun.` : 'Dans le groupe 1, tous les jetons sont grands ; dans le groupe 2, ils sont tous petits.'} Le critère est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'tableau') return `<p>${q.quoi === 'case' ? `Je lis la case au croisement de la ligne « ${['filles', 'garçons'][q.i]} » et de la colonne « ${q.cols[q.j]} » : <b>${q.bonne}</b>.` : q.quoi === 'ligne' ? `J'additionne la ligne « ${['filles', 'garçons'][q.i]} » : ${q.t[q.i].join(' + ')} = <b>${q.bonne}</b>.` : `J'additionne la colonne « ${q.cols[q.j]} » : ${q.t[0][q.j]} + ${q.t[1][q.j]} = <b>${q.bonne}</b>.`}</p>`;
  const lire = (k) => (q.echelle > 1 ? `${q.vs[k] / q.echelle} trait${q.vs[k] / q.echelle > 1 ? 's' : ''} après le 0, et on compte de ${q.echelle} en ${q.echelle}, donc ${q.vs[k] / q.echelle} × ${q.echelle} = ${q.vs[k]}` : `${q.vs[k]}`);
  return `<p>${q.ecart ? `${TRANSPORTS[q.i]} : ${lire(q.i)} ; ${TRANSPORTS[q.j]} : ${lire(q.j)}. ${q.vs[q.i]} − ${q.vs[q.j]} = <b>${q.bonne}</b>.` : `La bande « ${TRANSPORTS[q.i]} » s'arrête à ${lire(q.i)}. Cela fait <b>${q.bonne}</b> élèves.`}</p>`;
}
export const bravo = () => '';
