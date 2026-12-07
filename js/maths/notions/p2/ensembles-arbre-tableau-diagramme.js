// P2 · Données et logique · « Ensembles, arbre, tableau, diagramme à bandes »
// (référentiel FWB, 2e primaire, p. 47 : trier selon qu'un objet a ou n'a pas un caractère ; trouver le critère d'un
// tri ; organiser et lire des données dans un ensemble, un arbre, un tableau à double entrée, un diagramme à bandes).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom } from '../../contextes.js';
import { jeton, ensembles, tableau2 } from '../../dessins-geo.js';
import { diagramme } from '../../dessins-geo4.js';
import { arbre2 } from '../../dessins-p2.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // les questions « combien de plus » sur les diagrammes jouent ce rôle
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Trier : il l\'a ou il ne l\'a pas', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le critère, l\'arbre, le tableau', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le diagramme à bandes, combien de plus', emoji: '1f3c6' },
];
const FORMES = ['carre', 'disque', 'triangle'], COULEURS = ['rouge', 'bleu', 'jaune'];
const NOM_F = { carre: 'carré', disque: 'disque', triangle: 'triangle' };
// Critères (oui / non) : [question, test, nom du critère].
const CRIT = {
  rouge: ['Est-il rouge ?', (j) => j.couleur === 'rouge', 'la couleur'], bleu: ['Est-il bleu ?', (j) => j.couleur === 'bleu', 'la couleur'],
  carre: ['Est-ce un carré ?', (j) => j.forme === 'carre', 'la forme'], disque: ['Est-ce un disque ?', (j) => j.forme === 'disque', 'la forme'], triangle: ['Est-ce un triangle ?', (j) => j.forme === 'triangle', 'la forme'],
  grand: ['Est-il grand ?', (j) => j.grand, 'la taille'],
};
const titre = (c, oui) => ({ rouge: ['rouge', 'pas rouge'], bleu: ['bleu', 'pas bleu'], carre: ['carré', 'pas carré'], disque: ['disque', 'pas disque'], triangle: ['triangle', 'pas triangle'], grand: ['grand', 'pas grand'] }[c][oui ? 0 : 1]);
const unJeton = (rnd) => ({ forme: choisir(rnd, FORMES), couleur: choisir(rnd, COULEURS), grand: rnd() < 0.5 });
const decrire = (j) => `${j.grand ? 'grand' : 'petit'} ${NOM_F[j.forme]} ${j.couleur}`;
const VIE = [
  ['D\'un côté : cerise, fraise, framboise. De l\'autre : banane, citron.', 'la couleur (rouge ou pas rouge)', ['la taille', 'le gout']],
  ['D\'un côté : chat, chien, lapin. De l\'autre : poisson, escargot.', 'a des pattes ou n\'a pas de pattes', ['la couleur', 'la taille']],
  ['D\'un côté : vélo, voiture, camion. De l\'autre : bateau, kayak.', 'roule sur la route ou va sur l\'eau', ['la couleur', 'le nombre de places']],
  ['D\'un côté : 2, 4, 6, 8. De l\'autre : 1, 3, 5, 7.', 'pair ou impair', ['plus grand que 5', 'la couleur']],
  ['D\'un côté : 12, 15, 18. De l\'autre : 3, 5, 8.', 'plus grand que 10 ou pas', ['pair ou impair', 'le chiffre des unités']],
];
const ANIMAUX = ['chat', 'chien', 'lapin', 'poisson', 'hamster', 'cheval'];
const FRUITS = ['pomme', 'banane', 'fraise', 'poire'];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['trier', 'trier', 'vie', 'tableau'], ['critere', 'arbre', 'tableau', 'vie', 'diagramme'], ['diagramme', 'plus', 'arbre', 'critere', 'plus']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'trier') {
      const c = choisir(rnd, niveau ? Object.keys(CRIT) : ['rouge', 'bleu', 'carre', 'disque', 'triangle']), j = unJeton(rnd), oui = CRIT[c][1](j);
      return { type, c, j, oui, id: `t-${c}-${decrire(j)}`, enonce: `On trie avec la question « ${CRIT[c][0]} ». Dans quel ensemble va ce jeton ?${dessin(jeton(j))}`, choix: [titre(c, true), titre(c, false)], bonne: titre(c, oui) };
    }
    if (type === 'critere') {
      const c = choisir(rnd, Object.keys(CRIT)), l = Array.from({ length: 7 }, () => unJeton(rnd)), A = l.filter(CRIT[c][1]), B = l.filter((j) => !CRIT[c][1](j));
      if (A.length < 2 || B.length < 2) return null;
      // Le tri ne doit pas pouvoir s'expliquer par un autre critère (sinon deux réponses justes).
      // Toutes les questions possibles : chaque couleur, chaque forme, la taille.
      const TOUS = [...COULEURS.map((x) => [(j) => j.couleur === x, 'la couleur']), ...FORMES.map((x) => [(j) => j.forme === x, 'la forme']), [(j) => j.grand, 'la taille']];
      for (const [f, nom] of TOUS) if (nom !== CRIT[c][2] && ((A.every(f) && !B.some(f)) || (!A.some(f) && B.every(f)))) return null;
      return { type, c, id: `c-${c}-${l.map(decrire).join('.')}`, enonce: `On a trié ces jetons en deux ensembles. Quel est le critère du tri ?${dessin(ensembles([['Groupe 1', A], ['Groupe 2', B]]))}`, choix: ['la couleur', 'la forme', 'la taille'], bonne: CRIT[c][2] };
    }
    if (type === 'vie') { const [txt, bonne, autres] = choisir(rnd, VIE); return situation({ id: `v-${txt}`, histoire: `${prenom(rnd)} a trié. ${txt}`, question: 'Quel est le critère du tri ?', choix: melanger([bonne, ...autres], rnd), bonne, pourquoi: `Chaque groupe répond à une seule question : ${bonne}.` }); }
    if (type === 'arbre') {
      const [c1, c2] = melanger(['rouge', 'carre', 'bleu', 'disque'], rnd).slice(0, 2); // pas « grand » : un jeton seul, rien pour comparer
      if (CRIT[c1][2] === CRIT[c2][2]) return null; // deux questions sur le même critère (rouge puis bleu) : une branche impossible
      const j = unJeton(rnd), r1 = CRIT[c1][1](j), r2 = CRIT[c2][1](j), n = (r1 ? 0 : 2) + (r2 ? 1 : 2);
      return { type, c1, c2, j, r1, r2, id: `a-${c1}-${c2}-${decrire(j)}`, enonce: `Je suis le chemin de l'arbre avec ce jeton. Dans quelle case arrive-t-il ?${dessin(jeton(j), arbre2([CRIT[c1][0], CRIT[c2][0]]))}`, choix: ['1', '2', '3', '4'], bonne: String(n) };
    }
    if (type === 'tableau') {
      const cols = melanger([...FRUITS], rnd).slice(0, 3), vals = [cols.map(() => entre(rnd, 1, 9)), cols.map(() => entre(rnd, 1, 9))], i = entre(rnd, 0, 1), k = entre(rnd, 0, 2);
      return { type, cols, vals, i, k, id: `b-${vals.flat().join('')}-${cols.join('')}-${i}${k}`, enonce: `Le fruit préféré des élèves de la classe. Combien ${i ? 'de garçons' : 'de filles'} préfèrent la ${cols[k]} ?${dessin(tableau2(['filles', 'garçons'], cols, vals))}`, saisie: true, bonne: String(vals[i][k]) };
    }
    const d = melanger([...ANIMAUX], rnd).slice(0, 4).map((a) => [a, entre(rnd, 1, 10)]);
    if (new Set(d.map((x) => x[1])).size < 4) return null;
    if (type === 'diagramme') {
      const sorte = choisir(rnd, niveau === 1 ? ['lire'] : ['lire', 'plus', 'moins']), k = entre(rnd, 0, 3);
      const max = d.reduce((a, b) => (b[1] > a[1] ? b : a)), min = d.reduce((a, b) => (b[1] < a[1] ? b : a));
      const base = { type, sorte, d, id: `d-${sorte}-${d.flat().join('')}-${k}` }, dg = dessin(diagramme(d));
      if (sorte === 'lire') return { ...base, k, enonce: `L'animal préféré des enfants. Combien d'enfants préfèrent le ${d[k][0]} ?${dg}`, saisie: true, bonne: String(d[k][1]) };
      return { ...base, enonce: `L'animal préféré des enfants. Quel animal est le ${sorte === 'plus' ? 'plus' : 'moins'} choisi ?${dg}`, choix: d.map((x) => `le ${x[0]}`), bonne: `le ${(sorte === 'plus' ? max : min)[0]}` };
    }
    // plus : combien de plus
    const [a, b] = melanger([...d], rnd).slice(0, 2), [g, p] = a[1] > b[1] ? [a, b] : [b, a];
    return { type: 'plus', d, g, p, id: `p-${d.flat().join('')}-${g[0]}${p[0]}`, enonce: `L'animal préféré des enfants. Le ${g[0]} est choisi par combien d'enfants de plus que le ${p[0]} ?${dessin(diagramme(d))}`, saisie: true, bonne: String(g[1] - p[1]) };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'trier') return `<p>Ce jeton est un ${decrire(q.j)}. À la question « ${CRIT[q.c][0]} », je réponds ${q.oui ? 'oui' : 'non'} : il va dans l'ensemble <b>${q.bonne}</b>.</p>`;
  if (q.type === 'critere') return `<p>À la question « ${CRIT[q.c][0]} », tous les jetons du groupe 1 répondent oui, et tous ceux du groupe 2 répondent non. Le critère est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'arbre') return `<p>Ce jeton est un ${decrire(q.j)}. « ${CRIT[q.c1][0]} » : ${q.r1 ? 'oui, je vais à gauche' : 'non, je vais à droite'}. « ${CRIT[q.c2][0]} » : ${q.r2 ? 'oui, à gauche' : 'non, à droite'}. J'arrive dans la case <b>${q.bonne}</b>.</p>`;
  if (q.type === 'tableau') return `<p>Je prends la ligne « ${q.i ? 'garçons' : 'filles'} » et la colonne « ${q.cols[q.k]} ». À leur croisement : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'plus') return `<p>La bande du ${q.g[0]} arrive au ${q.g[1]}, celle du ${q.p[0]} au ${q.p[1]}. ${q.g[1]} − ${q.p[1]} = <b>${q.bonne}</b> enfant${Number(q.bonne) > 1 ? 's' : ''} de plus.</p>`;
  if (q.sorte === 'lire') return `<p>Je suis la bande du ${q.d[q.k][0]} jusqu'au bout et je lis le nombre en dessous : <b>${q.bonne}</b>.</p>`;
  return `<p>Je cherche la bande la plus ${q.sorte === 'plus' ? 'longue' : 'courte'} : c'est <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
