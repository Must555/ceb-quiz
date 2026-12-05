// P5 · Grandeurs et mesures · « Proportionnalité : tableaux et graphes fléchés »
// (référentiel FWB, 5e primaire, bloc 2.5, p. 87 : exprimer un rapport par une fraction ; reconnaitre des grandeurs
// directement proportionnelles parmi des graphes fléchés et des tableaux ; identifier un lien multiplicatif ou additif ;
// « nombre de… pour… » ; compléter un graphe fléché ou un tableau ; bloc 2.2, p. 84 : distance et durée).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType, fmt } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { grapheFleche } from '../../dessins-p5.js';
import { tableau2 } from '../../dessins-geo.js';
import { espacer } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Graphes fléchés « × », le nombre pour 1', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Tableaux, proportionnel ou pas ?', emoji: '1f680' },
  { nom: 'Défi', detail: '« × » ou « + » ?, distance et durée', emoji: '1f3c6' },
];
const dessin = (h) => `<span class="dessin">${h}</span>`;
const d1 = (dixiemes) => fmt(dixiemes, 1).replace(/,0$/, ''); // 75 → « 7,5 »
// [contenant, contenu, « pour chaque… », k possibles]
const GRANDEURS = [['paquets', 'biscuits', 'dans chaque paquet', [4, 5, 6, 8, 9]], ['boites', 'crayons', 'dans chaque boite', [6, 8, 10, 12]], ['sachets', 'bonbons', 'dans chaque sachet', [5, 6, 7, 8, 9]], ['tables', 'chaises', 'autour de chaque table', [2, 4, 6]], ['tricycles', 'roues', 'pour chaque tricycle', [3]], ['araignées', 'pattes', 'pour chaque araignée', [8]]];
const VIE = [
  ['Le prix des pommes et leur masse (le prix au kilo ne change pas).', 'Oui', 'Pour 2 fois plus de pommes, on paie 2 fois plus : c\'est proportionnel.'],
  ['L\'âge d\'un enfant et sa taille.', 'Non', 'À 10 ans, on ne mesure pas 2 fois plus qu\'à 5 ans : ce n\'est pas proportionnel.'],
  ['Le nombre de tickets de cinéma achetés et le prix payé (même prix pour chaque ticket).', 'Oui', 'Chaque ticket coute pareil : 3 tickets coutent 3 fois plus qu\'un ticket.'],
  ['Le prix d\'un trajet en taxi (prise en charge, puis prix par km) et la distance.', 'Non', 'La prise en charge se paie une seule fois : pour 2 fois plus de km, on ne paie pas 2 fois plus.'],
  ['La distance parcourue par un train qui roule toujours à la même vitesse et la durée du trajet.', 'Oui', 'À vitesse constante, en 2 fois plus de temps, le train fait 2 fois plus de chemin.'],
  ['L\'âge de Zoé et l\'âge de son frère, qui a 3 ans de plus.', 'Non', 'On ajoute toujours 3 : c\'est un lien « + 3 », pas « × ».'],
  ['Le nombre de litres d\'essence et le prix payé à la pompe.', 'Oui', 'Chaque litre coute pareil : c\'est proportionnel.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['graphe', 'graphe', 'operateur', 'pour1', 'probleme'], ['tableau', 'graphe', 'propo', 'pour1', 'probleme'], ['lien', 'tableau', 'vitesse', 'propo', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'graphe' || type === 'operateur') {
      const [g, dr, , ks] = choisir(rnd, GRANDEURS), k = choisir(rnd, ks), xs = melanger([1, 2, 3, 4, 5, 6, 10], rnd).slice(0, 4).sort((a, b) => a - b), trou = entre(rnd, 0, 3), gauche = niveau > 0 && rnd() < 0.3;
      if (type === 'operateur') return { type, k, xs, id: `o-${k}-${xs.join('')}`, enonce: `Par quel nombre multiplie-t-on pour passer de la colonne de gauche à celle de droite ?${dessin(grapheFleche(xs.map((x) => [x, x * k]), '× …', { gauche: g, droite: dr }))}`, saisie: true, bonne: String(k) };
      const paires = xs.map((x, i) => (i === trou ? (gauche ? ['…', x * k] : [x, '…']) : [x, x * k]));
      return { type, k, x: xs[trou], gauche, id: `g-${k}-${xs.join('')}-${trou}-${gauche}`, enonce: `Complète le graphe fléché : quel nombre remplace « … » ?${dessin(grapheFleche(paires, `× ${k}`, { gauche: g, droite: dr }))}`, saisie: true, bonne: String(gauche ? xs[trou] : xs[trou] * k) };
    }
    if (type === 'pour1') { // nombre de… pour… : 3 cahiers pour 6 € → 1 cahier ?
      const [g, dr, chaque, ks] = choisir(rnd, GRANDEURS), k = choisir(rnd, ks), n = entre(rnd, 2, 6);
      return { type, k, n, g, dr, id: `u-${g}-${k}-${n}`, enonce: `Il y a <b>${n * k} ${dr}</b> pour <b>${n} ${g}</b>, le même nombre ${chaque}. Combien de ${dr} pour <b>1</b> ${g.replace(/s$/, '')} ?`, saisie: true, bonne: String(k) };
    }
    if (type === 'tableau') {
      const [lg, ld, ks] = choisir(rnd, [['kg de pommes', 'prix (€)', [2, 3, 4]], ['nombre de tickets', 'prix (€)', [5, 6, 7, 8, 9, 10, 12]], ['nombre de boites', 'nombre d\'œufs', [6, 10, 12]]]), k = choisir(rnd, ks), xs = [1, ...melanger([2, 3, 4, 5, 6, 8, 10], rnd).slice(0, 3)].sort((a, b) => a - b), trou = entre(rnd, 1, 3);
      const ligne2 = xs.map((x, i) => (i === trou ? '?' : x * k));
      return { type, k, xs, trou, id: `t-${k}-${xs.join('')}-${trou}`, enonce: `Ce tableau est proportionnel. Quel nombre remplace le « ? » ?${dessin(tableau2([lg, ld], xs.map(() => ''), [xs, ligne2]).replace(/<thead>[\s\S]*?<\/thead>/, ''))}`, saisie: true, bonne: String(xs[trou] * k) };
    }
    if (type === 'propo') { const [s, bonne, pourquoi] = choisir(rnd, VIE); return situation({ id: `p-${s}`, histoire: s, question: 'Ces deux grandeurs sont-elles proportionnelles ?', choix: ['Oui', 'Non'], bonne, pourquoi }); }
    if (type === 'lien') { // « × k » ou « + k » ?
      const k = entre(rnd, 2, 6), xs = [1, 2, 3, 4], fois = rnd() < 0.5, ys = xs.map((x) => (fois ? x * k : x + k));
      return { type, k, fois, xs, ys, id: `l-${k}-${fois}`, enonce: `Quel est le lien entre les deux lignes de ce tableau ?${dessin(tableau2(['a', 'b'], xs.map(() => ''), [xs, ys]).replace(/<thead>[\s\S]*?<\/thead>/, ''))}`, choix: [`× ${k}`, `+ ${k}`], bonne: fois ? `× ${k}` : `+ ${k}` };
    }
    if (type === 'vitesse') { // distance et durée, vitesse constante (km en 1 h)
      const v = choisir(rnd, [12, 14, 15, 16, 18, 20]), sorte = choisir(rnd, ['heures', 'demi', 'quart']);
      if (sorte === 'quart' && v % 4) return null;
      const [duree, dist] = sorte === 'heures' ? (() => { const h = entre(rnd, 2, 4); return [`${h} heures`, v * h * 10]; })() : sorte === 'demi' ? ['une demi-heure', v * 5] : ['un quart d\'heure', v * 10 / 4];
      return { type, v, sorte, duree, id: `v-${v}-${sorte}-${dist}`, enonce: `Un cycliste roule toujours à la même vitesse : il fait <b>${v} km en 1 heure</b>. Combien de km fait-il en <b>${duree}</b> ?`, saisie: true, bonne: d1(dist) };
    }
    // Problèmes : recettes (× un nombre), prix (passer par 1).
    const qui = prenom(rnd), sorte = choisir(rnd, niveau === 0 ? ['recette'] : ['recette', 'unite']);
    if (sorte === 'recette') { const p = choisir(rnd, [2, 4]), m = entre(rnd, 2, 4), farine = choisir(rnd, [100, 125, 150, 200, 250]); return probleme({ id: `pb-r-${p}-${m}-${farine}`, histoire: `Pour ${p} personnes, la recette des crêpes demande ${farine} g de farine. ${qui} fait des crêpes pour ${p * m} personnes.`, question: 'Combien de grammes de farine faut-il ?', calcul: `${farine} × ${m}`, implicites: [m], bonne: espacer(farine * m), cherche: `${p * m} personnes, c'est ${m} fois ${p} personnes : il faut ${m} fois plus de farine.`, etapes: [`${p * m} : ${p} = ${m}`, `${farine} × ${m} = ${espacer(farine * m)}`], phrase: `Il faut ${espacer(farine * m)} g de farine.` }); }
    const n = entre(rnd, 2, 5), u = entre(rnd, 2, 6), m = entre(rnd, 6, 10);
    return probleme({ id: `pb-u-${n}-${u}-${m}`, histoire: `${n} cahiers coutent ${n * u} €. ${qui} veut acheter ${m} cahiers pareils.`, question: `Combien va-t-${il(qui)} payer, en euros ?`, calcul: `${n * u} : ${n} × ${m}`, bonne: String(u * m), cherche: 'le prix d\'un cahier (je divise), puis le prix de tous les cahiers (je multiplie).', etapes: [`${n * u} : ${n} = ${u} € pour 1 cahier`, `${u} × ${m} = ${u * m}`], phrase: `${qui} va payer ${u * m} €.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(r, 2) === lireNombre(q.bonne, 2);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'graphe') return `<p>Chaque flèche dit « × ${q.k} ». ${q.gauche ? `Je fais l'inverse : ${q.x * q.k} : ${q.k} = <b>${q.x}</b>.` : `${q.x} × ${q.k} = <b>${q.x * q.k}</b>.`}</p>`;
  if (q.type === 'operateur') return `<p>${q.xs[0]} → ${q.xs[0] * q.k}, et ${q.xs[0] * q.k} : ${q.xs[0]} = ${q.k}. Je vérifie avec une autre ligne : ${q.xs[1]} × ${q.k} = ${q.xs[1] * q.k}. Réponse : <b>× ${q.k}</b>.</p>`;
  if (q.type === 'pour1') return `<p>${q.n * q.k} ${q.dr} pour ${q.n} ${q.g} : pour 1, je divise par ${q.n}. ${q.n * q.k} : ${q.n} = <b>${q.k}</b>.</p>`;
  if (q.type === 'tableau') return `<p>Pour 1 : ${q.k}. On passe de la 1<sup>re</sup> ligne à la 2<sup>e</sup> en multipliant par ${q.k}. ${q.xs[q.trou]} × ${q.k} = <b>${q.bonne}</b>.</p>`;
  if (q.type === 'lien') return `<p>${q.xs.map((x, i) => `${x} → ${q.ys[i]}`).join(' ; ')}. ${q.fois ? `On multiplie toujours par ${q.k} : c'est de la proportionnalité.` : `On ajoute toujours ${q.k} : ce n'est pas de la proportionnalité (2 → ${2 + q.k}, ce n'est pas 2 fois ${1 + q.k}).`} Réponse : <b>${q.bonne}</b>.</p>`;
  return `<p>À vitesse constante, la distance est proportionnelle à la durée. ${q.sorte === 'heures' ? `${q.duree} : ${q.v} × ${q.duree.split(' ')[0]}` : q.sorte === 'demi' ? `Une demi-heure : la moitié de ${q.v}, ${q.v} : 2` : `Un quart d'heure : le quart de ${q.v}, ${q.v} : 4`} = <b>${q.bonne} km</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
