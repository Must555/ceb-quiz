// P3 · Données et logique · « Trier avec deux critères : ensembles qui se croisent, arbres, diagrammes »
// (référentiel FWB, 3e primaire, bloc 4.1, p. 62 : trier selon deux critères considérés successivement ; déterminer les
// critères appliqués ; compléter deux ensembles avec une intersection, un arbre dichotomique à deux critères, un tableau à
// double entrée, un diagramme à bandes ; prélever des informations dans ces représentations).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { jeton, tableau2 } from '../../dessins-geo.js';
import { venn, diagramme } from '../../dessins-geo4.js';
import { arbre2 } from '../../dessins-p2.js';
import { dessin, situation, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Où va ce jeton ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'L\'arbre à deux questions, le tableau', emoji: '1f680' },
  { nom: 'Défi', detail: 'Compter dans les ensembles, le diagramme', emoji: '1f3c6' },
];
const FORMES = ['carre', 'disque', 'triangle'], COUL = ['rouge', 'bleu', 'jaune'];
const NF = { carre: 'carré', disque: 'rond', triangle: 'triangulaire' }, NFP = { carre: 'carrés', disque: 'ronds', triangle: 'triangles' };
const ZONES = ['seulement dans « rouge »', 'seulement dans « rond »', 'au milieu, dans les deux', 'dehors, dans aucun'];
const zoneDe = (j) => (j.couleur === 'rouge' ? (j.forme === 'disque' ? 'AB' : 'A') : j.forme === 'disque' ? 'B' : 'dehors');
const ZTXT = { A: ZONES[0], B: ZONES[1], AB: ZONES[2], dehors: ZONES[3] };
const tirer = (rnd) => ({ forme: choisir(rnd, FORMES), couleur: choisir(rnd, COUL), grand: rnd() < 0.6 }); // la taille ne compte pas pour le tri

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['zone', 'zone', 'milieu'], ['arbre', 'zone', 'tableau', 'arbre'], ['compter', 'diagramme', 'tableau', 'arbre']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'zone') {
      const j = tirer(rnd), z = zoneDe(j);
      return { type, j, z, id: `z-${j.forme}-${j.couleur}-${j.grand}`, enonce: `On trie avec deux ensembles : « rouge » et « rond ». Où va ce jeton ?${dessin(jeton(j).replace('width="36" height="36"', 'width="56" height="56"'), venn('rouge', 'rond', []))}`, choix: ZONES, bonne: ZTXT[z] };
    }
    if (type === 'milieu') {
      const [q, r, autres, pq] = choisir(rnd, [['Dans les ensembles « rouge » et « rond », que veut dire le milieu (la partie commune) ?', 'rouge et rond', ['rouge mais pas rond', 'ni rouge ni rond'], 'Au milieu, on met ce qui est dans les deux ensembles : rouge ET rond.'], ['Dans les ensembles « rouge » et « rond », où va un jeton bleu et carré ?', 'dehors', ['au milieu', 'dans « rouge »'], 'Il n\'est ni rouge ni rond : il reste dehors, mais il fait partie du tri.']]);
      return situation({ id: `m-${q}`, question: q, choix: melanger([r, ...autres], rnd), bonne: r, pourquoi: pq });
    }
    if (type === 'arbre') {
      const j = tirer(rnd), r = j.couleur === 'rouge', o = j.forme === 'disque', n = (r ? 0 : 2) + (o ? 0 : 1) + 1;
      return { type, j, n, id: `a-${j.forme}-${j.couleur}-${j.grand}`, enonce: `Dans quelle case de l'arbre va ce jeton ?${dessin(jeton(j).replace('width="36" height="36"', 'width="50" height="50"'), arbre2(['Est-il rouge ?', 'Est-il rond ?']))}`, choix: ['1', '2', '3', '4'], bonne: String(n) };
    }
    if (type === 'tableau') {
      const t = COUL.map(() => FORMES.map(() => entre(rnd, 0, 5))), c = entre(rnd, 0, 2), f = entre(rnd, 0, 2);
      return { type, t, c, f, id: `t-${t.flat().join('')}-${c}${f}`, enonce: `Combien y a-t-il de <b>${NFP[FORMES[f]]} ${COUL[c]}s</b> ?${dessin(tableau2(COUL, FORMES.map((x) => NFP[x]), t.map((l) => l.map(String))))}`, saisie: true, bonne: String(t[c][f]) };
    }
    if (type === 'compter') {
      const js = Array.from({ length: entre(rnd, 7, 10) }, () => tirer(rnd)).map((j) => ({ ...j, zone: zoneDe(j) }));
      const [q, test] = choisir(rnd, [['rouges', (j) => j.couleur === 'rouge'], ['ronds', (j) => j.forme === 'disque'], ['rouges et ronds', (j) => j.zone === 'AB'], ['ni rouges ni ronds', (j) => j.zone === 'dehors']]);
      const n = js.filter(test).length;
      return { type, q, n, id: `c-${js.map((j) => j.forme[0] + j.couleur[0]).join('')}-${q}`, enonce: `Combien de jetons ${q.startsWith('ni') ? 'ne sont' : 'sont'} <b>${q}</b> ?${dessin(venn('rouge', 'rond', js))}`, saisie: true, bonne: String(n) };
    }
    const d = melanger(['vélo', 'à pied', 'voiture', 'bus'], rnd).slice(0, 3).map((x) => [x, entre(rnd, 1, 9)]), k = entre(rnd, 0, 2);
    if (new Set(d.map((x) => x[1])).size < 3) return null;
    return { type, d, k, id: `d-${d.flat().join('')}-${k}`, enonce: `Combien d'élèves viennent <b>${d[k][0] === 'à pied' ? 'à pied' : `en ${d[k][0]}`}</b> ?${dessin(diagramme(d))}`.replace('en vélo', 'à vélo'), saisie: true, bonne: String(d[k][1]) };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'zone') return `<p>Le jeton est ${q.j.couleur} et ${NF[q.j.forme]}. Rouge ? ${q.j.couleur === 'rouge' ? 'oui' : 'non'}. Rond ? ${q.j.forme === 'disque' ? 'oui' : 'non'}. Il va <b>${q.bonne}</b>.</p>`;
  if (q.type === 'arbre') return `<p>Est-il rouge ? ${q.j.couleur === 'rouge' ? 'oui (à gauche)' : 'non (à droite)'}. Est-il rond ? ${q.j.forme === 'disque' ? 'oui (à gauche)' : 'non (à droite)'}. Il arrive dans la case <b>${q.n}</b>.</p>`;
  if (q.type === 'tableau') return `<p>Je prends la ligne « ${COUL[q.c]} » et la colonne « ${NFP[FORMES[q.f]]} » : là où elles se croisent, il y a <b>${q.bonne}</b>.</p>`;
  if (q.type === 'compter') return `<p>${q.q === 'rouges' ? 'Les rouges : ceux de l\'ensemble « rouge », milieu compris' : q.q === 'ronds' ? 'Les ronds : ceux de l\'ensemble « rond », milieu compris' : q.q === 'rouges et ronds' ? 'Rouges et ronds : ceux du milieu' : 'Ni rouges ni ronds : ceux du dehors'}. Il y en a <b>${q.n}</b>.</p>`;
  return `<p>Je suis la bande « ${q.d[q.k][0]} » jusqu'à son bout : elle s'arrête au <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
