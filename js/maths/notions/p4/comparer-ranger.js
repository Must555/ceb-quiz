// P4 · Nombres et calculs · « Comparer, ranger, encadrer ; compter par 125, 250, 500, 1 000 »
// (référentiel FWB, 4e primaire, bloc 3.1, p. 73-74 : nombres jusqu'à 100 000 ; chaines par 100, 125, 200, 250, 500
// jusqu'à 2 000 et par 1 000 jusqu'à 20 000).
import { espacer, chiffre, SIGLES, RANGS } from '../../lettres.js';
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, tableau, choisirType } from '../../outils.js';
import { prenom, deuxPrenoms, probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Comparer et compter de 100 en 100', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Ranger, encadrer, compter par 125, 250, 500…', emoji: '1f680' },
  { nom: 'Défi', detail: 'Nombres presque pareils', emoji: '1f3c6' },
];

const signe = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
const esc = (t) => String(t).replace(/</g, '&lt;').replace(/>/g, '&gt;');
const nbChiffres = (n) => String(n).length;

// Deux nombres à comparer, plus ou moins proches selon le niveau.
function paire(niveau, rnd) {
  const a = entre(rnd, 10000, 99999);
  if (niveau === 0) {
    const p = rnd() < 0.4 ? [a, entre(rnd, 1000, 9999)] : [a, entre(rnd, 10000, 99999)]; // parfois pas le même nombre de chiffres
    return rnd() < 0.5 ? p : [p[1], p[0]];
  }
  // Même nombre de chiffres, même début : ils diffèrent à partir d'un rang plus petit.
  const r = niveau === 1 ? entre(rnd, 1, 3) : entre(rnd, 0, 2);
  const haut = Math.floor(a / 10 ** (r + 1)) * 10 ** (r + 1);
  let b;
  do { b = haut + entre(rnd, 0, 10 ** (r + 1) - 1); } while (b === a || b < 10000);
  return [a, b];
}

const SUITES = [[100, 2000], [125, 2000], [200, 2000], [250, 2000], [500, 2000], [1000, 20000]];

function encadrer(n, r) {
  const u = 10 ** r;
  return [Math.floor(n / u) * u, Math.floor(n / u) * u + u];
}
const NOMS_U = { 1: 'à la dizaine près', 2: 'à la centaine près', 3: 'au millier près', 4: 'à la dizaine de mille près' };
const UNITE = { 1: 'La dizaine', 2: 'La centaine', 3: 'Le millier', 4: 'La dizaine de mille' };

// Communes imaginaires (pas de vraies villes : les nombres d'habitants seraient faux).
const VILLES = ['Les Saules', 'Les Chênes', 'Les Tilleuls', 'Les Érables', 'Les Bouleaux', 'Les Peupliers', 'Les Noisetiers', 'Les Frênes'];
function probleme3(niveau, rnd) {
  if (rnd() < 0.6) {
    // Quelle ville a le plus (le moins) d'habitants ? Nombres proches.
    const villes = melanger([...VILLES], rnd).slice(0, 4);
    const base = entre(rnd, 10, 89) * 1000;
    const vals = new Set();
    while (vals.size < 4) vals.add(base + (niveau === 2 ? entre(rnd, 0, 999) : entre(rnd, 0, 9) * 100 + entre(rnd, 0, 99)));
    const v = [...vals];
    const plus = rnd() < 0.5;
    const k = v.indexOf(plus ? Math.max(...v) : Math.min(...v));
    return probleme({ id: `pb-v-${v.join('-')}-${plus}`, histoire: `Voici le nombre d'habitants de quatre communes. ${villes.map((x, i) => `${x} : ${espacer(v[i])}`).join(' ; ')}.`, question: `Quelle commune a le ${plus ? 'plus' : 'moins'} d'habitants ?`, choix: [...villes], bonne: villes[k], villes, valeurs: v, plus,
      cherche: `le ${plus ? 'plus grand' : 'plus petit'} des quatre nombres.`, etapes: ['Même nombre de chiffres : je compare rang par rang, de gauche à droite.', `Du plus petit au plus grand : ${[...v].sort((x, y) => x - y).map((x) => espacer(x)).join(' &lt; ')}.`], phrase: `${villes[k]} (${espacer(v[k])} habitants).` });
  }
  // Points d'un jeu qui augmentent toujours du même nombre.
  const pas = choisir(rnd, [125, 250, 500]);
  const depart = pas * entre(rnd, 1, Math.floor(2000 / pas) - 3);
  const t = [0, 1, 2].map((i) => depart + i * pas);
  const qui = prenom(rnd);
  return probleme({ id: `pb-s-${depart}-${pas}`, histoire: `À chaque niveau réussi d'un jeu, ${qui} gagne toujours le même nombre de points. Son score est d'abord de ${espacer(t[0])}, puis de ${espacer(t[1])}, puis de ${espacer(t[2])}.`, question: 'Quel sera son score au niveau suivant ?', calcul: `${t[2]} + (${t[1]} − ${t[0]})`, bonne: espacer(t[2] + pas),
    cherche: 'le nombre de points gagnés à chaque niveau, puis le score suivant.', etapes: [`${espacer(t[1])} − ${espacer(t[0])} = ${pas} : on gagne ${pas} points à chaque niveau.`, `${espacer(t[2])} + ${pas} = ${espacer(t[2] + pas)}`], phrase: `${espacer(t[2] + pas)} points.` });
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['comparer', 'comparer', 'extreme', 'suite'], ['comparer', 'ordre', 'encadrer', 'suite', 'probleme'], ['comparer', 'somme', 'ordre', 'encadrer', 'suite', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'probleme') return probleme3(niveau, rnd);
    if (type === 'comparer') {
      const [a, b] = paire(niveau, rnd);
      return { type, id: `cmp-${a}-${b}`, a, b, enonce: `Quel signe faut-il mettre ?${grand(`${espacer(a)} … ${espacer(b)}`)}`, choix: ['<', '>', '='], bonne: signe(a, b) };
    }
    if (type === 'somme') {
      // 45 302 … 40 000 + 5 302 : la somme vaut le nombre, ou un peu plus, ou un peu moins.
      const a = entre(rnd, 10000, 99999);
      const x = Math.floor(a / 10000) * 10000;
      const ecart = choisir(rnd, [0, 0, 10, -10, 100, -100, 1000, -1000]);
      const y = a - x + ecart;
      if (y <= 0 || a + ecart > 100000) return { type: 'somme', id: `somme-x-${a}` , a, b: a, x, y: a - x, enonce: `Quel signe faut-il mettre ?${grand(`${espacer(a)} … ${espacer(x)} + ${espacer(a - x)}`)}`, choix: ['<', '>', '='], bonne: '=' };
      return { type, id: `somme-${a}-${ecart}`, a, b: x + y, x, y, enonce: `Quel signe faut-il mettre ?${grand(`${espacer(a)} … ${espacer(x)} + ${espacer(y)}`)}`, choix: ['<', '>', '='], bonne: signe(a, x + y) };
    }
    if (type === 'extreme' || type === 'ordre') {
      const [a, b] = paire(niveau, rnd);
      const autres = new Set([a, b]);
      while (autres.size < 4) {
        const x = niveau === 0 ? entre(rnd, 1000, 99999) : Math.floor(a / 1000) * 1000 + entre(rnd, 0, 999) + (rnd() < 0.5 ? 0 : 1000);
        if (x <= 100000) autres.add(x);
      }
      const t = [...autres];
      if (type === 'extreme') {
        const plusGrand = rnd() < 0.5;
        const bonne = espacer(plusGrand ? Math.max(...t) : Math.min(...t));
        return { type, id: `ext-${t.join('-')}-${plusGrand}`, t, plusGrand, enonce: `Quel est le <b>plus ${plusGrand ? 'grand' : 'petit'}</b> nombre ?`, choix: melanger(t.map((x) => espacer(x)), rnd), bonne };
      }
      const croissant = rnd() < 0.5;
      const bon = [...t].sort((x, y) => (croissant ? x - y : y - x));
      const ecrire = (l) => l.map((x) => espacer(x)).join(croissant ? ' < ' : ' > ');
      const fausses = new Set();
      // Pièges : deux nombres voisins échangés, ordre inverse.
      for (let i = 0; i < 3; i++) { const f = [...bon]; [f[i], f[i + 1]] = [f[i + 1], f[i]]; fausses.add(ecrire(f)); }
      const choix = melanger([ecrire(bon), ...[...fausses].slice(0, 3)], rnd);
      return { type, id: `ord-${t.join('-')}-${croissant}`, t, croissant, enonce: `Quels nombres sont bien rangés <b>${croissant ? 'du plus petit au plus grand' : 'du plus grand au plus petit'}</b> ?`, choix, bonne: ecrire(bon) };
    }
    if (type === 'encadrer') {
      const r = niveau === 1 ? choisir(rnd, [2, 3]) : choisir(rnd, [1, 2, 3, 4]);
      let n;
      do { n = entre(rnd, 10000, 98999); } while (n % 10 ** r === 0);
      const [bas, haut] = encadrer(n, r);
      const avant = rnd() < 0.5;
      const enonce = `Encadre ${espacer(n)} <b>${NOMS_U[r]}</b> :${grand(avant ? `… &lt; ${espacer(n)} &lt; ${espacer(haut)}` : `${espacer(bas)} &lt; ${espacer(n)} &lt; …`)}`;
      return { type, id: `enc-${n}-${r}-${avant}`, n, r, enonce, saisie: true, bonne: espacer(avant ? bas : haut) };
    }
    // Suite : nombres qui augmentent (ou diminuent au Défi) d'un même pas.
    const pas = niveau === 0 ? choisir(rnd, [100, 1000]) : choisir(rnd, SUITES.slice(1))[0];
    const limite = pas === 1000 ? 20000 : 2000;
    const depart = pas * entre(rnd, 0, Math.floor(limite / pas) - 3); // le 4e nombre ne dépasse pas la limite
    const termes = [0, 1, 2, 3].map((i) => depart + i * pas);
    const descend = niveau === 2 && rnd() < 0.5;
    const liste = descend ? [...termes].reverse() : termes;
    const trou = niveau === 2 ? entre(rnd, 1, 3) : 3;
    return { type: 'suite', id: `suite-${liste.join('-')}-${trou}`, liste, pas, trou, enonce: `Quel nombre manque ?${grand(liste.map((x, i) => (i === trou ? '…' : espacer(x))).join(' ; '))}`, saisie: true, bonne: espacer(liste[trou]) };
  });
}

export function estJuste(q, reponse) {
  if (q.choix) return reponse === q.bonne;
  return lireNombre(reponse) === lireNombre(q.bonne);
}

function rangDifferent(a, b) {
  for (let r = 4; r >= 0; r--) if (chiffre(a, r) !== chiffre(b, r)) return r;
  return -1;
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'comparer') {
    const { a, b } = q;
    if (nbChiffres(a) !== nbChiffres(b)) return `<p>${espacer(a)} a ${nbChiffres(a)} chiffres et ${espacer(b)} en a ${nbChiffres(b)} : le nombre qui a le plus de chiffres est le plus grand.</p><p>${espacer(a)} <b>${esc(q.bonne)}</b> ${espacer(b)}</p>`;
    const r = rangDifferent(a, b);
    const rs = [4, 3, 2, 1, 0], cols = rs.map((x) => SIGLES[x]);
    return `<p>Même nombre de chiffres : je compare rang par rang, en partant de la gauche.</p>${tableau(cols, rs.map((x) => chiffre(a, x)))}<br>${tableau(cols, rs.map((x) => chiffre(b, x)))}<p>Le premier rang différent est celui des ${RANGS[r]} : ${chiffre(a, r)} ${esc(signe(chiffre(a, r), chiffre(b, r)))} ${chiffre(b, r)}, donc ${espacer(a)} <b>${esc(q.bonne)}</b> ${espacer(b)}.</p>`;
  }
  if (q.type === 'somme') return `<p>Je calcule d'abord la somme : ${espacer(q.x)} + ${espacer(q.y)} = ${espacer(q.b)}.</p><p>${espacer(q.a)} <b>${esc(q.bonne)}</b> ${espacer(q.b)}</p>`;
  if (q.type === 'extreme') return `<p>Je compare d'abord le nombre de chiffres, puis les rangs de gauche à droite.</p><p>Du plus petit au plus grand : ${[...q.t].sort((x, y) => x - y).map((x) => espacer(x)).join(' &lt; ')}.</p>`;
  if (q.type === 'ordre') return `<p>Je cherche d'abord le ${q.croissant ? 'plus petit' : 'plus grand'}, puis le suivant… en comparant les rangs de gauche à droite.</p><p><b>${q.bonne.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</b></p>`;
  if (q.type === 'encadrer') {
    const [bas, haut] = encadrer(q.n, q.r);
    return `<p>${UNITE[q.r]} juste avant ${espacer(q.n)} est ${espacer(bas)} ; juste après, c'est ${espacer(haut)}.</p><p>${espacer(bas)} < ${espacer(q.n)} < ${espacer(haut)}</p>`;
  }
  const sens = q.liste[1] > q.liste[0] ? 'ajoute' : 'enlève';
  return `<p>D'un nombre au suivant, on ${sens} <b>${espacer(q.pas)}</b> à chaque fois.</p><p>${q.liste.map((x) => espacer(x)).join(' ; ')}</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'comparer' || q.type === 'somme' ? q.type === 'somme' ? `${espacer(q.x)} + ${espacer(q.y)} = ${espacer(q.b)}.` : `${espacer(q.a)} ${esc(q.bonne)} ${espacer(q.b)}.` : q.type === 'suite' ? `On compte de ${espacer(q.pas)} en ${espacer(q.pas)}.` : '');
