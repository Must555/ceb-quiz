// P5 · Nombres et calculs · « Les décimaux jusqu'au millième ; la droite graduée »
// (référentiel FWB, 5e primaire, bloc 3.1, p. 88-89 : nombres à partie entière limitée aux milliers et à partie décimale
// limitée aux millièmes ; abaque ; rôle du zéro ; placer un nombre jusqu'au millième sur une droite graduée).
// Les nombres sont gardés en millièmes entiers (3,045 → 3045) : aucune erreur d'arrondi.
import { entre, choisir, melanger, sansDoublon, lireNombre, fmt, grand, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';

export const SANS_PROBLEME = true; // lire et écrire les nombres : les problèmes viennent avec les opérations
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Dixièmes et centièmes', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Millièmes, la droite graduée', emoji: '1f680' },
  { nom: 'Défi', detail: 'Zéros, grands nombres, droite au millième', emoji: '1f3c6' },
];
// Écriture d'un nombre gardé en millièmes, sans zéros inutiles à la fin : 3450 → « 3,45 ».
export const dec = (v) => fmt(v, 3).replace(/,?0+$/, '');
const RANG = ['millièmes', 'centièmes', 'dixièmes', 'unités', 'dizaines', 'centaines', 'unités de mille'];
const chiffreDe = (v, r) => Math.floor(v / 10 ** r) % 10; // r = 0 : millièmes ; 3 : unités
// Un nombre décimal : niveau 0 → 2 décimales et partie entière < 100 ; ensuite 3 décimales, partie entière jusqu'à 9 999.
function tirer(niveau, rnd) {
  const e = niveau === 0 ? entre(rnd, 0, 99) : niveau === 1 ? entre(rnd, 0, 999) : entre(rnd, 0, 9999);
  let d = niveau === 0 ? entre(rnd, 1, 99) * 10 : entre(rnd, 1, 999);
  if (niveau === 2 && rnd() < 0.6) d = choisir(rnd, [entre(rnd, 1, 9), entre(rnd, 1, 9) * 10 + 0, entre(rnd, 1, 9) * 100 + entre(rnd, 1, 9)]); // zéros dedans
  return e * 1000 + d;
}
// Droite graduée : de a à a + 10 × u (en millièmes), flèche sur le trait t.
// marques : [{ t, l }] flèches lettrées (« Où placer… ? ») ; ecrire : écriture des nombres des extrémités.
export function droite(a, u, t, marques = [], ecrire = dec) {
  const W = 300, x = (i) => 20 + (i * (W - 40)) / 10;
  let s = `<line x1="10" y1="40" x2="${W - 10}" y2="40" class="dr-l"/>`;
  for (let i = 0; i <= 10; i++) s += `<line x1="${x(i)}" y1="${i % 10 === 0 ? 26 : i === 5 ? 30 : 33}" x2="${x(i)}" y2="47" class="dr-t${i % 5 === 0 ? ' fort' : ''}"/>`;
  s += `<text x="${x(0)}" y="68" class="dr-n" text-anchor="middle">${ecrire(a)}</text><text x="${x(10)}" y="68" class="dr-n" text-anchor="middle">${ecrire(a + 10 * u)}</text>`;
  if (t !== null) s += `<path d="M${x(t)} 30 l-7 -14 h14 z" class="dr-f"/>`;
  for (const m of marques) s += `<path d="M${x(m.t)} 30 l-6 -11 h12 z" class="dr-m"/><text x="${x(m.t)}" y="15" class="dr-lettre" text-anchor="middle">${m.l}</text>`;
  const marge = Math.max(0, Math.ceil(Math.max(ecrire(a).length, ecrire(a + 10 * u).length) * 4.6 - 20)); // grands nombres : de la place aux deux bouts
  return `<svg class="droite-q" viewBox="${-marge} 0 ${W + 2 * marge} 76" width="${W + 2 * marge}" role="img" aria-label="Une droite graduée de ${ecrire(a)} à ${ecrire(a + 10 * u)}">${s}</svg>`;
}
// « Où placer ce nombre ? » : la bonne flèche (trait t) et deux autres, lettrées A, B, C de gauche à droite.
export function placerSurDroite(rnd, t) {
  // La bonne flèche est en A, B ou C au hasard ; les autres : de préférence l'erreur « compter depuis la droite » (10 − t) ou un trait de trop / de moins.
  const plaus = [10 - t, t - 1, t + 1, ...melanger([1, 2, 3, 4, 5, 6, 7, 8, 9], rnd)].filter((x, i, tab) => x >= 1 && x <= 9 && x !== t && tab.indexOf(x) === i);
  const positions = melanger([0, 1, 2], rnd);
  for (const p of positions) {
    const avant = plaus.filter((x) => x < t).slice(0, p), apres = plaus.filter((x) => x > t).slice(0, 2 - p);
    if (avant.length === p && apres.length === 2 - p) {
      const marques = [...avant, t, ...apres].sort((x, y) => x - y).map((x, i) => ({ t: x, l: 'ABC'[i] }));
      return { marques, bonne: 'ABC'[p] };
    }
  }
  throw new Error('placerSurDroite');
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['ecrire', 'rang', 'droite', 'placer', 'zero'], ['ecrire', 'rang', 'droite', 'placer', 'valeur', 'zero', 'parties'], ['ecrire', 'droite', 'placer', 'valeur', 'zero', 'droite', 'rang']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), v = tirer(niveau, rnd), e = Math.floor(v / 1000), d = v % 1000;
    if (type === 'ecrire') {
      // « 7 unités et 308 millièmes » ou « 4 unités, 0 dixième, 5 centièmes »
      const nd = d % 10 ? 3 : d % 100 ? 2 : 1, frac = d / 10 ** (3 - nd), nom = ['', 'dixième', 'centième', 'millième'][nd];
      const enMots = rnd() < 0.5
        ? `${espacer(e)} unité${e > 1 ? 's' : ''} et ${frac} ${nom}${frac > 1 ? 's' : ''}`
        : `${espacer(e)} unité${e > 1 ? 's' : ''}, ${['dixième', 'centième', 'millième'].slice(0, nd).map((m, i) => { const c = chiffreDe(v, 2 - i); return `${c} ${m}${c > 1 ? 's' : ''}`; }).join(', ')}`;
      return { type, v, id: `e-${v}`, enonce: `Écris ce nombre en chiffres :${grand(enMots)}`, saisie: true, bonne: dec(v) };
    }
    if (type === 'rang') {
      const r = entre(rnd, niveau === 0 ? 1 : 0, Math.min(6, 3 + String(e).length - 1));
      return { type, v, r, id: `r-${v}-${r}`, enonce: `Dans ${grand(`${dec(v)},`)}quel est le chiffre des <b>${RANG[r]}</b> ?`, saisie: true, bonne: String(chiffreDe(v, r)) };
    }
    if (type === 'valeur') {
      const s = String(d).padStart(3, '0'), i = entre(rnd, 0, 2), c = s[i];
      if (c === '0' || String(v).split('').filter((x) => x === c).length > 1) return null; // le chiffre n'apparait qu'une fois dans tout le nombre
      const noms = c === '1' ? ['dixième', 'centième', 'millième'] : ['dixièmes', 'centièmes', 'millièmes'];
      return { type, v, i, id: `v-${v}-${i}`, enonce: `Dans ${grand(`${fmt(v, 3)},`)}que vaut le chiffre <b>${c}</b> ?`, choix: noms.map((m) => `${c} ${m}`), bonne: `${c} ${noms[i]}` };
    }
    if (type === 'zero') {
      // Lequel est égal ? 12,6 = 12,600 ; mais 12,06 et 12,006 sont différents.
      const a = entre(rnd, 1, 99), b = entre(rnd, 1, 9), x = a * 1000 + b * 100;
      const choix = melanger(niveau === 0 ? [`${a},${b}0`, `${a},0${b}`] : [`${a},${b}00`, `${a},0${b}`, `${a},00${b}`], rnd); // Découverte : dixièmes et centièmes
      return { type, x, id: `z-${x}-${niveau ? 3 : 2}`, enonce: `Quel nombre est égal à ${grand(`${a},${b} ?`)}`, choix, bonne: niveau === 0 ? `${a},${b}0` : `${a},${b}00` };
    }
    if (type === 'parties') {
      const ent = rnd() < 0.5;
      return { type, v, ent, id: `p-${v}-${ent}`, enonce: `Quelle est la partie <b>${ent ? 'entière' : 'décimale'}</b> de ${grand(`${dec(v)} ?`)}${ent ? '' : '(Écris-la avec ses chiffres après la virgule, par exemple 0,45.)'}`, saisie: true, bonne: ent ? String(e) : dec(d) };
    }
    // Droite graduée : un petit trait vaut 0,1 (Découverte), 0,01 (Entrainement) ou 0,001 (Défi).
    const u = niveau === 0 ? 100 : niveau === 1 ? choisir(rnd, [100, 10]) : choisir(rnd, [10, 1]), a = u * 10 * entre(rnd, 0, niveau === 0 ? 9 : 49) + (u === 1 ? 1000 * entre(rnd, 0, 9) : 0), t = entre(rnd, 1, 9);
    if (type === 'placer') {
      const { marques, bonne } = placerSurDroite(rnd, t);
      return { type, a, u, t, id: `d-${a}-${u}-${t}`, enonce: `Quelle flèche montre ${grand(`${dec(a + t * u)} ?`)}<span class="dessin">${droite(a, u, null, marques)}</span>`, choix: ['A', 'B', 'C'], bonne };
    }
    return { type: 'droite', a, u, t, id: `d-${a}-${u}-${t}`, enonce: `Quel nombre la flèche montre-t-elle ?${`<span class="dessin">${droite(a, u, t)}</span>`}`, saisie: true, bonne: dec(a + t * u) };
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'rang' || (q.type === 'parties' && q.ent)) return lireNombre(r) === Number(q.bonne);
  return lireNombre(r, 3) === lireNombre(q.bonne, 3);
}

export function explication(q) {
  if (q.type === 'ecrire') return `<p>Je place chaque chiffre à son rang, après la virgule : dixièmes, centièmes, millièmes. S'il manque un rang, j'écris un zéro. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'rang') return `<p>Avant la virgule : unités, dizaines, centaines, unités de mille. Après : dixièmes, centièmes, millièmes. Le chiffre des ${RANG[q.r]} est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'valeur') return `<p>Après la virgule, le 1<sup>er</sup> chiffre donne les dixièmes, le 2<sup>e</sup> les centièmes, le 3<sup>e</sup> les millièmes. Ce chiffre vaut <b>${q.bonne}</b>.</p>`;
  if (q.type === 'zero') return `<p>Les zéros ajoutés <b>à la fin</b> ne changent rien : ${q.bonne.replace(/0+$/, '')} = ${q.bonne}. Mais un zéro <b>juste après la virgule</b> change la valeur des chiffres qui suivent : ${((a) => `${a.join(' et ')} ${a.length > 1 ? 'sont plus petits' : 'est plus petit'}`)(q.choix.filter((c) => c !== q.bonne))}.</p>`;
  if (q.type === 'parties') return `<p>La partie entière est avant la virgule ; la partie décimale est après. ${dec(q.v)} = ${Math.floor(q.v / 1000)} + ${dec(q.v % 1000)}. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'placer') return `<p>Entre ${dec(q.a)} et ${dec(q.a + 10 * q.u)}, il y a 10 petits intervalles : chaque petit trait ajoute ${dec(q.u)}. ${dec(q.a + q.t * q.u)} = ${dec(q.a)} + ${q.t} × ${dec(q.u)} : je compte ${q.t} trait${q.t > 1 ? 's' : ''} à partir de ${dec(q.a)}. C'est la flèche <b>${q.bonne}</b>.</p>`;
  return `<p>Entre ${dec(q.a)} et ${dec(q.a + 10 * q.u)}, il y a 10 petits intervalles : chaque petit trait ajoute ${dec(q.u)}. La flèche est sur le ${q.t}<sup>${q.t === 1 ? 'er' : 'e'}</sup> trait après ${dec(q.a)} : ${dec(q.a)} + ${q.t} × ${dec(q.u)} = <b>${q.bonne}</b>.</p>`;
}
export const bravo = () => '';
