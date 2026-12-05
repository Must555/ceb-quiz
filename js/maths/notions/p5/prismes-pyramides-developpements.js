// P5 · Géométrie · « Prismes, pyramides et développements »
// (référentiel FWB, 5e primaire, bloc 1.2, p. 79-80 : polyèdres et non-polyèdres, cube, parallélépipède rectangle,
// cylindre, sphère, cône, pyramide, prisme ; faces, arêtes, sommets ; associer à un prisme droit son développement ;
// figures correspondant aux faces d'un assemblage d'au plus trois cubes).
// Le cube et le pavé sont aussi des prismes droits : la question « prisme ou pyramide ? » ne les montre jamais.
import { choisir, melanger, sansDoublon, choisirType, entre } from '../../outils.js';
import { solide5, NOMS_SOLIDES5, developpement, cubes } from '../../dessins-p5.js';
import { dessin, choixDessin, situation, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Prisme ou pyramide ?, polyèdre ou non ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Faces, arêtes, sommets ; les cubes', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le bon développement, compter sans dessin', emoji: '1f3c6' },
];
const BASES = { 3: 'triangulaire', 4: 'carrée', 5: 'pentagonale', 6: 'hexagonale' };
const compte = (sorte, n) => (sorte === 'prisme' ? { faces: n + 2, aretes: 3 * n, sommets: 2 * n } : { faces: n + 1, aretes: 2 * n, sommets: n + 1 });
const DESSINES = { 'prisme-triangle': ['prisme', 3], 'pyramide-carree': ['pyramide', 4], 'pyramide-triangle': ['pyramide', 3], 'prisme-hexagone': ['prisme', 6] };
const MOTS = { faces: 'faces', aretes: 'arêtes', sommets: 'sommets' };
// Assemblages de 3 cubes (x vers la droite, y vers le haut, z vers le fond).
const ASSEMBLAGES = [
  [[0, 0, 0], [1, 0, 0], [2, 0, 0]], [[0, 0, 0], [1, 0, 0], [0, 1, 0]], [[0, 0, 0], [1, 0, 0], [1, 0, 1]],
  [[0, 0, 0], [0, 1, 0], [0, 2, 0]], [[0, 0, 0], [1, 0, 0], [1, 1, 0]],
];
const VUES = { 'de face': ([x, y]) => `${x},${y}`, 'de dessus': ([x, , z]) => `${x},${z}`, 'du côté droit': ([, y, z]) => `${z},${y}` };
function formeVue(liste, vue) { // un carré, un rectangle ou une forme en L
  const cases = [...new Set(liste.map(VUES[vue]))].map((k) => k.split(',').map(Number)), xs = new Set(cases.map((c) => c[0])), ys = new Set(cases.map((c) => c[1]));
  return cases.length === 1 ? 'un carré' : xs.size === 1 || ys.size === 1 ? 'un rectangle' : 'une forme en L';
}
// Développements d'un prisme droit à base triangulaire (triangles équilatéraux de côté 2, rectangles 2 × 4).
const h3 = Math.sqrt(3);
const rect = (x) => [[x, 0], [x + 2, 0], [x + 2, 4], [x, 4]], triHaut = (x) => [[x, 0], [x + 2, 0], [x + 1, -h3]], triBas = (x) => [[x, 4], [x + 2, 4], [x + 1, 4 + h3]];
const DEV = {
  bon1: [rect(0), rect(2), rect(4), triHaut(2), triBas(2)],
  bon2: [rect(0), rect(2), rect(4), triHaut(0), triBas(4)],
  memeCote: [rect(0), rect(2), rect(4), triHaut(0), triHaut(4)],
  quatre: [rect(0), rect(2), rect(4), rect(6), triHaut(2), triBas(4)],
  unTri: [rect(0), rect(2), rect(4), triHaut(2)],
  deux: [rect(0), rect(2), triHaut(0), triBas(2)],
};
const POLY = [
  ['un cube', true], ['une pyramide', true], ['un prisme', true], ['un pavé', true],
  ['un cylindre', false], ['un cône', false], ['une sphère', false],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['nature', 'polyedre', 'nature', 'lateral'], ['compter', 'vue', 'nature', 'compter'], ['developpement', 'calcul', 'vue', 'calcul']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'nature') { // prisme ou pyramide (sur un dessin) ; au défi, le nom complet
      const t = choisir(rnd, Object.keys(DESSINES)), [sorte, n] = DESSINES[t], complet = niveau > 0;
      const bonne = complet ? `${sorte === 'prisme' ? 'un prisme droit' : 'une pyramide'} à base ${BASES[n]}` : sorte === 'prisme' ? 'un prisme' : 'une pyramide';
      const choix = complet ? melanger([bonne, `${sorte === 'prisme' ? 'une pyramide' : 'un prisme droit'} à base ${BASES[n]}`, `${sorte === 'prisme' ? 'un prisme droit' : 'une pyramide'} à base ${BASES[n === 3 ? 4 : 3]}`], rnd) : ['un prisme', 'une pyramide'];
      return { type, t, sorte, n, id: `n-${t}-${complet}`, enonce: `Quel est ce solide ?${dessin(solide5(t))}`, choix, bonne };
    }
    if (type === 'polyedre') {
      const [nom, oui] = choisir(rnd, POLY);
      return situation({ id: `p-${nom}`, question: `${nom[0].toUpperCase() + nom.slice(1)} est-il un polyèdre ?`.replace('Une sphère est-il', 'Une sphère est-elle').replace('Une pyramide est-il', 'Une pyramide est-elle'), choix: ['Oui', 'Non'], bonne: oui ? 'Oui' : 'Non', pourquoi: oui ? `Toutes ses faces sont planes : c'est un polyèdre.` : `${nom === 'une sphère' ? 'Sa surface est toute courbe' : 'Une partie de sa surface est courbe'} : ce n'est pas un polyèdre.` });
    }
    if (type === 'lateral') {
      const sorte = choisir(rnd, ['prisme', 'pyramide']);
      return situation({ id: `l-${sorte}`, question: sorte === 'prisme' ? 'Les faces latérales d\'un prisme droit (les faces qui ne sont pas les bases) sont des…' : 'Les faces latérales d\'une pyramide (les faces qui ne sont pas la base) sont des…', choix: ['rectangles', 'triangles', 'disques'], bonne: sorte === 'prisme' ? 'rectangles' : 'triangles', pourquoi: sorte === 'prisme' ? 'Un prisme droit a deux bases, et ses autres faces sont des rectangles.' : 'Une pyramide a une base, et ses autres faces sont des triangles qui se rejoignent au sommet.' });
    }
    if (type === 'compter') { // sur le dessin
      const t = choisir(rnd, Object.keys(DESSINES)), [sorte, n] = DESSINES[t], k = choisir(rnd, ['faces', 'aretes', 'sommets']), v = compte(sorte, n)[k];
      return { type, t, sorte, n, k, id: `c-${t}-${k}`, enonce: `Combien ${k === 'aretes' ? 'd\'arêtes' : `de ${MOTS[k]}`} a ${NOMS_SOLIDES5[t].replace(/^un /, 'ce ').replace(/^une /, 'cette ')} ? (Les pointillés montrent les arêtes cachées.)${dessin(solide5(t))}`, saisie: true, bonne: v };
    }
    if (type === 'calcul') { // sans dessin
      const sorte = choisir(rnd, ['prisme', 'pyramide']), n = entre(rnd, 3, 6), k = choisir(rnd, ['faces', 'aretes', 'sommets']), v = compte(sorte, n)[k];
      return { type, sorte, n, k, id: `k-${sorte}-${n}-${k}`, enonce: `Combien ${k === 'aretes' ? 'd\'arêtes' : `de ${MOTS[k]}`} a ${sorte === 'prisme' ? 'un prisme droit' : 'une pyramide'} à base ${BASES[n]} ? (Imagine-le, ou dessine-le.)`, saisie: true, bonne: v };
    }
    if (type === 'vue') {
      const a = choisir(rnd, ASSEMBLAGES), vue = choisir(rnd, Object.keys(VUES));
      return { type, a, vue, id: `w-${a.flat().join('')}-${vue}`, enonce: `On regarde cet assemblage de 3 cubes <b>${vue}</b>. Quelle forme voit-on ?${dessin(cubes(a))}`, choix: ['un carré', 'un rectangle', 'une forme en L'], bonne: formeVue(a, vue) };
    }
    // développement d'un prisme droit à base triangulaire
    const inverse = rnd() < 0.5, bons = inverse ? ['bon1', 'bon2'] : [choisir(rnd, ['bon1', 'bon2'])], faux = melanger(['memeCote', 'quatre', 'unTri', 'deux'], rnd).slice(0, 3 - bons.length), liste = melanger([...bons, ...faux], rnd);
    const cible = inverse ? faux[0] : bons[0];
    return { type: 'developpement', inverse, faux, lettresFaux: faux.map((k) => 'ABC'[liste.indexOf(k)]), id: `d-${inverse}-${liste.join('.')}`, enonce: `Lequel de ces dessins ${inverse ? '<b>n\'est pas</b>' : 'est'} un développement du prisme droit à base triangulaire ?${dessin(solide5('prisme-triangle'))}`, choix: liste.map((k, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${developpement(DEV[k], { c: 11 })}`)), bonne: 'ABC'[liste.indexOf(cible)] };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'nature') return `<p>${q.sorte === 'prisme' ? 'Deux bases identiques et parallèles, les autres faces sont des rectangles : c\'est un prisme droit' : 'Une seule base, les autres faces sont des triangles qui se rejoignent en un sommet : c\'est une pyramide'}${q.bonne.includes('base') ? `. Sa base a ${q.n} côtés : <b>${q.bonne}</b>` : ''}.</p>`;
  if (q.type === 'compter' || q.type === 'calcul') {
    const n = q.n, f = q.sorte === 'prisme'
      ? { faces: `2 bases + ${n} rectangles = ${n + 2} faces`, aretes: `${n} arêtes en bas, ${n} en haut, ${n} sur les côtés : 3 × ${n} = ${3 * n} arêtes`, sommets: `${n} sommets en bas et ${n} en haut : 2 × ${n} = ${2 * n} sommets` }
      : { faces: `1 base + ${n} triangles = ${n + 1} faces`, aretes: `${n} arêtes autour de la base et ${n} qui montent au sommet : 2 × ${n} = ${2 * n} arêtes`, sommets: `${n} sommets autour de la base + 1 en haut = ${n + 1} sommets` };
    return `<p>La base a ${n} côtés. ${f[q.k].replace(/= (\d+) ([a-zê]+)$/, '= <b>$1 $2</b>')}.</p>`;
  }
  if (q.type === 'vue') return `<p>Vu ${q.vue.replace(/^d[eu] /, (m) => (m === 'du ' ? 'du ' : 'de '))}, je dessine seulement les carrés que je vois : un cube caché derrière un autre ne compte pas. Ici, on voit <b>${q.bonne}</b>.</p>`;
  const raison = { memeCote: 'les deux triangles sont du même côté ; en pliant, ils se superposeraient', quatre: 'il y a 4 rectangles au lieu de 3', unTri: 'il manque un triangle', deux: 'il n\'y a que 2 rectangles' };
  if (q.inverse) return `<p>Un prisme droit à base triangulaire a 2 triangles et 3 rectangles ; les triangles sont de part et d'autre de la bande de rectangles. Le dessin <b>${q.bonne}</b> ne va pas : ${raison[q.faux[0]]}. Les deux autres se plient bien en prisme.</p>`;
  return `<p>Un prisme droit à base triangulaire a 2 triangles et 3 rectangles ; les triangles sont de part et d'autre de la bande de rectangles. C'est le dessin <b>${q.bonne}</b>. ${q.faux.map((k, i) => `Le dessin ${q.lettresFaux[i]} ne va pas : ${raison[k]}.`).join(' ')}</p>`;
}
export const bravo = () => '';
