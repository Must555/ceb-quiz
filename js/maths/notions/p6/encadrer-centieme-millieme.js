// P6 · Nombres et calculs · « Comparer, ranger, encadrer au centième et au millième ; la droite graduée »
// (référentiel FWB, 6e primaire, bloc 3.1, p. 103-104 : comparer et ordonner des nombres de trois à six chiffres, avec ou
// sans virgule ; encadrer un nombre décimal au centième ou au millième près ; placer un nombre limité au millième sur une
// droite graduée, sous-graduée). Les nombres sont gardés en millièmes entiers (3,472 → 3472), sauf l'affichage de la
// calculatrice (4 chiffres après la virgule, en dix-millièmes) pour encadrer au millième.
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType, fmt } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { PRENOMS, probleme, explicationProbleme, il } from '../../contextes.js';
import { dec, droite, placerSurDroite } from '../p5/decimaux-millieme.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Comparer, encadrer au dixième et au centième', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Ranger, au millième, la droite graduée', emoji: '1f680' },
  { nom: 'Défi', detail: 'Droites sous-graduées, intercaler, problèmes', emoji: '1f3c6' },
];
const signe = (x, y) => (x < y ? '<' : x > y ? '>' : '=');
// Paires à comparer (en millièmes) : le piège « le plus long est le plus grand », les zéros, les entiers de 6 chiffres.
function paire(rnd, niveau) {
  const e = entre(rnd, 0, niveau ? 999 : 99), sorte = choisir(rnd, niveau ? ['long', 'zero', 'proche', 'egal', 'naturel', 'long'] : ['long', 'egal', 'proche', 'long']);
  if (sorte === 'long') return [e * 1000 + entre(rnd, 1, 8) * 100, e * 1000 + entre(rnd, 10, 99) * 10 + (niveau ? entre(rnd, 1, 9) : 0), sorte]; // 0,7 et 0,65(4)
  if (sorte === 'zero') { const d = entre(rnd, 1, 9); return [e * 1000 + d * 10, e * 1000 + d * 100, sorte]; } // 5,07 et 5,7
  if (sorte === 'egal') { const d = entre(rnd, 1, 9) * 100; return [e * 1000 + d, e * 1000 + d, sorte]; }
  if (sorte === 'naturel') { const a = entre(rnd, 100000, 999999), b = a + choisir(rnd, [1, 10, 100, 1000]) * choisir(rnd, [-1, 1]); return [a * 1000, b * 1000, sorte]; }
  const a = e * 1000 + (niveau ? entre(rnd, 100, 989) : 10 * entre(rnd, 10, 98)); return [a, a + (niveau ? choisir(rnd, [1, 10]) : 10), sorte]; // 4,376 et 4,386 (Découverte : centièmes)
}
const ecrire = (v, sorte, i) => (sorte === 'naturel' ? espacer(v / 1000) : sorte === 'egal' && i === 1 ? `${dec(v)}0` : dec(v));
// Encadrer : u = 100 (dixième), 10 (centième) ; au millième : nombre de la calculatrice en dix-millièmes.
const PRES = { 100: 'au dixième près', 10: 'au centième près', 1: 'au millième près' };
// Une borne s'écrit avec tous ses chiffres : 2,30 (au centième), 3,000 (au millième).
const fx = (v, u) => fmt(v, 3).slice(0, u === 100 ? -2 : u === 10 ? -1 : undefined);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['comparer', 'comparer', 'encadrer', 'droite', 'placer'], ['comparer', 'ranger', 'encadrer', 'droite', 'placer', 'encadrer', 'probleme'], ['ranger', 'encadrer', 'droite', 'placer', 'intercaler', 'probleme', 'comparer']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'comparer') {
      const p = paire(rnd, niveau), [x, y, sorte] = rnd() < 0.5 ? p : [p[1], p[0], p[2]], i = p[0] === x ? 0 : 1;
      const ax = ecrire(x, sorte, i), ay = ecrire(y, sorte, 1 - i);
      if (ax === ay) return null;
      return { type, x, y, sorte, id: `c-${ax}-${ay}`, enonce: `Quel signe faut-il écrire ?${grand(`${ax} … ${ay}`)}`, choix: ['<', '>', '='], bonne: signe(x, y) };
    }
    if (type === 'ranger') { // 4 nombres de même partie entière (ou presque) : 0,8 ; 0,75 ; 0,805 ; 0,078
      const e = entre(rnd, 0, 20), vs = [e * 1000 + entre(rnd, 1, 9) * 100, e * 1000 + entre(rnd, 11, 99) * 10, e * 1000 + entre(rnd, 101, 999), e * 1000 + entre(rnd, 1, 99)];
      if (new Set(vs).size < 4) return null;
      const croissant = rnd() < 0.6, tri = (t) => (croissant ? t : [...t].reverse());
      const bon = tri([...vs].sort((a, b) => a - b)), parLongueur = tri([...vs].sort((a, b) => dec(a).length - dec(b).length || a - b));
      const apres = tri([...vs].sort((a, b) => Number(dec(a).split(',')[1] ?? 0) - Number(dec(b).split(',')[1] ?? 0))); // erreur : les chiffres après la virgule lus comme un entier
      const cands = [...new Set([bon, parLongueur, apres].map((t) => t.map(dec).join(' ; ')))];
      if (cands.length < 3) return null;
      return { type, vs, croissant, id: `r-${[...vs].sort().join('.')}-${croissant}`, enonce: `Range ces nombres du plus ${croissant ? 'petit au plus grand' : 'grand au plus petit'} :${grand(melanger([...vs], rnd).map(dec).join(' ; '))}`, choix: melanger([...cands], rnd), bonne: cands[0] };
    }
    if (type === 'encadrer') {
      const u = niveau === 0 ? choisir(rnd, [100, 10]) : choisir(rnd, niveau === 1 ? [10, 10, 1] : [10, 1, 1]), quoi = rnd() < 0.5 ? 'bas' : 'haut';
      if (u === 1) { // la calculatrice affiche 4 chiffres après la virgule : 1 : 3 = 0,3333
        const v = entre(rnd, 0, 99) * 10000 + entre(rnd, 1, 999) * 10 + entre(rnd, 1, 9), bas = Math.floor(v / 10), haut = bas + 1; // v en dix-millièmes, bornes en millièmes
        const ecr = `${Math.floor(v / 10000)},${String(v % 10000).padStart(4, '0')}`;
        return { type, u, v, bas, haut, quoi, calc: true, id: `e-${v}-${quoi}`, enonce: `La calculatrice affiche <b>${ecr.replace(',', '.')}</b>, c'est-à-dire ${ecr}. Encadre ce nombre ${PRES[1]} :${grand(quoi === 'bas' ? `… &lt; ${ecr} &lt; ${fx(haut, 1)}` : `${fx(bas, 1)} &lt; ${ecr} &lt; …`)}`, saisie: true, bonne: fx(quoi === 'bas' ? bas : haut, 1) };
      }
      const v = entre(rnd, 1, niveau === 0 ? 20 : 999) * 1000 + entre(rnd, 1, 99) * 10 + (u === 10 ? entre(rnd, 1, 9) : 0);
      if (v % u === 0) return null;
      const bas = Math.floor(v / u) * u, haut = bas + u;
      return { type, u, v, bas, haut, quoi, id: `e-${v}-${u}-${quoi}`, enonce: `Encadre ${dec(v)} ${PRES[u]} :${grand(quoi === 'bas' ? `… &lt; ${dec(v)} &lt; ${fx(haut, u)}` : `${fx(bas, u)} &lt; ${dec(v)} &lt; …`)}`, saisie: true, bonne: fx(quoi === 'bas' ? bas : haut, u) };
    }
    if (type === 'intercaler') { // entre deux centièmes qui se suivent (2,34 et 2,35) : il faut des millièmes
      const bas = 10 * entre(rnd, 11, 9999), haut = bas + 10;
      return { type, bas, haut, id: `i-${bas}`, enonce: `Écris un nombre <b>compris entre</b> ${grand(`${dec(bas)} et ${dec(haut)}`)}(Il y a plusieurs bonnes réponses.)`, saisie: true, bonne: dec(bas + 5), plusieurs: true };
    }
    if (type === 'probleme') {
      const [a, b] = melanger([...PRENOMS], rnd), [epreuve, gagne, e1, e2, plusPetit] = choisir(rnd, [['Au saut en longueur', 'a sauté le plus loin', 2, 3, false], ['Au lancer de balle', 'a lancé le plus loin', 15, 34, false], ['À la course de 60 m', 'a été le plus rapide', 9, 12, true]]);
      // Défi : même chiffre des dixièmes (2,5 et 2,53) ; Entrainement : des dixièmes différents (2,1 et 2,46).
      const e = entre(rnd, e1, e2), x0 = e * 1000 + entre(rnd, 1, 8) * 100, y0 = niveau === 2 ? x0 + entre(rnd, 1, 9) * 10 : e * 1000 + entre(rnd, 11, 99) * 10;
      const [x, y] = rnd() < 0.5 ? [x0, y0] : [y0, x0];
      if (x === y || (Math.floor(x / 100) === Math.floor(y / 100)) !== (niveau === 2)) return null;
      const u = plusPetit ? 'secondes' : 'm', g = (plusPetit ? x < y : x > y) ? a : b;
      return probleme({ id: `pb-${epreuve}-${x}-${y}`, histoire: `${epreuve}, ${a} a fait ${dec(x)} ${u} et ${b} ${dec(y)} ${u}.`, question: `Qui ${gagne} ?`, calcul: x > y ? `${dec(x)} > ${dec(y)}` : `${dec(x)} < ${dec(y)}`, choix: [a, b], bonne: g, cherche: plusPetit ? 'le plus petit temps : je compare la partie entière, puis les dixièmes, puis les centièmes.' : 'la plus grande longueur : je compare la partie entière, puis les dixièmes, puis les centièmes.', etapes: [`${dec(x)} ${signe(x, y)} ${dec(y)} (${Math.floor(x / 100) === Math.floor(y / 100) ? `mêmes dixièmes ; je compare les centièmes : ${Math.floor(x / 10) % 10} et ${Math.floor(y / 10) % 10}` : `je compare les dixièmes : ${Math.floor(x / 100) % 10} et ${Math.floor(y / 100) % 10}`})`], phrase: `C'est ${g} qui ${il(g) === 'elle' ? gagne.replace('le plus rapide', 'la plus rapide') : gagne}.` });
    }
    // Droite graduée : un petit intervalle vaut 0,1, 0,01 ou 0,001 ; au Défi, droites « sous-graduées » (0,05 ; 0,02 ; 0,005).
    const u = niveau === 0 ? choisir(rnd, [100, 10]) : niveau === 1 ? choisir(rnd, [10, 1]) : choisir(rnd, [50, 20, 5, 1]);
    const a = u * 10 * entre(rnd, 1, 40) + (u <= 10 ? 1000 * entre(rnd, 0, 9) : 0), t = entre(rnd, 1, 9);
    if (type === 'placer') {
      const { marques, bonne } = placerSurDroite(rnd, t);
      return { type, a, u, t, id: `p-${a}-${u}-${t}`, enonce: `Quelle flèche montre ${grand(`${dec(a + t * u)} ?`)}<span class="dessin">${droite(a, u, null, marques)}</span>`, choix: ['A', 'B', 'C'], bonne };
    }
    return { type: 'droite', a, u, t, id: `d-${a}-${u}-${t}`, enonce: `Quel nombre la flèche montre-t-elle ?<span class="dessin">${droite(a, u, t)}</span>`, saisie: true, bonne: dec(a + t * u) };
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  const v = lireNombre(r, 3);
  if (q.type === 'intercaler') return Number.isFinite(v) && v > q.bas && v < q.haut;
  return v === lireNombre(q.bonne, 3);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'comparer') return q.sorte === 'naturel' ? `<p>Même nombre de chiffres : je compare chiffre par chiffre en partant de la gauche : ${espacer(q.x / 1000)} <b>${{ '<': '&lt;', '>': '&gt;', '=': '=' }[q.bonne]}</b> ${espacer(q.y / 1000)}.</p>`
    : `<p>J'écris les deux nombres avec autant de chiffres après la virgule : ${fmt3(q.x)} et ${fmt3(q.y)}. Je compare la partie entière, puis les dixièmes, les centièmes, les millièmes : ${dec(q.x)} <b>${{ '<': '&lt;', '>': '&gt;', '=': '=' }[q.bonne]}</b> ${dec(q.y)}.</p>`;
  if (q.type === 'ranger') return `<p>J'écris tous les nombres avec 3 chiffres après la virgule : ${[...q.vs].sort((a, b) => a - b).map(fmt3).join(' ; ')}. Je compare d'abord les dixièmes, puis les centièmes. Le nombre le plus long n'est pas forcément le plus grand. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'encadrer') return `<p>${PRES[q.u][0].toUpperCase() + PRES[q.u].slice(1)}, les deux nombres ont ${q.u === 100 ? 'un chiffre' : q.u === 10 ? 'deux chiffres' : 'trois chiffres'} après la virgule et un écart de ${dec(q.u)}. Donc <b>${fx(q.bas, q.u)}</b> &lt; ${q.calc ? 'le nombre' : dec(q.v)} &lt; <b>${fx(q.haut, q.u)}</b>.</p>`;
  if (q.type === 'intercaler') return `<p>${dec(q.bas)} = ${fmt3(q.bas)} et ${dec(q.haut)} = ${fmt3(q.haut)}. Avec les millièmes, je trouve des nombres entre les deux : ${fmt3(q.bas + 1)}, ${fmt3(q.bas + 5)}, ${fmt3(q.bas + 9)}…</p>`;
  const ab = `Entre ${dec(q.a)} et ${dec(q.a + 10 * q.u)}, il y a 10 petits intervalles : l'écart est ${dec(10 * q.u)}, donc chaque petit trait ajoute ${dec(q.u)}.`;
  if (q.type === 'placer') return `<p>${ab} ${dec(q.a + q.t * q.u)} = ${dec(q.a)} + (${q.t} × ${dec(q.u)}). Je compte ${q.t} trait${q.t > 1 ? 's' : ''} à partir de ${dec(q.a)}. C'est la flèche <b>${q.bonne}</b>.</p>`;
  return `<p>${ab} La flèche est sur le ${q.t}<sup>${q.t === 1 ? 'er' : 'e'}</sup> trait. ${dec(q.a)} + (${q.t} × ${dec(q.u)}) = <b>${q.bonne}</b>.</p>`;
}
const fmt3 = (v) => { const s = dec(v); const [en, d = ''] = s.split(','); return `${en},${d.padEnd(3, '0')}`; };
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
