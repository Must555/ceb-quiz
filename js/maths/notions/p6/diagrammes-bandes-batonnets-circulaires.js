// P6 · Données et logique · « Diagrammes à bandes, en bâtonnets, circulaires »
// (référentiel FWB, 6e primaire, bloc 4.1 : présenter des données dans un tableau ou un diagramme à bandes ; lire des
// diagrammes en bâtonnets et circulaires ; résoudre des problèmes avec les données). Construire un diagramme
// circulaire est au secondaire : ici, on le lit seulement. Exercices repris de 5e (bandes, tableau, circulaire).
import { choisir, melanger, entre } from '../../outils.js';
import { bandesVerticales } from '../../dessins-p5.js';
import { batonnets6, circulaire6 } from '../../dessins-p6geo.js';
import { dessin, choixDessin, situation } from '../p4/geo.js';
import * as P5 from '../p5/trois-ensembles-croisent.js';
import { lecon } from './geo6.js';

export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Lire une bande, un bâtonnet, une part', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'L\'échelle, le bon diagramme', emoji: '1f680' },
  { nom: 'Défi', detail: 'Totaux, parts en pourcentage', emoji: '1f3c6' },
];
const VARIABLES = [
  ['Nombre de frères et sœurs', 'Combien de frères et sœurs as-tu ?', [0, 1, 2, 3, 4], (v) => (v === 0 ? 'n\'ont ni frère ni sœur' : v === 1 ? 'ont 1 frère ou 1 sœur' : `ont ${v} frères et sœurs`)],
  ['Nombre d\'animaux à la maison', 'Combien d\'animaux as-tu à la maison ?', [0, 1, 2, 3], (v) => (v === 0 ? 'n\'ont pas d\'animal' : v === 1 ? 'ont 1 animal' : `ont ${v} animaux`)],
  ['Nombre de livres lus ce mois-ci', 'Combien de livres as-tu lus ce mois-ci ?', [0, 1, 2, 3, 4], (v) => (v === 0 ? 'n\'ont lu aucun livre' : v === 1 ? 'ont lu 1 livre' : `ont lu ${v} livres`)],
];
const SPORTS = ['le foot', 'la danse', 'le judo', 'la natation', 'le tennis'];
const nomSport = (s) => s.replace(/^(le|la) /, '');
const PARTS = [[[1, 2], [1, 4], [1, 4]], [[1, 4], [1, 2], [1, 4]], [[1, 4], [1, 4], [1, 4], [1, 4]], [[1, 2], [1, 2]]];
const PCT = [[50, 30, 20], [40, 40, 20], [25, 25, 50], [60, 30, 10], [20, 30, 50]];
const NOM_PART = { '1/2': 'la moitié', '1/4': 'un quart', '3/4': 'trois quarts' };
const propres = {
  batons: (niveau, rnd) => {
    const [titre, demande, vals, phrase] = choisir(rnd, VARIABLES), data = vals.map((v) => [v, entre(rnd, v > 2 ? 1 : 2, v > 2 ? 4 : 9)]);
    const sorte = niveau === 0 ? 'lire' : choisir(rnd, niveau === 1 ? ['lire', 'total', 'plus'] : ['total', 'auMoins', 'plus']);
    const v = choisir(rnd, vals), total = data.reduce((s, d) => s + d[1], 0);
    if (sorte === 'plus' && new Set(data.map((d) => d[1])).size !== data.length) return null;
    const q = { lire: [`Combien d'élèves ${phrase(v)} ?`, data[vals.indexOf(v)][1]], total: ['Combien d\'élèves ont répondu en tout ?', total], auMoins: [`Combien d'élèves ont répondu ${2} ou plus ?`, data.filter((d) => d[0] >= 2).reduce((s, d) => s + d[1], 0)], plus: ['Quelle réponse a été donnée par le plus d\'élèves ? (Écris le nombre sous le bâtonnet.)', data.reduce((a, b) => (b[1] > a[1] ? b : a))[0]] }[sorte];
    return { type: 'batons', sorte, data, v, titre, id: `b-${titre}-${data.map((d) => d[1]).join('')}-${sorte}-${v}`, enonce: `On a demandé à des élèves : « ${demande} » Voici leurs réponses. ${q[0]}${dessin(batonnets6(data, { titreX: titre }))}`, saisie: true, bonne: q[1] };
  },
  part: (niveau, rnd) => {
    const fr = choisir(rnd, PARTS), sports = melanger([...SPORTS], rnd).slice(0, fr.length), N = choisir(rnd, [20, 24, 28, 32, 40, 48]), i = entre(rnd, 0, fr.length - 1);
    const [a, b] = fr[i];
    return { type: 'part', a, b, N, s: sports[i], id: `pa-${fr.map((f) => f.join('')).join('')}-${N}-${sports.join()}-${i}`, enonce: `Les ${N} élèves de 5e et de 6e d'une école ont choisi un sport. Combien d'élèves ont choisi <b>${sports[i]}</b> ?${dessin(circulaire6(fr.map((f, k) => [nomSport(sports[k]), f[0] / f[1]])))}`, saisie: true, bonne: (N * a) / b };
  },
  quellePart: (niveau, rnd) => {
    const fr = choisir(rnd, PARTS.slice(0, 2)), sports = melanger([...SPORTS], rnd).slice(0, fr.length), i = entre(rnd, 0, fr.length - 1), deux = rnd() < 0.4 && fr.length === 3;
    const cle = deux ? '3/4' : fr[i].join('/'), quoi = deux ? `${sports[fr.findIndex((f) => f[1] === 2)]} ou ${sports[fr.findIndex((f) => f[1] === 4)]}` : sports[i];
    return situation({ id: `qp-${fr.map((f) => f.join('')).join('')}-${sports.join()}-${i}-${deux}`, question: `Quelle part des élèves a choisi ${quoi} ?${dessin(circulaire6(fr.map((f, k) => [nomSport(sports[k]), f[0] / f[1]])))}`, choix: ['la moitié', 'un quart', 'trois quarts'], bonne: NOM_PART[cle], pourquoi: deux ? 'Une moitié et un quart du disque : cela fait trois quarts.' : `La part ${`de ${quoi}`.replace(/^de le /, 'du ').replace(/^de les /, 'des ')} occupe ${NOM_PART[cle]} du disque.` });
  },
  pct: (niveau, rnd) => {
    const p = choisir(rnd, PCT), sports = melanger([...SPORTS], rnd).slice(0, 3), i = entre(rnd, 0, 2), N = choisir(rnd, p[i] % 2 ? [100, 200] : [50, 100, 200]);
    return { type: 'pct', p: p[i], N, id: `pc-${p.join('')}-${N}-${sports.join()}-${i}`, enonce: `${N} élèves ont choisi un sport. Combien d'élèves ont choisi <b>${sports[i]}</b> ?${dessin(circulaire6(p.map((x, k) => [nomSport(sports[k]), x / 100]), { pct: true }))}`, saisie: true, bonne: (N * p[i]) / 100 };
  },
  echelle: (niveau, rnd) => {
    const e = choisir(rnd, [2, 5, 10]), data = melanger([...SPORTS], rnd).slice(0, 3).map((s) => [nomSport(s), e * entre(rnd, 2, 7)]);
    return { type: 'echelle', e, id: `e-${e}-${data.map((d) => d[1]).join('')}`, enonce: `Sur ce diagramme, de combien d'élèves monte-t-on d'une ligne à la suivante ?${dessin(bandesVerticales(data, e))}`, saisie: true, bonne: e };
  },
  quel: (niveau, rnd) => {
    const data = melanger([...SPORTS], rnd).slice(0, 3).map((s) => [nomSport(s), entre(rnd, 2, 9)]);
    if (new Set(data.map((d) => d[1])).size < 3) return null;
    const echange = data.map((d, i) => [d[0], data[(i + 1) % 3][1]]), change = data.map((d, i) => [d[0], i === 1 ? d[1] + (d[1] < 9 ? 1 : -1) : d[1]]);
    const ordre = melanger([['bon', data], ['a', echange], ['b', change]], rnd), k = ordre.findIndex((o) => o[0] === 'bon');
    return { type: 'quel', id: `q-${data.join()}-${ordre.map((o) => o[0]).join('')}`, enonce: `Voici les réponses d'une classe : ${data.map(([n, v]) => `${n} : ${v} élèves`).join(' ; ')}. Quel diagramme montre ces réponses ?`, choix: ordre.map((o, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${bandesVerticales(o[1]).replace(/width="(\d+)"/, (m, w) => `width="${Math.round(w * 0.78)}"`)}`)), bonne: 'ABC'[k], data };
  },
};
export const { creerQuestion, estJuste, explication, bravo, texte } = lecon({
  propres,
  repris: { bandes: [P5, [0, 1, 1], 'bandes'], tableau: [P5, 1, 'tableau'], circulaire: [P5, [1, 1, 2], 'circulaire'] },
  plan: [['batons', 'bandes', 'part', 'batons', 'quellePart'], ['echelle', 'quel', 'batons', 'part', 'tableau', 'circulaire'], ['batons', 'pct', 'part', 'quel', 'batons', 'pct']],
  explication: (q) => {
    if (q.type === 'batons') {
      if (q.sorte === 'lire') return `<p>Je cherche le bâtonnet du ${q.v}, et je lis le nombre en face de son bout : <b>${q.bonne}</b>.</p>`;
      if (q.sorte === 'total') return `<p>J'additionne tous les bâtonnets : ${q.data.map((d) => d[1]).join(' + ')} = <b>${q.bonne}</b>.</p>`;
      if (q.sorte === 'auMoins') return `<p>« 2 ou plus », ce sont les bâtonnets de 2 et au-delà : ${q.data.filter((d) => d[0] >= 2).map((d) => d[1]).join(' + ')} = <b>${q.bonne}</b>.</p>`;
      return `<p>Je cherche le bâtonnet le plus haut : c'est celui du <b>${q.bonne}</b>.</p>`;
    }
    if (q.type === 'part') return `<p>La part de ${nomSport(q.s)} est ${NOM_PART[`${q.a}/${q.b}`]} du disque. ${q.b === 2 ? `La moitié de ${q.N}, c'est ${q.N} : 2` : `Un quart de ${q.N}, c'est ${q.N} : 4`} = <b>${q.bonne}</b>.</p>`;
    if (q.type === 'pct') return `<p>${q.p} %, c'est ${q.p} élèves sur 100. ${q.N === 100 ? `Il y a 100 élèves : <b>${q.bonne}</b>.` : q.N === 50 ? `Il y a 50 élèves, la moitié de 100, donc ${q.p} : 2 = <b>${q.bonne}</b>.` : `Il y a 200 élèves, le double de 100, donc ${q.p} × 2 = <b>${q.bonne}</b>.`}</p>`;
    if (q.type === 'echelle') return `<p>Je lis les nombres à gauche : 0, ${q.e}, ${2 * q.e}… On monte de <b>${q.e}</b> élèves à chaque ligne.</p>`;
    return `<p>Je compare chaque bande avec la liste : ${q.data.map(([n, v]) => `${n} ${v}`).join(', ')}. Seul le diagramme <b>${q.bonne}</b> a toutes les bonnes hauteurs.</p>`;
  },
});
