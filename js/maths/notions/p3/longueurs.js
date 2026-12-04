// P3 · Grandeurs et mesures · « Les longueurs : m, dm, cm, km »
// (référentiel FWB, 3e primaire, blocs 2.1-2.2, p. 52-54 : mètre, décimètre, centimètre, kilomètre ; mesurer, estimer,
// conversions simples ; comparer des longueurs). Mesures entières, gardées en mm (pas de virgule en P3).
import { entre, choisir, sansDoublon, grand, choisirType, lireNombre } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { latte } from '../../dessins-p2.js';
import { dessin } from './commun.js';
import { mes, deux, egal, en } from './grandeurs3.js';
import { espacer } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Lire la latte, m → cm, choisir l\'unité', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Dans les deux sens, « 1 m 35 cm »', emoji: '1f680' },
  { nom: 'Défi', detail: 'Comparer, km et m, problèmes', emoji: '1f3c6' },
];
const M = { km: 1000000, m: 1000, dm: 100, cm: 10 }; // en mm
const OBJETS = [['la longueur d\'une gomme', 'cm', [3, 4, 5, 6]], ['la hauteur d\'une porte', 'm', [2]], ['la distance entre deux villes', 'km', [15, 30, 60]], ['la longueur d\'un crayon', 'cm', [12, 15, 17]],
  ['la longueur d\'une salle de classe', 'm', [7, 8, 9]], ['la longueur d\'un trajet en voiture', 'km', [20, 40, 80]], ['la largeur d\'un cahier', 'cm', [17, 21]], ['la hauteur d\'un arbre', 'm', [10, 15, 20]], ['la longueur d\'une piscine', 'm', [25, 50]], ['la largeur d\'un timbre', 'cm', [2, 3]]];
const UNITE_PLUS = { cm: 'centimètres (cm)', dm: 'décimètres (dm)', m: 'mètres (m)', km: 'kilomètres (km)' };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['latte', 'bas', 'bas', 'unite', 'probleme'], ['bas', 'haut', 'deux', 'latte', 'unite', 'probleme'], ['comparer', 'km', 'deux', 'haut', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'latte') {
      const a = niveau ? entre(rnd, 1, 4) : 0, b = a + entre(rnd, 4, 15 - a - (niveau ? 0 : 0));
      if (b > 15 || b - a < 3) return null;
      return { type, a, b, v: (b - a) * 10, u: 'cm', id: `la-${a}-${b}`, enonce: `Combien mesure le crayon ?${dessin(latte(a, b))}<br>Réponds en cm.`, saisie: true, bonne: String(b - a) };
    }
    if (type === 'unite') {
      const [quoi, u, vals] = choisir(rnd, OBJETS), v = choisir(rnd, vals);
      return { type, quoi, u, id: `un-${quoi}`, enonce: `Quelle unité choisis-tu pour mesurer <b>${quoi}</b> ?`, choix: ['cm', 'm', 'km'], bonne: u, val: v };
    }
    if (type === 'bas' || type === 'haut') {
      const [u1, u2] = choisir(rnd, niveau === 0 ? [['m', 'cm'], ['dm', 'cm'], ['m', 'dm']] : [['m', 'cm'], ['dm', 'cm'], ['m', 'dm'], ['km', 'm']]);
      const k = M[u1] / M[u2], n = u1 === 'km' ? entre(rnd, 1, 9) : entre(rnd, 1, niveau ? 9 : 5), v = n * M[u1];
      const [de, vers] = type === 'bas' ? [u1, u2] : [u2, u1];
      return { type, v, de, vers, k, id: `${type}-${v}-${de}`, enonce: `Convertis :${grand(`${mes(v, de)} = … ${vers}`)}`, saisie: true, bonne: String(en(v, vers)), u: vers };
    }
    if (type === 'deux') {
      const [u1, u2] = choisir(rnd, [['m', 'cm'], ['m', 'dm'], ['dm', 'cm'], ...(niveau === 2 ? [['km', 'm']] : [])]);
      const r = M[u1] / M[u2], v = entre(rnd, 1, 4) * M[u1] + entre(rnd, 1, r - 1) * M[u2];
      return { type, v, u1, u2, id: `dx-${v}-${u1}`, enonce: `Écris en ${u2} :${grand(`${deux(v, u1, u2)} = … ${u2}`)}`, saisie: true, bonne: String(en(v, u2)), u: u2 };
    }
    if (type === 'km') {
      const n = entre(rnd, 2, 9), v = n * 1000000 / 1000 * 1000; // n km
      const sens = rnd() < 0.5;
      if (sens) return { type, v, id: `km-${n}`, enonce: `Convertis :${grand(`${n} km = … m`)}`, saisie: true, bonne: String(n * 1000), u: 'm' };
      return { type, v, id: `km2-${n}`, enonce: `Convertis :${grand(`${espacer(n * 1000)} m = … km`)}`, saisie: true, bonne: String(n), u: 'km' };
    }
    if (type === 'comparer') {
      const [u1, u2] = choisir(rnd, [['cm', 'm'], ['dm', 'm'], ['cm', 'dm'], ['m', 'km']]);
      const b = entre(rnd, 1, 3) * M[u2], a = rnd() < 0.2 ? b : b + choisir(rnd, [-1, 1]) * entre(rnd, 1, 5) * (M[u2] / 10);
      if (a <= 0 || a % M[u1]) return null;
      return { type, a, b, u1, u2, id: `co-${a}-${b}-${u1}`, enonce: `Quel signe faut-il mettre ?${grand(`${mes(a, u1)} … ${mes(b, u2)}`)}`, choix: ['<', '>', '='], bonne: a < b ? '<' : a > b ? '>' : '=' };
    }
    return pb(niveau, rnd);
  });
}

function pb(niveau, rnd) {
  const qui = prenom(rnd), elle = il(qui) === 'elle';
  const s = choisir(rnd, niveau ? ['ruban', 'saut', 'trajet'] : ['ruban', 'saut']);
  if (s === 'ruban') {
    const m = entre(rnd, 1, 3), c = 10 * entre(rnd, 2, 9);
    return probleme({ id: `pb-r-${m}-${c}`, histoire: `${qui} a un ruban de ${m} m. ${elle ? 'Elle' : 'Il'} en coupe un morceau de ${c} cm.`, question: 'Combien de centimètres de ruban reste-t-il ?', calcul: `${m * 100} − ${c}`, implicites: [m * 100, 100], bonne: String(m * 100 - c), cherche: 'la longueur qui reste, en cm.', etapes: [`${m} m = ${m * 100} cm`, `${m * 100} − ${c} = ${m * 100 - c}`], phrase: `Il reste ${m * 100 - c} cm de ruban.` });
  }
  if (s === 'saut') {
    const a = entre(rnd, 1, 2) * 100 + 10 * entre(rnd, 1, 9), b = a + 10 * entre(rnd, 1, 5);
    return probleme({ id: `pb-s-${a}-${b}`, histoire: `${qui} saute ${deux(a * 10, 'm', 'cm')}. Son amie saute ${deux(b * 10, 'm', 'cm')}.`, question: 'Combien de centimètres de plus saute son amie ?', calcul: `${b} − ${a}`, implicites: [a, b, 100], bonne: String(b - a), cherche: 'la différence, en cm.', etapes: [`${deux(a * 10, 'm', 'cm')} = ${a} cm ; ${deux(b * 10, 'm', 'cm')} = ${b} cm`, `${b} − ${a} = ${b - a}`], phrase: `Son amie saute ${b - a} cm de plus.` });
  }
  const a = entre(rnd, 1, 3), b = 100 * entre(rnd, 2, 8);
  return probleme({ id: `pb-t-${a}-${b}`, histoire: `Pour aller à l'école, ${qui} fait ${a} km à vélo, puis ${b} m à pied.`, question: 'Combien de mètres fait-' + il(qui) + ' en tout ?', calcul: `${a * 1000} + ${b}`, implicites: [a * 1000, 1000], bonne: String(a * 1000 + b), cherche: 'la distance totale, en m.', etapes: [`${a} km = ${espacer(a * 1000)} m`, `${espacer(a * 1000)} + ${b} = ${espacer(a * 1000 + b)}`], phrase: `${qui} fait ${espacer(a * 1000 + b)} m en tout.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'probleme') { const v = lireNombre(String(r ?? '').trim().replace(/\s*(cm|m)\.?$/i, '')); return v !== null && v === Number(q.bonne); }
  return egal(r, Number(q.bonne) * { mm: 1, cm: 10, dm: 100, m: 1000, km: 1000000 }[q.u], q.u);
}

const REL = { m: { cm: '1 m = 100 cm', dm: '1 m = 10 dm' }, dm: { cm: '1 dm = 10 cm' }, km: { m: '1 km = 1 000 m' } };
export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'latte') return q.a ? `<p>Le crayon ne part pas du 0 : il va de ${q.a} à ${q.b}. ${q.b} − ${q.a} = <b>${q.b - q.a} cm</b>.</p>` : `<p>Le crayon part du 0 et s'arrête au ${q.b} : il mesure <b>${q.b} cm</b>.</p>`;
  if (q.type === 'unite') return `<p>Pour ${q.quoi}, on parle en <b>${UNITE_PLUS[q.bonne]}</b> : environ ${q.val} ${q.bonne}.</p>`;
  if (q.type === 'bas' || q.type === 'haut') {
    const [g, p] = q.type === 'bas' ? [q.de, q.vers] : [q.vers, q.de], rel = REL[g][p], ng = en(q.v, g);
    return q.type === 'bas' ? `<p>${rel}, donc ${ng} ${g} = ${ng} × ${q.k === 1000 ? '1 000' : q.k} ${p} = <b>${mes(q.v, p)}</b>.</p>` : `<p>${rel}. Dans ${mes(q.v, p)}, il y a <b>${ng}</b> fois ${q.k === 1000 ? '1 000' : q.k} ${p} : ${mes(q.v, p)} = <b>${mes(q.v, g)}</b>.</p>`;
  }
  if (q.type === 'deux') { const a = Math.floor(q.v / { m: 1000, dm: 100, km: 1000000 }[q.u1]), rest = q.v - a * { m: 1000, dm: 100, km: 1000000 }[q.u1]; return `<p>${a} ${q.u1} = ${mes(a * { m: 1000, dm: 100, km: 1000000 }[q.u1], q.u2)}, puis j'ajoute ${mes(rest, q.u2)} : <b>${mes(q.v, q.u2)}</b>.</p>`; }
  if (q.type === 'km') return `<p>1 km = 1 000 m. Réponse : <b>${q.u === 'm' ? mes(q.v, 'm') : mes(q.v, 'km')}</b>.</p>`;
  return `<p>J'écris les deux longueurs dans la même unité : ${mes(q.a, 'cm')} et ${mes(q.b, 'cm')}. Donc ${mes(q.a, q.u1)} <b>${{ '<': '&lt;', '>': '&gt;', '=': '=' }[q.bonne]}</b> ${mes(q.b, q.u2)}.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
