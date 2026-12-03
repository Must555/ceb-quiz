// P5 · Données et logique · « Trois ensembles ; tableaux et diagrammes »
// (référentiel FWB, 5e primaire, bloc 4.1, p. 92-93 : représenter un tri par trois ensembles incluant une intersection,
// un tableau à double entrée ou un diagramme à bandes horizontales ou verticales ; prélever des informations dans des
// ensembles, un tableau, un diagramme à bandes, en bâtonnets ou circulaire ; déterminer les critères d'un tri).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { PRENOMS } from '../../contextes.js';
import { venn3, ZONES3, circulaire, bandesVerticales } from '../../dessins-p5.js';
import { diagramme, batonnets } from '../../dessins-geo4.js';
import { tableau2 } from '../../dessins-geo.js';
import { dessin, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true; // chaque question est déjà un petit problème de lecture
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Dans quelle zone ?, lire des bandes', emoji: '1f331' },
  { nom: 'Entrainement', detail: '« et », tableau, bandes verticales, circulaire', emoji: '1f680' },
  { nom: 'Défi', detail: '« mais pas », le total, le critère du tri', emoji: '1f3c6' },
];
const THEMES = [
  { titres: ['sport', 'musique', 'lecture'], verbes: ['fait du sport', 'fait de la musique', 'aime lire'], non: ['ne fait pas de sport', 'ne fait pas de musique', 'n\'aime pas lire'], pl: ['font du sport', 'font de la musique', 'aiment lire'], plNon: ['ne font pas de sport', 'ne font pas de musique', 'n\'aiment pas lire'] },
  { titres: ['chat', 'chien', 'poisson'], verbes: ['a un chat', 'a un chien', 'a un poisson'], non: ['n\'a pas de chat', 'n\'a pas de chien', 'n\'a pas de poisson'], pl: ['ont un chat', 'ont un chien', 'ont un poisson'], plNon: ['n\'ont pas de chat', 'n\'ont pas de chien', 'n\'ont pas de poisson'] },
  { titres: ['vélo', 'piscine', 'théâtre'], verbes: ['fait du vélo', 'va à la piscine', 'fait du théâtre'], non: ['ne fait pas de vélo', 'ne va pas à la piscine', 'ne fait pas de théâtre'], pl: ['font du vélo', 'vont à la piscine', 'font du théâtre'], plNon: ['ne font pas de vélo', 'ne vont pas à la piscine', 'ne font pas de théâtre'] },
];
const NUM = { A: 1, AB: 2, B: 3, AC: 4, ABC: 5, BC: 6, C: 7 }; // numéros des zones sur le dessin
const somme = (e, zones) => zones.reduce((t, z) => t + e[z], 0);
const avec = (lettre) => ZONES3.filter((z) => z.includes(lettre));
const listeEt = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l.at(-1)}` : l[0]);
const ART = { foot: 'le foot', basket: 'le basket', tennis: 'le tennis', judo: 'le judo', natation: 'la natation' };
const CRITERES = [
  ['pairs ou impairs', (n) => n % 2 === 0],
  ['plus petits ou plus grands que 50', (n) => n < 50],
  ['multiples de 5 ou non', (n) => n % 5 === 0],
  ['avec un chiffre des unités plus petit que 5, ou non', (n) => n % 10 < 5],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['zone', 'seul', 'bandes', 'batons'], ['et', 'tableau', 'bandes', 'circulaire'], ['mais', 'total', 'critere', 'circulaire']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), t = entre(rnd, 0, THEMES.length - 1), th = THEMES[t];
    if (type === 'zone') { // une personne décrite : quelle zone ?
      const z = choisir(rnd, ZONES3), qui = choisir(rnd, PRENOMS), dans = [0, 1, 2].map((i) => z.includes('ABC'[i]));
      const oui = dans.map((d, i) => (d ? th.verbes[i] : null)).filter(Boolean), non = dans.map((d, i) => (d ? null : th.non[i])).filter(Boolean);
      const phrase = `${qui} ${listeEt(oui)}${non.length ? `, mais ${listeEt(non)}` : ''}.`;
      const contenu = Object.fromEntries(ZONES3.map((k) => [k, NUM[k]]));
      return { type, t, z, qui, id: `z-${t}-${z}-${qui}`, enonce: `${phrase} Dans quelle zone faut-il écrire son prénom ?${dessin(venn3(th.titres, contenu, { dehors: false }))}`, choix: ['1', '2', '3', '4', '5', '6', '7'], bonne: String(NUM[z]) };
    }
    // effectifs dans les 7 zones et dehors
    const e = Object.fromEntries([...ZONES3, 'dehors'].map((k) => [k, entre(rnd, k === 'ABC' ? 1 : 2, k.length > 1 ? 6 : 9)]));
    const venn = dessin(venn3(th.titres, e));
    if (type === 'seul') { const i = entre(rnd, 0, 2), z = 'ABC'[i]; return { type, t, i, e, id: `s-${t}-${i}-${Object.values(e).join('')}`, enonce: `Combien d'enfants sont <b>seulement</b> dans l'ensemble « ${th.titres[i]} » ?${venn}`, saisie: true, bonne: e[z] }; }
    if (type === 'et') { const [i, j] = melanger([0, 1, 2], rnd), zs = ZONES3.filter((z) => z.includes('ABC'[i]) && z.includes('ABC'[j])); return { type, t, i, j, e, zs, id: `e-${t}-${i}${j}-${Object.values(e).join('')}`, enonce: `Combien d'enfants ${th.pl[i]} <b>et</b> ${th.pl[j]} ?${venn}`, saisie: true, bonne: somme(e, zs) }; }
    if (type === 'mais') { const [i, j] = melanger([0, 1, 2], rnd), zs = ZONES3.filter((z) => z.includes('ABC'[i]) && !z.includes('ABC'[j])); return { type, t, i, j, e, zs, id: `m-${t}-${i}${j}-${Object.values(e).join('')}`, enonce: `Combien d'enfants ${th.pl[i]}, <b>mais</b> ${th.plNon[j]} ?${venn}`, saisie: true, bonne: somme(e, zs) }; }
    if (type === 'total') { const dans = rnd() < 0.5, i = entre(rnd, 0, 2), zs = dans ? avec('ABC'[i]) : [...ZONES3, 'dehors']; return { type, t, i, e, zs, dans, id: `t-${t}-${dans}-${i}-${Object.values(e).join('')}`, enonce: dans ? `Combien d'enfants ${th.pl[i]} en tout ?${venn}` : `Combien d'enfants y a-t-il en tout (sans oublier ceux du dehors) ?${venn}`, saisie: true, bonne: somme(e, zs) }; }
    if (type === 'bandes') {
      const vertical = niveau > 0 && rnd() < 0.6, ech = niveau === 0 ? choisir(rnd, [1, 2]) : choisir(rnd, [2, 5, 10]), noms = melanger(['foot', 'basket', 'tennis', 'judo', 'natation'], rnd).slice(0, 4);
      const d = noms.map((n) => [n, ech * entre(rnd, 1, ech === 1 ? 8 : 7)]), [a, b] = melanger([0, 1, 2, 3], rnd), ecart = niveau > 0 && d[a][1] !== d[b][1] && rnd() < 0.5;
      const [g, p] = d[a][1] > d[b][1] ? [d[a], d[b]] : [d[b], d[a]];
      return { type, d, ech, ecart, g, p, a, id: `b-${vertical}-${ech}-${d.flat().join('')}-${ecart ? `${g[0]}${p[0]}` : a}`, enonce: `${ecart ? `Combien d'enfants de plus ont choisi ${ART[g[0]]} que ${ART[p[0]]} ?` : `Combien d'enfants ont choisi ${ART[d[a][0]]} ?`} (Lis bien l'échelle.)${dessin(vertical ? bandesVerticales(d, ech) : diagramme(d, { echelle: ech }))}`, saisie: true, bonne: ecart ? g[1] - p[1] : d[a][1] };
    }
    if (type === 'batons') { // diagramme en bâtonnets (groupés par 5)
      const noms = melanger(Object.keys(ART), rnd).slice(0, 3), v = noms.map(() => entre(rnd, 3, 14)), a = entre(rnd, 0, 2);
      return { type, noms, v, a, id: `t-${noms.join('')}-${v.join('-')}-${a}`, enonce: `Les élèves ont voté pour leur sport préféré. Combien ont choisi ${ART[noms[a]]} ? (Un paquet barré compte 5.)${dessin(tableau2(noms, ['votes'], v.map((n) => [batonnets(n)])))}`, saisie: true, bonne: v[a] };
    }
    if (type === 'tableau') {
      const cl = ['5A', '5B', '5C'], co = ['tartines', 'repas chaud'], v = cl.map(() => co.map(() => entre(rnd, 4, 15))), col = rnd() < 0.5, i = entre(rnd, 0, 2), j = entre(rnd, 0, 1);
      return { type, v, col, i, j, cl, co, id: `x-${v.flat().join('-')}-${col}-${i}${j}`, enonce: `${col ? `Combien d'élèves mangent ${co[j] === 'tartines' ? 'des tartines' : 'un repas chaud'}, en tout, dans les trois classes ?` : `Combien d'élèves de ${cl[i]} mangent ${co[j] === 'tartines' ? 'des tartines' : 'un repas chaud'} ?`}${dessin(tableau2(cl, co, v, { coin: 'classe' }))}`, saisie: true, bonne: col ? v.reduce((s, l) => s + l[j], 0) : v[i][j] };
    }
    if (type === 'circulaire') {
      const parts = choisir(rnd, [[['à pied', 2], ['à vélo', 1], ['en voiture', 1]], [['à pied', 1], ['à vélo', 1], ['en bus', 1], ['en voiture', 1]], [['en voiture', 2], ['à pied', 2]], [['à vélo', 1], ['en bus', 1], ['à pied', 2]]]), N = 4 * entre(rnd, 4, 7), k = entre(rnd, 0, parts.length - 1), [nom, q] = parts[k];
      return { type, N, nom, q, id: `o-${N}-${parts.map((p) => p.join('')).join('.')}-${k}`, enonce: `Les ${N} élèves de la classe ont dit comment ils viennent à l'école. Combien viennent <b>${nom}</b> ?${dessin(circulaire(parts))}`, saisie: true, bonne: (N * q) / 4 };
    }
    // critère d'un tri de nombres
    const [nom, f] = choisir(rnd, CRITERES), nbs = melanger([...new Set(Array.from({ length: 40 }, () => entre(rnd, 11, 98)).filter((x) => x !== 50))], rnd), g1 = nbs.filter(f).slice(0, 4), g2 = nbs.filter((n) => !f(n)).slice(0, 4);
    if (g1.length < 4 || g2.length < 4) return null;
    const ok = CRITERES.filter(([, h]) => g1.every(h) && g2.every((n) => !h(n)) || g1.every((n) => !h(n)) && g2.every(h));
    if (ok.length !== 1) return null; // un seul critère possible
    return { type: 'critere', nom, id: `k-${g1.join('.')}-${g2.join('.')}`, enonce: `On a trié des nombres en deux groupes. Selon quel critère ?<div class="tri2"><span><b>Groupe 1</b> ${g1.join(' · ')}</span><span><b>Groupe 2</b> ${g2.join(' · ')}</span></div>`, choix: CRITERES.map((c) => c[0]), bonne: nom, g1, g2 };
  });
}

export function explication(q) {
  if (q.type === 'zone') { const n = [0, 1, 2].filter((i) => q.z.includes('ABC'[i])).map((i) => THEMES[q.t].titres[i]); return `<p>${q.qui} est dans ${n.length === 1 ? `l'ensemble « ${n[0]} » seulement` : n.length === 2 ? `les ensembles « ${n[0]} » et « ${n[1]} », mais pas dans le troisième` : 'les trois ensembles : au centre'} : zone <b>${q.bonne}</b>.</p>`; }
  const th = THEMES[q.t] ?? THEMES[0], z = (zs) => zs.map((k) => q.e[k]).join(' + ');
  if (q.type === 'seul') return `<p>« Seulement » : la partie de l'ensemble « ${th.titres[q.i]} » qui ne touche aucun autre ensemble : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'et') return `<p>« ${th.titres[q.i]} » <b>et</b> « ${th.titres[q.j]} » : la zone où les deux ensembles se croisent, <b>sans oublier le centre</b> (ceux qui sont dans les trois) : ${z(q.zs)} = <b>${q.bonne}</b>.</p>`;
  if (q.type === 'mais') return `<p>Dans « ${th.titres[q.i]} », mais en dehors de « ${th.titres[q.j]} » : ${z(q.zs)} = <b>${q.bonne}</b>.</p>`;
  if (q.type === 'total') return `<p>${q.dans ? `J'additionne les 4 zones de l'ensemble « ${th.titres[q.i]} »` : 'J\'additionne une seule fois chaque zone, et le dehors'} : ${z(q.zs)} = <b>${q.bonne}</b>.</p>`;
  if (q.type === 'bandes') return `<p>Un carreau vaut ${q.ech} enfant${q.ech > 1 ? 's' : ''}. ${q.ecart ? `${q.g[0]} : ${q.g[1]} ; ${q.p[0]} : ${q.p[1]}. ${q.g[1]} − ${q.p[1]} = <b>${q.bonne}</b>.` : `La bande « ${q.d[q.a][0]} » arrive à <b>${q.bonne}</b>.`}</p>`;
  if (q.type === 'batons') { const n = q.v[q.a]; return `<p>Je compte les paquets de 5, puis les bâtonnets seuls : ${Math.floor(n / 5)} × 5${n % 5 ? ` + ${n % 5}` : ''} = <b>${n}</b>.</p>`; }
  if (q.type === 'tableau') return q.col ? `<p>J'additionne la colonne « ${q.co[q.j]} » : ${q.v.map((l) => l[q.j]).join(' + ')} = <b>${q.bonne}</b>.</p>` : `<p>Je lis la case à la croisée de la ligne « ${q.cl[q.i]} » et de la colonne « ${q.co[q.j]} » : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'circulaire') return `<p>La part « ${q.nom} » est ${q.q === 2 ? 'la <b>moitié</b> du disque' : 'un <b>quart</b> du disque'} : ${q.N} : ${q.q === 2 ? 2 : 4} = <b>${q.bonne}</b> élèves.</p>`;
  return `<p>Groupe 1 : ${q.g1.join(', ')} ; groupe 2 : ${q.g2.join(', ')}. Le tri sépare les nombres <b>${q.nom}</b>.</p>`;
}
export const bravo = () => '';
