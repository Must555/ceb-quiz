// P5 · Grandeurs et mesures · « Le périmètre ; l'aire du parallélogramme »
// (référentiel FWB, 5e primaire, bloc 2.3, p. 85 : périmètre de polygones, associer une expression de calcul à un
// polygone ; aire du rectangle, du carré et du parallélogramme en lien avec le rectangle ; rectangles de même aire,
// comparer leurs périmètres).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { polygone, rectangleQuadrille } from '../../dessins-p4.js';
import { parallelogramme } from '../../dessins-p5.js';
import { carre } from '../p4/grandeurs.js';
import { uniteOk } from './grandeurs5.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Périmètre, aire du rectangle et du parallélogramme', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le bon calcul, même aire', emoji: '1f680' },
  { nom: 'Défi', detail: 'La hauteur qui manque, comparer', emoji: '1f3c6' },
];
const dessin = (h) => `<span class="dessin">${h}</span>`;
const somme = (t) => t.reduce((a, b) => a + b, 0);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['perimetre', 'aire-rect', 'aire-para', 'aire-para', 'probleme'], ['calcul', 'aire-para', 'perimetre', 'meme', 'probleme'], ['aire-para', 'manque', 'meme', 'calcul', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'perimetre') {
      const n = entre(rnd, 3, niveau ? 6 : 5), c = Array.from({ length: n }, () => entre(rnd, 3, 12));
      if (Math.max(...c) * 2 >= somme(c)) return null; // le polygone doit exister
      return { type, c, id: `p-${c.join('-')}`, enonce: `Quel est le périmètre de ce polygone (en cm) ?${dessin(polygone(c.map((x) => `${x} cm`), c))}`, saisie: true, bonne: String(somme(c)) };
    }
    if (type === 'aire-rect') {
      const carreQ = rnd() < 0.3, L = entre(rnd, 3, 12), l = carreQ ? L : entre(rnd, 2, L - 1);
      return { type, L, l, carreQ, id: `r-${L}-${l}`, enonce: `Quelle est l'aire ${carreQ ? `d'un carré de <b>${L} cm</b> de côté` : `d'un rectangle de <b>${L} cm</b> sur <b>${l} cm</b>`} (en cm²) ?`, saisie: true, bonne: String(L * l) };
    }
    if (type === 'aire-para') {
      const b = entre(rnd, 4, niveau ? 15 : 10), [h, d, c] = choisir(rnd, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]].filter(([hh, dd]) => hh <= (niveau ? 12 : 6) && dd <= b)); // hauteur, décalage, côté penché : le dessin est juste
      if (h === undefined) return null;
      return { type, b, h, d, c, id: `a-${b}-${h}-${c}`, enonce: `Quelle est l'aire de ce parallélogramme (en cm²) ?${dessin(parallelogramme(b, h, d, { cote: c }))}`, saisie: true, bonne: String(b * h) };
    }
    if (type === 'calcul') {
      const forme = choisir(rnd, ['rectangle', 'carre', 'para']), L = entre(rnd, 5, 12), l = forme === 'carre' ? L : entre(rnd, 2, L - 2);
      const bon = forme === 'carre' ? `${L} × 4` : `(${L} + ${l}) × 2`;
      const faux = forme === 'carre' ? [`${L} × ${L}`, `${L} + 4`] : [`${L} × ${l}`, `${L} + ${l}`, `${L} × ${l} × 2`];
      const per = forme === 'carre' ? 4 * L : 2 * (L + l), vaut = (c) => Function(`return ${c.replace(/×/g, '*')}`)();
      if (faux.filter((c) => vaut(c) !== per).length < 2) return null; // aucune autre proposition ne doit donner le périmètre
      const nom = forme === 'carre' ? `un carré de ${L} cm de côté` : forme === 'rectangle' ? `un rectangle de ${L} cm sur ${l} cm` : `un parallélogramme dont les côtés mesurent ${L} cm et ${l} cm`;
      return { type, forme, L, l, id: `k-${forme}-${L}-${l}`, enonce: `Quel calcul donne le <b>périmètre</b> d'${nom} ?`, choix: melanger([bon, ...melanger(faux.filter((c) => vaut(c) !== per), rnd).slice(0, 2)], rnd), bonne: bon };
    }
    if (type === 'manque') { // la hauteur (ou la base) à partir de l'aire
      const b = entre(rnd, 3, 10), h = entre(rnd, 2, 10), quoi = rnd() < 0.5 ? 'hauteur' : 'base';
      return { type, b, h, quoi, id: `m-${b}-${h}-${quoi}`, enonce: `Un parallélogramme a une aire de <b>${b * h} cm²</b>. Sa ${quoi === 'hauteur' ? `base mesure <b>${b} cm</b>. Combien mesure sa hauteur` : `hauteur mesure <b>${h} cm</b>. Combien mesure sa base`} (en cm) ?`, saisie: true, bonne: String(quoi === 'hauteur' ? h : b) };
    }
    if (type === 'meme') { // même aire, pas le même périmètre
      const a = choisir(rnd, [12, 16, 18, 20, 24, 30, 36]), div = [];
      for (let x = 2; x <= a / 2; x++) if (a % x === 0 && x >= a / x) div.push([x, a / x]);
      if (div.length < 2) return null;
      const [[L1, l1], [L2, l2]] = melanger([...div], rnd);
      const p1 = 2 * (L1 + l1), p2 = 2 * (L2 + l2), q = rnd() < 0.5 ? 'aire' : 'perimetre';
      const A = `${L1} cm × ${l1} cm`, B = `${L2} cm × ${l2} cm`;
      if (q === 'aire') { // une fois sur deux, B est un peu plus grand ou plus petit
        const [L3, l3] = rnd() < 0.5 ? [L2, l2] : [L2 + choisir(rnd, [-1, 1]), l2], a2 = L3 * l3, B2 = `${L3} cm × ${l3} cm`;
        if (L3 < l3 || L3 < 2) return null;
        return { type, sorte: q, a, a2, A, B: B2, p1, p2, id: `s-a-${a}-${L1}-${L3}-${l3}`, enonce: `Deux rectangles : le rectangle A mesure <b>${A}</b>, le rectangle B mesure <b>${B2}</b>. Que peut-on dire de leurs aires ?`, choix: ['Elles sont égales.', 'A a la plus grande aire.', 'B a la plus grande aire.'], bonne: a2 === a ? 'Elles sont égales.' : a > a2 ? 'A a la plus grande aire.' : 'B a la plus grande aire.' };
      }
      return { type, sorte: q, a, A, B, p1, p2, id: `s-p-${a}-${L1}-${L2}`, enonce: `Deux rectangles de même aire : A mesure <b>${A}</b>, B mesure <b>${B}</b>. Lequel a le plus grand périmètre ?`, choix: ['A', 'B', 'Ils ont le même périmètre.'], bonne: p1 > p2 ? 'A' : 'B' };
    }
    // Problèmes : clôture (périmètre), pelouse ou tapis (aire).
    const qui = prenom(rnd), sorte = choisir(rnd, ['cloture', 'pelouse', 'tapis']);
    if (sorte === 'cloture') { const L = entre(rnd, 8, 25), l = entre(rnd, 5, L - 1); return probleme({ id: `pb-c-${L}-${l}`, histoire: `Le potager de ${qui} est un rectangle de ${L} m sur ${l} m. On veut l'entourer d'une clôture.`, question: 'Combien de mètres de clôture faut-il ?', calcul: `(${L} + ${l}) × 2`, implicites: [2], bonne: String(2 * (L + l)), cherche: 'le tour du potager : le périmètre, (longueur + largeur) × 2.', etapes: [`${L} + ${l} = ${L + l}`, `${L + l} × 2 = ${2 * (L + l)}`], phrase: `Il faut ${2 * (L + l)} m de clôture.`, unite: 'm' }); }
    if (sorte === 'pelouse') { const b = entre(rnd, 6, 20), h = entre(rnd, 4, 12); return probleme({ id: `pb-p-${b}-${h}`, histoire: `Une pelouse a la forme d'un parallélogramme. Sa base mesure ${b} m et sa hauteur ${h} m.`, question: 'Quelle est son aire, en m² ?', calcul: `${b} × ${h}`, bonne: String(b * h), cherche: 'l\'aire du parallélogramme : base × hauteur.', etapes: [`${b} × ${h} = ${b * h}`], phrase: `La pelouse mesure ${b * h} m².`, unite: 'm²' }); }
    const L = entre(rnd, 2, 4), l = entre(rnd, 1, L - 1);
    return probleme({ id: `pb-t-${L}-${l}`, histoire: `${qui} achète un tapis rectangulaire de ${L} m sur ${l} m pour sa chambre.`, question: 'Quelle est l\'aire du tapis, en m² ?', calcul: `${L} × ${l}`, bonne: String(L * l), cherche: 'l\'aire du rectangle : longueur × largeur.', etapes: [`${L} × ${l} = ${L * l}`], phrase: `Le tapis mesure ${L * l} m².`, unite: 'm²' });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  const u = q.type === 'probleme' ? [q.unite] : q.type === 'perimetre' || q.type === 'manque' ? ['cm'] : ['cm²'];
  return uniteOk(carre(r), u) && lireNombre(carre(r)) === lireNombre(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'perimetre') return `<p>Le périmètre est le tour : j'additionne tous les côtés. ${q.c.join(' + ')} = <b>${q.bonne} cm</b>.</p>`;
  if (q.type === 'aire-rect') return `<p>Aire ${q.carreQ ? 'du carré = côté × côté' : 'du rectangle = longueur × largeur'} : ${q.L} × ${q.l} = <b>${q.bonne} cm²</b>.</p>${q.L <= 12 && q.l <= 8 ? `<span class="dessin">${rectangleQuadrille(q.L, q.l)}</span>` : ''}`;
  if (q.type === 'aire-para') return `<p>Aire du parallélogramme = base × hauteur. La hauteur est le trait en pointillés (${q.h} cm), pas le côté penché (${q.c} cm). ${q.b} × ${q.h} = <b>${q.bonne} cm²</b>.</p><span class="dessin">${parallelogramme(q.b, q.h, q.d, { cote: q.c })}</span>`;
  if (q.type === 'calcul') return `<p>Le périmètre est le tour : ${q.forme === 'carre' ? `4 côtés de ${q.L} cm, donc <b>${q.L} × 4</b>` : q.forme === 'para' ? `les côtés opposés ont la même longueur ; deux fois chaque côté, donc <b>(${q.L} + ${q.l}) × 2</b>` : `deux fois la longueur et deux fois la largeur, donc <b>(${q.L} + ${q.l}) × 2</b>`}.${q.forme === 'para' ? '' : ` ${q.forme === 'carre' ? `${q.L} × ${q.L}` : `${q.L} × ${q.l}`} donnerait l'aire, pas le périmètre.`}</p>`;
  if (q.type === 'manque') return `<p>Aire = base × hauteur : ${q.quoi === 'hauteur' ? `${q.b} × … = ${q.b * q.h}` : `… × ${q.h} = ${q.b * q.h}`}. ${q.b} × ${q.h} = ${q.b * q.h}, donc la ${q.quoi} mesure <b>${q.bonne} cm</b>.</p>`;
  if (q.sorte === 'aire') return `<p>Aire de A : ${q.A.replace(/ cm/g, '')} = ${q.a} cm². Aire de B : ${q.B.replace(/ cm/g, '')} = ${q.a2} cm². ${q.a === q.a2 ? '<b>Les aires sont égales</b>, même si les rectangles ont des formes différentes.' : `<b>${q.bonne}</b> Je calcule les aires, je ne me fie pas à la forme.`}</p>`;
  return `<p>Les deux rectangles ont la même aire (${q.a} cm²). Périmètres : A = ${q.p1} cm, B = ${q.p2} cm. C'est <b>${q.bonne}</b> qui a le plus grand périmètre : le rectangle le plus allongé a le plus grand tour.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
