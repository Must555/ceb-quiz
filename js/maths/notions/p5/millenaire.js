// P5 · Grandeurs et mesures · « Millénaires ; centièmes de seconde »
// (référentiel FWB, 5e primaire, bloc 2.2, p. 83-84 : seconde, minute, heure, année, décennie, siècle, millénaire ;
// 1 seconde = 10 dixièmes de seconde = 100 centièmes de seconde ; chronomètre).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { deuxPrenoms, prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { chronometre } from '../../dessins-p5.js';
import { espacer } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Siècles, millénaires, le chronomètre', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Convertir, qui a gagné ?', emoji: '1f680' },
  { nom: 'Défi', detail: 'Écarts au centième, problèmes', emoji: '1f3c6' },
];
const dessin = (h) => `<span class="dessin">${h}</span>`;
const t = (cs) => `${Math.floor(cs / 100)},${String(cs % 100).padStart(2, '0')} s`; // 1247 → « 12,47 s »
const rang = (n) => `${n}<sup>${n === 1 ? 'er' : 'e'}</sup>`;
const EPREUVES = [['au 60 m', 850, 1250], ['au 50 m nage libre', 3500, 5500], ['au 100 m', 1450, 1900], ['au slalom à ski', 4000, 6000]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['siecle', 'millenaire', 'chrono', 'conv', 'probleme'], ['conv', 'siecle', 'centiemes', 'gagnant', 'probleme'], ['millenaire', 'conv', 'ecart', 'gagnant', 'centiemes', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'siecle' || type === 'millenaire') {
      const a = choisir(rnd, [entre(rnd, 1, 2100), entre(rnd, 1000, 2100), choisir(rnd, [100, 1000, 1500, 2000, 2001, 1001, 1901])]);
      const s = Math.ceil(a / 100), m = Math.ceil(a / 1000);
      return type === 'siecle'
        ? { type, a, id: `s-${a}`, enonce: `En quel <b>siècle</b> est l'année <b>${a}</b> ? (Écris le numéro du siècle : par exemple 15 pour le 15<sup>e</sup> siècle.)`, saisie: true, bonne: String(s) }
        : { type, a, id: `m-${a}`, enonce: `En quel <b>millénaire</b> est l'année <b>${a}</b> ? (Écris le numéro : 1, 2 ou 3.)`, saisie: true, bonne: String(m) };
    }
    if (type === 'conv') {
      const sorte = choisir(rnd, niveau === 0 ? ['m-s', 'm-a'] : ['m-s', 'm-a', 's-m', 'm-d', 'a-m']), n = entre(rnd, 2, niveau === 2 ? 12 : 5);
      const [txt, bonne] = { 'm-s': [`${n} millénaires = … siècles`, n * 10], 'm-a': [`${n} millénaires = … ans`, n * 1000], 's-m': [`${n * 10} siècles = … millénaires`, n], 'm-d': [`${n} millénaires = … décennies`, n * 100], 'a-m': [`${espacer(n * 1000)} ans = … millénaires`, n] }[sorte];
      return { type, sorte, n, id: `c-${sorte}-${n}`, enonce: `Complète :<span class="grand">${txt}</span>`, saisie: true, bonne: espacer(bonne) };
    }
    if (type === 'chrono') { // lire un chronomètre
      const cs = entre(rnd, 501, 5999), quoi = rnd() < 0.5 ? 's' : 'c';
      if (cs % 100 < 10) return null; // pas de « 12,07 » au premier niveau
      return { type, cs, quoi, id: `ch-${cs}-${quoi}`, enonce: `Le chronomètre affiche ce temps.${dessin(chronometre(cs))}Combien de <b>${quoi === 's' ? 'secondes entières' : 'centièmes de seconde en plus des secondes'}</b> ?`, saisie: true, bonne: String(quoi === 's' ? Math.floor(cs / 100) : cs % 100) };
    }
    if (type === 'centiemes') { // 3,5 s = … centièmes ; 250 centièmes = … s
      const cs = choisir(rnd, [entre(rnd, 1, 9) * 100 + 50, entre(rnd, 101, 999), entre(rnd, 1, 9) * 100]), sens = rnd() < 0.5;
      return sens
        ? { type, cs, sens, id: `ce-${cs}-a`, enonce: `Complète :<span class="grand">${t(cs).replace(',00', '').replace(/,(\d)0 s$/, ',$1 s')} = … centièmes de seconde</span>`, saisie: true, bonne: String(cs) }
        : { type, cs, sens, id: `ce-${cs}-b`, enonce: `Complète :<span class="grand">${cs} centièmes de seconde = … s</span>`, saisie: true, bonne: t(cs).replace(' s', '').replace(',00', '').replace(/(,\d)0$/, '$1') };
    }
    if (type === 'gagnant' || type === 'ecart') {
      const [ep, a, b] = choisir(rnd, EPREUVES), [p1, p2] = deuxPrenoms(rnd), x = entre(rnd, a, b), y = x + choisir(rnd, [entre(rnd, 3, 40), -entre(rnd, 3, 40)]);
      if (Math.floor(x / 100) !== Math.floor(y / 100) && type === 'gagnant' && rnd() < 0.7) return null; // souvent les mêmes secondes : il faut lire les centièmes
      if (type === 'gagnant') {
        const p3 = prenom(rnd), z = Math.min(x, y) + choisir(rnd, [1, 2, 3]) * 100 + entre(rnd, 1, 9) * 10; // le troisième : plus lent
        if (p3 === p1 || p3 === p2) return null;
        const temps = [[p1, x], [p2, y], [p3, z]], gagnant = temps.reduce((m, c) => (c[1] < m[1] ? c : m))[0];
        return { type, ep, temps, id: `g-${x}-${y}-${z}`, enonce: `Voici les temps ${ep} : ${temps.map(([p, v]) => `${p} : <b>${t(v)}</b>`).join(' ; ')}. Qui a gagné ?`, choix: [p1, p2, p3], bonne: gagnant };
      }
      const [r, l] = x < y ? [p1, p2] : [p2, p1];
      return { type, ep, x, y, r, l, id: `e-${x}-${y}`, enonce: `${ep[0].toUpperCase() + ep.slice(1)}, ${p1} fait <b>${t(x)}</b> et ${p2} <b>${t(y)}</b>. De combien de <b>centièmes de seconde</b> ${r} est-${il(r)} plus rapide ?`, saisie: true, bonne: String(Math.abs(x - y)) };
    }
    // Problèmes : des années.
    const qui = prenom(rnd), sorte = choisir(rnd, ['fete', 'avant', 'duree']);
    if (sorte === 'fete') { const a = entre(rnd, 1027, 1100); return probleme({ id: `pb-f-${a}`, histoire: `Le village de ${qui} a été fondé en ${a}.`, question: 'En quelle année le village fêtera-t-il son millénaire (1 000 ans) ?', calcul: `${a} + 1000`, bonne: String(a + 1000), implicites: [1000], cherche: 'l\'année, 1 000 ans plus tard : j\'ajoute 1 000.', etapes: [`${a} + 1 000 = ${a + 1000}`], phrase: `Le village fêtera son millénaire en ${a + 1000}.` }); }
    if (sorte === 'avant') { const a = entre(rnd, 100, 400); return probleme({ id: `pb-a-${a}`, histoire: `Un pont romain a été construit en l'an ${a}.`, question: 'Combien d\'années avant l\'an 2000 le pont a-t-il été construit ?', calcul: `2000 − ${a}`, bonne: espacer(2000 - a), cherche: 'l\'écart entre les deux dates : 2000 moins l\'année du pont.', etapes: [`2 000 − ${a} = ${espacer(2000 - a)}`], phrase: `Le pont a été construit ${espacer(2000 - a)} ans avant l'an 2000.` }); }
    const n = entre(rnd, 2, 9);
    return probleme({ id: `pb-d-${n}`, histoire: `Un très vieux chêne a ${n} siècles.`, question: 'Quel âge a-t-il, en années ?', calcul: `${n} × 100`, bonne: String(n * 100), implicites: [100], cherche: '1 siècle = 100 ans.', etapes: [`${n} × 100 = ${n * 100}`], phrase: `Le chêne a ${n * 100} ans.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'centiemes' && !q.sens) return lireNombre(r, 2) === lireNombre(q.bonne, 2);
  return lireNombre(r) === lireNombre(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'siecle') return `<p>Le 1<sup>er</sup> siècle va de l'an 1 à l'an 100, le 2<sup>e</sup> de 101 à 200… L'année ${q.a} est dans le ${rang(Number(q.bonne))} siècle (de ${(q.bonne - 1) * 100 + 1} à ${q.bonne * 100}). Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'millenaire') return `<p>Le 1<sup>er</sup> millénaire va de l'an 1 à l'an 1000, le 2<sup>e</sup> de 1001 à 2000, le 3<sup>e</sup> de 2001 à 3000. L'année ${q.a} est dans le ${rang(Number(q.bonne))} millénaire. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'conv') return `<p>1 millénaire = 10 siècles = 100 décennies = 1 000 ans. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'chrono') return `<p>Avant la virgule : les secondes (${Math.floor(q.cs / 100)}). Après la virgule : les centièmes de seconde (${q.cs % 100}). Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'centiemes') return q.sens ? `<p>1 seconde = 100 centièmes de seconde. ${Math.floor(q.cs / 100)} × 100 + ${q.cs % 100} = <b>${q.cs} centièmes</b>.</p>` : `<p>100 centièmes font 1 seconde : je divise par 100. ${q.cs} : 100 = <b>${q.bonne} s</b>.</p>`;
  if (q.type === 'gagnant') return `<p>À la course, le plus <b>petit</b> temps gagne. Je compare d'abord les secondes, puis les centièmes : ${[...q.temps].sort((a, b) => a[1] - b[1]).map(([p, v]) => `${p} (${t(v)})`).join(' &lt; ')}. <b>${q.bonne}</b> a gagné.</p>`;
  const [a, b] = [Math.min(q.x, q.y), Math.max(q.x, q.y)], s = Math.floor(b / 100) * 100;
  return `<p>${s > a && b > s ? `De ${t(a)} à ${t(s)} : ${s - a} centièmes ; de ${t(s)} à ${t(b)} : ${b - s} centièmes. ${s - a} + ${b - s} = <b>${b - a} centièmes</b>` : s > a ? `De ${t(a)} à ${t(b)}, il y a <b>${b - a} centièmes</b>` : `${b % 100} − ${a % 100} = <b>${b - a} centièmes</b>`}. ${q.r} a le plus petit temps : ${q.r} est plus rapide.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
