// P4 · Géométrie · « Parallélogramme et losange »
// (référentiel FWB, 4e primaire, bloc 1.2, p. 65-66 : identifier carré, rectangle, losange, parallélogramme ;
// les comparer selon leurs côtés et leurs angles : parallélogramme et rectangle, losange et carré).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { dessinForme } from '../../dessins-geo4.js';
import { dessin, choixDessin, situation, estJuste } from './geo.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Nommer le quadrilatère, vrai ou faux', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Figures tournées, comparer', emoji: '1f680' },
  { nom: 'Défi', detail: 'Trouver l\'intrus, comparer', emoji: '1f3c6' },
];
const NOMS = { carre: 'un carré', rectangle: 'un rectangle', losange: 'un losange', parallelogramme: 'un parallélogramme' };
const POURQUOI = {
  carre: '4 côtés de même longueur (les petits traits) et 4 angles droits : c\'est un carré.',
  rectangle: '4 angles droits, mais des longueurs différentes : c\'est un rectangle.',
  losange: '4 côtés de même longueur (les petits traits), mais pas d\'angle droit : c\'est un losange.',
  parallelogramme: 'Les côtés opposés ont la même longueur (mêmes petits traits), mais il n\'y a pas d\'angle droit et les côtés ne sont pas tous égaux : c\'est un parallélogramme.',
};
const VF = [
  ['Un carré est aussi un losange.', true, 'Le carré a 4 côtés de même longueur : c\'est un losange qui a, en plus, 4 angles droits.'],
  ['Un losange est toujours un carré.', false, 'Un losange n\'a pas toujours d\'angle droit : s\'il n\'en a pas, ce n\'est pas un carré.'],
  ['Un rectangle est un parallélogramme.', true, 'Les côtés opposés du rectangle sont parallèles : c\'est un parallélogramme qui a 4 angles droits.'],
  ['Un parallélogramme a toujours 4 angles droits.', false, 'Seul un parallélogramme particulier, le rectangle (ou le carré), a 4 angles droits ; souvent, il a 2 angles aigus et 2 obtus.'],
  ['Un losange a 4 côtés de même longueur.', true, 'C\'est ce qui fait un losange : 4 côtés de même longueur.'],
  ['Les côtés opposés d\'un parallélogramme sont parallèles.', true, 'C\'est sa définition : ses côtés opposés sont parallèles deux à deux.'],
  ['Un rectangle a toujours 4 côtés de même longueur.', false, 'Le rectangle a 2 longueurs et 2 largeurs ; s\'il a 4 côtés égaux, c\'est un carré.'],
  ['Un carré est aussi un rectangle.', true, 'Le carré a 4 angles droits : c\'est un rectangle dont les 4 côtés sont égaux.'],
  ['Un losange a toujours 4 angles droits.', false, 'Un losange peut avoir 2 angles aigus et 2 obtus ; avec 4 angles droits, ce serait un carré.'],
  ['Un carré est aussi un parallélogramme.', true, 'Ses côtés opposés sont parallèles : le carré est un parallélogramme (le plus particulier de tous).'],
  ['Un parallélogramme a toujours 4 côtés de même longueur.', false, 'Seuls ses côtés opposés ont la même longueur ; avec 4 côtés égaux, ce serait un losange.'],
];
// Qui suis-je ? (propriétés → nom) et « combien » (angles droits, côtés égaux, paires de côtés parallèles).
const QUI = [
  ['J\'ai 4 côtés de même longueur et 4 angles droits.', 'carré', '4 côtés égaux et 4 angles droits : c\'est le carré.'],
  ['J\'ai 4 angles droits, mais mes 4 côtés ne sont pas tous de même longueur.', 'rectangle', '4 angles droits sans 4 côtés égaux : c\'est le rectangle.'],
  ['J\'ai 4 côtés de même longueur, mais aucun angle droit.', 'losange', '4 côtés égaux sans angle droit : c\'est le losange.'],
  ['Mes côtés opposés sont parallèles et de même longueur, mais je n\'ai ni angle droit, ni 4 côtés égaux.', 'parallélogramme', 'Des côtés opposés parallèles, sans angle droit ni 4 côtés égaux : c\'est le parallélogramme.'],
  ['Je suis un parallélogramme qui a 4 angles droits, mais pas 4 côtés égaux.', 'rectangle', 'Un parallélogramme avec 4 angles droits (mais pas 4 côtés égaux), c\'est le rectangle.'],
  ['Je suis un parallélogramme qui a 4 côtés égaux, mais pas d\'angle droit.', 'losange', 'Un parallélogramme avec 4 côtés égaux (mais sans angle droit), c\'est le losange.'],
  ['Je suis à la fois un rectangle et un losange.', 'carré', 'Rectangle (4 angles droits) et losange (4 côtés égaux) à la fois : c\'est le carré.'],
];
const COMBIEN = [
  ['d\'angles droits a un losange qui n\'est pas un carré', '0', 'Un losange qui n\'est pas un carré n\'a aucun angle droit : 2 angles aigus et 2 angles obtus.'],
  ['d\'angles droits a un rectangle', '4', 'Le rectangle a 4 angles droits.'],
  ['d\'angles droits a un parallélogramme qui n\'est pas un rectangle', '0', 'Sans être un rectangle, le parallélogramme n\'a aucun angle droit.'],
  ['de côtés de même longueur a un losange', '4', 'Les 4 côtés du losange ont la même longueur.'],
  ['de paires de côtés parallèles a un parallélogramme', '2', 'Ses côtés opposés sont parallèles deux à deux : 2 paires.'],
  ['de paires de côtés parallèles a un losange', '2', 'Le losange est un parallélogramme : ses côtés opposés sont parallèles, 2 paires.'],
  ['de paires de côtés parallèles a un carré', '2', 'Le carré est un parallélogramme : ses côtés opposés sont parallèles, 2 paires.'],
  ['d\'angles droits a un carré', '4', 'Le carré a 4 angles droits.'],
];
const COMPARER = [
  ['Qu\'ont en commun le rectangle et le parallélogramme ?', 'Les côtés opposés sont parallèles et de même longueur.', ['Ils ont 4 angles droits.', 'Ils ont 4 côtés de même longueur.'], 'Les deux ont des côtés opposés parallèles et de même longueur ; seul le rectangle a 4 angles droits.'],
  ['Qu\'ont en commun le carré et le losange ?', 'Ils ont 4 côtés de même longueur.', ['Ils ont 4 angles droits.', 'Ils n\'ont aucun côté parallèle.'], 'Les deux ont 4 côtés de même longueur ; seul le carré a 4 angles droits.'],
  ['Qu\'est-ce que le carré a de plus que le losange ?', '4 angles droits.', ['4 côtés de même longueur.', 'Des côtés opposés parallèles.'], 'Le losange a déjà 4 côtés égaux et des côtés opposés parallèles. Le carré a en plus 4 angles droits.'],
  ['Qu\'est-ce que le rectangle a de plus que le parallélogramme ?', '4 angles droits.', ['Des côtés opposés parallèles.', 'Des côtés opposés de même longueur.'], 'Le parallélogramme a déjà des côtés opposés parallèles et de même longueur. Le rectangle a en plus 4 angles droits.'],
  ['Qu\'est-ce que le losange a de plus que le parallélogramme ?', '4 côtés de même longueur.', ['4 angles droits.', 'Des côtés opposés parallèles.'], 'Le parallélogramme a déjà des côtés opposés parallèles. Le losange a en plus 4 côtés de même longueur.'],
];
// Dimensions qui ne prêtent jamais à confusion (losange bien aplati, parallélogramme bien penché).
const dims = (type, rnd) => ({ a: entre(rnd, 40, 60) / 10, b: type === 'losange' ? entre(rnd, 22, 32) / 10 : entre(rnd, 24, 34) / 10, ang: entre(rnd, 50, 68) });

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['nom', 'qui', 'vf', 'combien'], ['nom', 'comparer', 'vf', 'qui', 'combien'], ['intrus', 'nom', 'comparer', 'qui']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'nom') {
      const f = choisir(rnd, Object.keys(NOMS)), d = dims(f, rnd), rot = niveau === 0 ? 10 * entre(rnd, 0, 4) : entre(rnd, 1, 11) * 15;
      const svg = dessinForme(f, d, { rot }); // deux figures de même forme se dessinent pareil : l'identifiant est le dessin
      return { type, f, id: `n-${svg}`, enonce: `Quel est le nom le plus précis de ce quadrilatère ? (Les petits traits montrent les côtés de même longueur.)${dessin(svg)}`, choix: Object.values(NOMS).map((x) => x.replace(/^un /, '')), bonne: NOMS[f].replace(/^un /, '') };
    }
    if (type === 'vf') {
      const [phrase, vrai, pq] = choisir(rnd, VF);
      return situation({ id: `vf-${phrase}`, question: `Vrai ou faux ? « ${phrase} »`, choix: ['Vrai', 'Faux'], bonne: vrai ? 'Vrai' : 'Faux', pourquoi: `${vrai ? 'Vrai' : 'Faux'} : ${pq[0].toLowerCase()}${pq.slice(1)}` });
    }
    if (type === 'qui') {
      const [phrase, nom, pq] = choisir(rnd, QUI);
      return situation({ id: `qui-${phrase}`, question: `Qui suis-je ? « ${phrase} »`, choix: ['carré', 'rectangle', 'losange', 'parallélogramme'], bonne: nom, pourquoi: pq });
    }
    if (type === 'combien') {
      const [quoi, n, pq] = choisir(rnd, COMBIEN);
      return situation({ id: `cb-${quoi}`, question: `Combien ${quoi} ?`, choix: ['0', '2', '4'], bonne: n, pourquoi: pq });
    }
    if (type === 'comparer') {
      const [qu, bon, faux, pq] = choisir(rnd, COMPARER);
      return situation({ id: `co-${qu}`, question: qu, choix: melanger([bon, ...faux], rnd), bonne: bon, pourquoi: pq });
    }
    // Intrus : 3 figures de la famille des parallélogrammes et 1 trapèze (ou l'inverse : 3 sans angle droit et 1 rectangle).
    const sorte = choisir(rnd, ['pas-para', 'droit']);
    const famille = sorte === 'pas-para' ? melanger(['carre', 'rectangle', 'losange', 'parallelogramme'], rnd).slice(0, 3) : ['losange', 'parallelogramme', 'parallelogramme'];
    const intrus = sorte === 'pas-para' ? 'trapeze' : choisir(rnd, ['rectangle', 'carre']), k = entre(rnd, 0, 3);
    const figs = [...famille]; figs.splice(k, 0, intrus);
    const choix = figs.map((f, i) => choixDessin('ABCD'[i], `<b>${'ABCD'[i]}</b>${dessinForme(f, dims(f, rnd), { rot: entre(rnd, 0, 5) * 15, L: 150, Hm: 110 })}`));
    return { type, sorte, figs, id: `in-${sorte}-${figs.join('.')}-${choix.map((c) => c.html.length).join('.')}`, enonce: sorte === 'pas-para' ? 'Lequel de ces quadrilatères <b>n\'est pas</b> un parallélogramme ?' : 'Lequel de ces quadrilatères a <b>4 angles droits</b> ?', choix, bonne: 'ABCD'[k] };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'nom') return `<p>${POURQUOI[q.f]} Réponse : <b>${q.bonne}</b>.</p>`;
  return q.sorte === 'pas-para' ? `<p>La figure ${q.bonne} n'a qu'une paire de côtés parallèles : ce n'est pas un parallélogramme. Les autres ont leurs côtés opposés parallèles deux à deux.</p>` : `<p>Seule la figure ${q.bonne} a 4 angles droits (les petits carrés dans les coins). Les losanges et les parallélogrammes n'en ont pas.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
