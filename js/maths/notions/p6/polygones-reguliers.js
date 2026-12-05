// P6 · Géométrie · « Les polygones réguliers (jusqu'au décagone) »
// (référentiel FWB, 6e primaire, bloc 1.2 : identifier et nommer les polygones réguliers, du pentagone au décagone ;
// axes de symétrie). Un polygone régulier a tous ses côtés de même longueur et tous ses angles égaux ;
// il a autant d'axes de symétrie que de côtés. Aucun degré (le rapporteur est au secondaire).
import { entre, choisir, melanger } from '../../outils.js';
import { NOMS_POLY, polyReg } from '../../dessins-p6geo.js';
import { dessin, choixDessin, situation } from '../p4/geo.js';
import { lecon } from './geo6.js';

export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Nommer, compter les côtés, régulier ou pas', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Les axes, qui suis-je ?, le périmètre', emoji: '1f680' },
  { nom: 'Défi', detail: 'Vrai ou faux, retrouver le côté', emoji: '1f3c6' },
];
const un = (n) => `un ${NOMS_POLY[n]}`;
const OBJETS = [
  [8, 'Un panneau « stop » a la forme d\'un octogone régulier.', [20, 25, 30], 'cm'],
  [6, 'Une table a la forme d\'un hexagone régulier.', [50, 60, 70], 'cm'],
  [8, 'Un kiosque a la forme d\'un octogone régulier.', [3, 4, 5], 'm'],
  [6, 'Un bac à sable a la forme d\'un hexagone régulier.', [2, 3], 'm'],
  [5, 'Un parterre de fleurs a la forme d\'un pentagone régulier.', [4, 6, 8], 'm'],
  [10, 'Un dessous de plat a la forme d\'un décagone régulier.', [5, 6, 8], 'cm'],
  [9, 'Un sous-verre a la forme d\'un ennéagone régulier.', [3, 4], 'cm'],
  [7, 'Une pièce de jeu a la forme d\'un heptagone régulier.', [2, 3, 5], 'cm'],
];
const QUI = [
  ['J\'ai 9 côtés de même longueur et 9 angles égaux.', 'un ennéagone régulier', ['un heptagone régulier', 'un décagone régulier'], 'Un polygone à 9 côtés est un ennéagone. Côtés et angles tous égaux : il est régulier.'],
  ['J\'ai 7 côtés de même longueur et 7 angles égaux.', 'un heptagone régulier', ['un hexagone régulier', 'un octogone régulier'], '« Hepta » veut dire 7 : c\'est un heptagone, et il est régulier.'],
  ['J\'ai 6 côtés de même longueur et 6 angles égaux.', 'un hexagone régulier', ['un heptagone régulier', 'un pentagone régulier'], '« Hexa » veut dire 6 : c\'est un hexagone, et il est régulier.'],
  ['J\'ai 10 côtés de même longueur et 10 angles égaux.', 'un décagone régulier', ['un ennéagone régulier', 'un octogone régulier'], '« Déca » veut dire 10 : c\'est un décagone, et il est régulier.'],
  ['J\'ai 4 côtés de même longueur, mais mes angles ne sont pas tous égaux.', 'un losange', ['un carré', 'un rectangle'], 'Le losange a 4 côtés égaux, mais pas 4 angles droits. Il n\'est pas régulier.'],
  ['J\'ai 4 angles égaux, mais mes côtés ne sont pas tous de même longueur.', 'un rectangle', ['un carré', 'un losange'], 'Le rectangle a 4 angles droits, mais 2 longueurs différentes. Il n\'est pas régulier.'],
  ['Je suis le quadrilatère régulier.', 'le carré', ['le losange', 'le rectangle'], 'Le carré a 4 côtés égaux et 4 angles droits : c\'est le seul quadrilatère régulier.'],
  ['Je suis le triangle régulier.', 'le triangle équilatéral', ['le triangle isocèle', 'le triangle rectangle'], 'Le triangle équilatéral a 3 côtés égaux et 3 angles égaux : il est régulier.'],
  ['J\'ai 8 côtés de même longueur et 8 axes de symétrie.', 'un octogone régulier', ['un hexagone régulier', 'un décagone régulier'], '8 côtés : c\'est un octogone. Un polygone régulier a autant d\'axes que de côtés.'],
];
const VF = [
  ['Un losange est un polygone régulier.', false, 'Ses 4 côtés sont égaux, mais ses angles ne sont pas tous égaux : il n\'est pas régulier.'],
  ['Un carré est un polygone régulier.', true, 'Ses 4 côtés sont égaux et ses 4 angles sont droits : il est régulier.'],
  ['Un rectangle est un polygone régulier.', false, 'Ses angles sont égaux, mais ses côtés n\'ont pas tous la même longueur.'],
  ['Un hexagone régulier a 6 axes de symétrie.', true, 'Un polygone régulier a autant d\'axes de symétrie que de côtés : 6.'],
  ['Un décagone régulier a 5 axes de symétrie.', false, 'Un décagone régulier a 10 côtés, donc 10 axes de symétrie.'],
  ['Un octogone a 6 côtés.', false, '« Octo » veut dire 8 : l\'octogone a 8 côtés.'],
  ['Un heptagone a 7 côtés.', true, '« Hepta » veut dire 7.'],
  ['Le triangle équilatéral est un polygone régulier.', true, 'Ses 3 côtés sont égaux et ses 3 angles aussi.'],
  ['Un pentagone régulier a tous ses côtés de même longueur.', true, 'C\'est la règle de tout polygone régulier : côtés égaux, angles égaux.'],
  ['Un hexagone dont les côtés sont égaux mais les angles différents est régulier.', false, 'Il faut aussi que tous les angles soient égaux.'],
];
const propres = {
  nom: (niveau, rnd) => {
    const n = choisir(rnd, niveau === 0 ? [5, 6, 8] : [5, 6, 7, 8, 9, 10]), autres = melanger([5, 6, 7, 8, 9, 10].filter((k) => k !== n), rnd).slice(0, 2);
    return { type: 'nom', n, id: `n-${n}-${autres.join('')}`, enonce: `Compte les côtés. Comment s'appelle ce polygone ?${dessin(polyReg(n))}`, choix: melanger([n, ...autres], rnd).map(un), bonne: un(n) };
  },
  cotes: (niveau, rnd) => { const n = choisir(rnd, [5, 6, 7, 8, 9, 10]); return { type: 'cotes', n, id: `c-${n}`, enonce: `Combien de côtés a ${un(n)} ?`, saisie: true, bonne: n }; },
  regulier: (niveau, rnd) => {
    const n = choisir(rnd, niveau === 0 ? [5, 6, 8] : [5, 6, 7, 8]), ordre = melanger([1, 1.45, 0.68], rnd), k = ordre.indexOf(1);
    return { type: 'regulier', n, k, id: `r-${n}-${ordre.join('')}`, enonce: `Ces trois polygones ont ${n} côtés. Lequel est <b>régulier</b> ?`, choix: ordre.map((e, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${polyReg(n, { etire: e, taille: 96 })}`)), bonne: 'ABC'[k] };
  },
  axes: (niveau, rnd) => {
    const n = choisir(rnd, niveau === 0 ? [5, 6] : [3, 4, 5, 6, 7, 8, 9, 10]), nom = n === 3 ? 'triangle équilatéral' : n === 4 ? 'carré' : `${NOMS_POLY[n]} régulier`;
    return { type: 'axes', n, id: `a-${n}`, enonce: `Combien d'axes de symétrie a ${/^[aeiouéh]/.test(nom) ? 'cet' : 'ce'} ${nom} ?${dessin(polyReg(n))}`, saisie: true, bonne: n };
  },
  quisuisje: (niveau, rnd) => { const [d, bonne, faux, pourquoi] = choisir(rnd, QUI); return situation({ id: `q-${d}`, question: `${d} Qui suis-je ?`, choix: melanger([bonne, ...faux], rnd), bonne, pourquoi }); },
  vf: (niveau, rnd) => { const [d, v, pourquoi] = choisir(rnd, VF); return situation({ id: `v-${d}`, question: `Vrai ou faux ? ${d}`, choix: ['vrai', 'faux'], bonne: v ? 'vrai' : 'faux', pourquoi: `${v ? 'Vrai' : 'Faux'}. ${pourquoi}` }); },
  perimetre: (niveau, rnd) => {
    const [n, txt, cotes, u] = choisir(rnd, OBJETS), c = choisir(rnd, cotes);
    return { type: 'perimetre', n, c, u, id: `p-${txt}-${c}`, enonce: `${txt} Chaque côté mesure ${c} ${u}. Quel est son périmètre, en ${u} ?`, saisie: true, bonne: n * c };
  },
  cote: (niveau, rnd) => {
    const [n, txt, cotes, u] = choisir(rnd, OBJETS), c = choisir(rnd, cotes) + entre(rnd, 0, 1) * (u === 'cm' ? 5 : 1);
    return { type: 'cote', n, c, u, id: `k-${txt}-${c}`, enonce: `${txt} Son périmètre mesure ${n * c} ${u}. Combien mesure un côté, en ${u} ?`, saisie: true, bonne: c };
  },
};
export const { creerQuestion, estJuste, explication, bravo, texte } = lecon({
  propres,
  plan: [['nom', 'cotes', 'regulier', 'axes'], ['nom', 'axes', 'quisuisje', 'perimetre', 'regulier'], ['quisuisje', 'perimetre', 'vf', 'axes', 'cote']],
  explication: (q) => {
    if (q.type === 'nom') return `<p>Je compte les côtés : il y en a ${q.n}. Un polygone de ${q.n} côtés s'appelle <b>${q.bonne}</b>.</p>`;
    if (q.type === 'cotes') return `<p>Le nom dit le nombre de côtés : ${NOMS_POLY[q.n]}, c'est <b>${q.n}</b> côtés.</p>`;
    if (q.type === 'regulier') return `<p>Un polygone régulier a tous ses côtés de même longueur et tous ses angles égaux. Les deux autres sont étirés : leurs côtés ne sont pas tous égaux. C'est le polygone <b>${q.bonne}</b>.</p>`;
    if (q.type === 'axes') return `<p>Un polygone régulier a autant d'axes de symétrie que de côtés. Il a ${q.n} côtés, donc <b>${q.n}</b> axes.</p>${dessin(polyReg(q.n, { axes: true }))}`;
    if (q.type === 'perimetre') return `<p>Il a ${q.n} côtés de ${q.c} ${q.u}. Je multiplie : ${q.n} × ${q.c} = <b>${q.bonne} ${q.u}</b>.</p>`;
    return `<p>Ses ${q.n} côtés sont égaux. Je partage le périmètre en ${q.n} : ${q.n * q.c} : ${q.n} = <b>${q.c} ${q.u}</b>.</p>`;
  },
  bravo: (q) => (q.type === 'axes' ? `Oui : ${q.n} côtés, ${q.n} axes.` : ''),
});
