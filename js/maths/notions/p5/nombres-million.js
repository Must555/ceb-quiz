// P5 · Nombres et calculs · « Les nombres jusqu'au million »
// (référentiel FWB, 5e primaire, bloc 3.1, p. 88-89 : dire, lire, écrire les nombres jusqu'au million ; rangs et classes ;
// rôle du zéro ; décomposer et recomposer des nombres de trois à six chiffres).
import { enLettres, espacer, chiffre, RANGS } from '../../lettres.js';
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { probleme, explicationProbleme } from '../../contextes.js';
import { droite, placerSurDroite } from './decimaux-millieme.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Lire, écrire, la valeur d\'un chiffre, la droite graduée', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Décomposer, juste avant, juste après', emoji: '1f680' },
  { nom: 'Défi', detail: 'Des zéros partout, des problèmes', emoji: '1f3c6' },
];
const VALEUR = ['unités', 'dizaines', 'centaines', 'unités de mille', 'dizaines de mille', 'centaines de mille'];
// Nombre de 6 chiffres (ou 4-5 en Découverte) ; avec des zéros au Défi.
function tirer(niveau, rnd) {
  const n = niveau === 0 ? entre(rnd, 4, 6) : 6, c = [entre(rnd, 1, 9), ...Array.from({ length: n - 1 }, () => entre(rnd, 0, 9))];
  const z = niveau === 2 ? entre(rnd, 2, 3) : niveau === 1 ? entre(rnd, 0, 1) : 0;
  for (let i = 0; i < z; i++) c[entre(rnd, 1, n - 1)] = 0;
  return Number(c.join(''));
}
// Nombres faux mais vraisemblables : un zéro oublié, une classe décalée, deux chiffres échangés.
function voisins(n, rnd) {
  const s = String(n), out = new Set();
  if (s.includes('0')) out.add(Number(s.replace('0', '')));
  out.add(Number(s.slice(0, -3) + s.slice(-2)));
  for (let i = 0; i < s.length - 1; i++) if (s[i] !== s[i + 1]) out.add(Number(s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2)));
  out.add(n + 1000); out.add(n + 100000 <= 999999 ? n + 100000 : n - 100000);
  return melanger([...out].filter((x) => x > 0 && x <= 999999 && x !== n && String(x)[0] !== '0'), rnd);
}
const LIEUX = [
  // [début, milieu, fin, question, unité, a de… à…, b de… à… (en milliers)] : des nombres vraisemblables.
  ['Pendant l\'été, le parc d\'attractions a reçu', 'visiteurs en juillet et', 'en août', 'Combien de visiteurs en tout ?', 'visiteurs en tout', 120, 300, 100, 300],
  ['Une ville comptait', 'habitants en 2020 ; depuis,', 'nouveaux habitants sont arrivés, et personne n\'est parti', 'Combien d\'habitants compte-t-elle maintenant ?', 'habitants', 120, 480, 1, 25],
  ['Le grand musée a reçu', 'visiteurs l\'an dernier, et', 'visiteurs cette année', 'Combien de visiteurs en deux ans ?', 'visiteurs en deux ans', 200, 480, 200, 480],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['ecrire', 'lire', 'valeur', 'apres', 'droite'], ['ecrire', 'lire', 'decomposer', 'apres', 'droite', 'probleme'], ['ecrire', 'zero', 'decomposer', 'apres', 'droite', 'probleme', 'lire']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), n = tirer(niveau, rnd);
    if (type === 'ecrire') return { type, n, id: `e-${n}`, enonce: `Écris ce nombre en chiffres :${grand(enLettres(n))}`, saisie: true, bonne: espacer(n) };
    if (type === 'lire') {
      const v = voisins(n, rnd).slice(0, 2);
      if (v.length < 2) return null;
      return { type, n, id: `l-${n}`, enonce: `Comment lit-on ${grand(`${espacer(n)} ?`)}`, choix: melanger([n, ...v], rnd).map(enLettres), bonne: enLettres(n) };
    }
    if (type === 'valeur') {
      const s = String(n), i = entre(rnd, 0, s.length - 2), c = Number(s[i]), r = s.length - 1 - i;
      if (c === 0 || s.split('').filter((x) => x === s[i]).length > 1) return null; // chiffre non nul et présent une seule fois
      return { type, n, c, r, id: `v-${n}-${r}`, enonce: `Quelle est la valeur du chiffre <b>${c}</b> dans ${grand(`${espacer(n)} ?`)}(Écris le nombre qu'il représente.)`, saisie: true, bonne: espacer(c * 10 ** r) };
    }
    if (type === 'zero') {
      const s = String(n), r = entre(rnd, 0, 5);
      if (s.length < 6) return null;
      return { type, n, r, id: `z-${n}-${r}`, enonce: `Dans ${grand(`${espacer(n)},`)}quel est le chiffre des <b>${RANGS[r]}</b> ?`, saisie: true, bonne: String(chiffre(n, r)) };
    }
    if (type === 'decomposer') {
      const parts = String(n).split('').map((c, i, a) => Number(c) * 10 ** (a.length - 1 - i)).filter((x) => x);
      if (rnd() < 0.5) return { type, n, parts, sens: 'recomposer', id: `d-r-${n}`, enonce: `Quel nombre est égal à ${grand(`${melanger([...parts], rnd).map((x) => espacer(x)).join(' + ')} ?`)}`, saisie: true, bonne: espacer(n) };
      const faux = voisins(n, rnd).slice(0, 2).map((x) => String(x).split('').map((c, i, a) => Number(c) * 10 ** (a.length - 1 - i)).filter((y) => y).map((x) => espacer(x)).join(' + '));
      const bon = parts.map((x) => espacer(x)).join(' + ');
      if (new Set([bon, ...faux]).size < 3) return null;
      return { type, n, parts, sens: 'decomposer', id: `d-d-${n}`, enonce: `Quelle est la bonne décomposition de ${grand(`${espacer(n)} ?`)}`, choix: melanger([bon, ...faux], rnd), bonne: bon };
    }
    if (type === 'apres') {
      const pas = niveau === 0 ? 1 : choisir(rnd, [1, 1000, 10000, 100000]), plus = rnd() < 0.5;
      // Des nombres « ronds » pour qu'il y ait des échanges : 399 999, 450 000…
      const m = niveau === 0 ? n : choisir(rnd, [n, Math.floor(n / 1000) * 1000 + 999 * (plus ? 1 : 0) || 1000, Math.floor(n / 10000) * 10000]);
      const r = plus ? m + pas : m - pas;
      if (r <= 0 || r > 1000000 || m < 1000) return null;
      const quoi = pas === 1 ? (plus ? 'vient juste après' : 'vient juste avant') : `vaut ${espacer(pas)} de ${plus ? 'plus' : 'moins'} que`;
      return { type, m, pas, plus, id: `a-${m}-${pas}-${plus}`, enonce: `Quel nombre ${quoi} ${grand(`${espacer(m)} ?`)}`, saisie: true, bonne: espacer(r) };
    }
    if (type === 'droite') { // lire ou placer un grand nombre sur une droite graduée (un petit trait vaut u)
      const u = niveau === 0 ? 10000 : niveau === 1 ? 1000 : choisir(rnd, [1000, 100]), a = 10 * u * entre(rnd, u === 100 ? 100 : niveau === 0 ? 0 : 1, 100000 / u - 1), t = entre(rnd, 1, 9), v = a + t * u;
      if (a + 10 * u > 1000000) return null;
      const dessin = (tt, m) => `<span class="dessin">${droite(a, u, tt, m, (x) => espacer(x))}</span>`;
      if (rnd() < 0.5) return { type, a, u, t, sens: 'lire', id: `dr-${a}-${u}-${t}`, enonce: `Quel nombre la flèche montre-t-elle ?${dessin(t)}`, saisie: true, bonne: espacer(v) };
      const { marques, bonne } = placerSurDroite(rnd, t);
      return { type, a, u, t, sens: 'placer', id: `dr-${a}-${u}-${t}`, enonce: `Quelle flèche montre ${grand(`${espacer(v)} ?`)}${dessin(null, marques)}`, choix: ['A', 'B', 'C'], bonne };
    }
    // Problème : additionner de grands nombres.
    const [debut, milieu, fin, question, unite, a1, a2, b1, b2] = choisir(rnd, LIEUX), a = entre(rnd, a1, a2) * 1000 + entre(rnd, 0, 999), b = entre(rnd, b1, b2) * 1000 + entre(rnd, 0, 999);
    return probleme({ id: `pb-${a}-${b}`, histoire: `${debut} ${espacer(a)} ${milieu} ${espacer(b)} ${fin}.`, question, calcul: `${a} + ${b}`, bonne: espacer(a + b), cherche: 'le total : j\'additionne les deux nombres, classe par classe.', etapes: [`${espacer(a)} + ${espacer(b)} = ${espacer(a + b)}`], phrase: `${espacer(a + b)} ${unite}.` });
  });
}

export function estJuste(q, r) { return q.choix ? r === q.bonne : lireNombre(r) === lireNombre(q.bonne); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'droite') { const v = q.a + q.t * q.u; return `<p>Entre ${espacer(q.a)} et ${espacer(q.a + 10 * q.u)}, il y a 10 petits intervalles : chaque petit trait ajoute ${espacer(q.u)}. ${espacer(q.a)} + ${q.t} × ${espacer(q.u)} = ${espacer(v)}${q.sens === 'placer' ? ` : je compte ${q.t} trait${q.t > 1 ? 's' : ''} à partir de ${espacer(q.a)}. C'est la flèche <b>${q.bonne}</b>.` : `. La flèche montre <b>${q.bonne}</b>.`}</p>`; }
  const n = q.n ?? q.m, m = Math.floor(n / 1000), u = n % 1000;
  if (q.type === 'ecrire' || q.type === 'lire') return `<p>${m ? `La classe des mille : <b>${m}</b> (avant « mille »). La classe des unités : <b>${String(u).padStart(3, '0')}</b> (toujours trois chiffres).` : ''} ${espacer(n)} se lit « ${enLettres(n)} ».</p>`;
  if (q.type === 'valeur') return `<p>Le chiffre ${q.c} est au rang des <b>${VALEUR[q.r]}</b> : il vaut ${q.c} × ${espacer(10 ** q.r)} = <b>${q.bonne}</b>.</p>`;
  if (q.type === 'zero') return `<p>Je place ${espacer(n)} dans le tableau : rang des ${RANGS[q.r]} → <b>${q.bonne}</b>.${q.bonne === '0' ? ' Le zéro garde la place de ce rang vide.' : ''}</p>`;
  if (q.type === 'decomposer') return `<p>${espacer(n)} = ${q.parts.map((x) => espacer(x)).join(' + ')}. Chaque chiffre vaut selon sa place. Les zéros ne s'écrivent pas dans la décomposition, mais dans le nombre, ils gardent la place des rangs vides.</p>`;
  return `<p>${q.pas === 1 ? (q.plus ? 'Juste après : j\'ajoute 1' : 'Juste avant : j\'enlève 1') : `J'${q.plus ? 'ajoute' : 'enlève'} 1 au rang des ${RANGS[String(q.pas).length - 1]}`} (attention aux échanges) : ${espacer(q.m)} ${q.plus ? '+' : '−'} ${espacer(q.pas)} = <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
