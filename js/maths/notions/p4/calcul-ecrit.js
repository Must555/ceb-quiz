// P4 · Nombres et calculs · « Calcul écrit : additions, soustractions, multiplication par un nombre d'un chiffre »
// (référentiel FWB, 4e primaire, bloc 3.2, p. 75-76 : additions de maximum trois termes et soustractions, limitées
// au dixième ; résultats jusqu'à 10 000 pour + et − ; multiplications à multiplicateur d'un chiffre, résultats
// jusqu'à 1 000 ; estimer, vérifier par l'opération réciproque).
// Les décimaux sont manipulés en dixièmes entiers (345,6 → 3456) : aucune erreur d'arrondi.
import { entre, choisir, melanger, sansDoublon, lireNombre, fmt, grand, choisirType } from '../../outils.js';
import { RANGS } from '../../lettres.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Nombres entiers, avec retenues', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Avec des dixièmes, 3 termes', emoji: '1f680' },
  { nom: 'Défi', detail: 'Zéros, estimer et vérifier', emoji: '1f3c6' },
];

// Écriture « posée » (sans espace des milliers, comme dans la colonne) : 3456 dixièmes → « 345,6 ».
// Écriture dans le texte : « 3 456 », « 345,6 », et « 60 » plutôt que « 60,0 ».
const aff = (v, k) => (k && v % 10 === 0 ? fmt(v / 10, 0) : fmt(v, k));

// Opération posée en colonnes (texte à chasse fixe). Pour + et ×, la ligne du haut montre les retenues.
export function colonnes(op, termes, resultat, k) {
  const chiffres = (v) => String(v).padStart(k + 1, '0');                       // 3456 → « 3456 » (sans virgule)
  const virgule = (d, sep = ',') => (k ? `${d.slice(0, -k)}${sep}${d.slice(-k)}` : d);
  const lignes = (op === '×' ? [String(termes[0]), String(termes[1])] : termes.map((t) => virgule(chiffres(t))));
  const res = op === '×' ? String(resultat) : virgule(chiffres(resultat));
  const W = Math.max(...lignes.map((l) => l.length), res.length) + 2;
  const droite = (txt, signe = ' ') => signe + txt.padStart(W - 1, ' ');
  let haut = '';
  if (op === '+' || op === '×') {
    const cols = op === '+' ? termes.map((t) => chiffres(t).split('').reverse().map(Number)) : [String(termes[0]).split('').reverse().map(Number)];
    const n = Math.max(...cols.map((c) => c.length));
    const ret = new Array(n + 1).fill(0);
    for (let i = 0; i < n; i++) {
      const s = op === '+' ? cols.reduce((x, c) => x + (c[i] ?? 0), 0) + ret[i] : (cols[0][i] ?? 0) * termes[1] + ret[i];
      ret[i + 1] = Math.floor(s / 10);
    }
    // Retenue posée au-dessus de la colonne où elle sera ajoutée (colonnes 1 à n−1 ; la dernière s'écrit dans le résultat).
    const ligne = Array.from({ length: n }, (_, i) => (i > 0 && ret[i] ? String(ret[i]) : ' ')).reverse().join('');
    const avec = op === '+' ? virgule(ligne, ' ') : ligne;
    if (avec.trim()) haut = `<span class="retenues">${droite(avec)}</span>\n`;
  }
  const corps = lignes.map((l, i) => droite(l, i === lignes.length - 1 ? op : ' ')).join('\n');
  return `<pre class="pose">${haut}${corps}\n${'─'.repeat(W)}\n${droite(res)}</pre>`;
}

// Étapes d'une soustraction posée avec emprunts (de droite à gauche). a, b en dixièmes si k = 1.
const NOMS_COL = (k) => [...(k ? ['dixièmes'] : []), ...RANGS];
export function etapesSoustraction(a, b, k) {
  const da = String(a).split('').reverse().map(Number), db = String(b).split('').reverse().map(Number);
  const noms = NOMS_COL(k), etapes = [];
  let prete = 0;
  for (let i = 0; i < da.length; i++) {
    const haut = da[i] - prete, bas = db[i] ?? 0;
    if (i >= db.length && !prete && i > 0) { etapes.push(`${noms[i][0].toUpperCase()}${noms[i].slice(1)} : ${da[i]} (rien à enlever)`); continue; }
    const emprunt = haut < bas ? 10 : 0;
    const r = haut + emprunt - bas;
    let t = `${noms[i]} : ${da[i]}${prete ? ' − 1 (prêté)' : ''}`;
    t += emprunt ? ` + 10 (j'emprunte 1 à la colonne de gauche) − ${bas} = ${r}` : ` − ${bas} = ${r}`;
    etapes.push(t[0].toUpperCase() + t.slice(1));
    prete = emprunt ? 1 : 0;
  }
  return etapes;
}

// Tirages. Valeurs en dixièmes quand k = 1.
function addition(niveau, rnd) {
  if (niveau === 0) { const a = entre(rnd, 1000, 6999), b = entre(rnd, 1000, 9999 - a); return { k: 0, t: [a, b] }; }
  if (niveau === 1) {
    if (rnd() < 0.5) { const a = entre(rnd, 100, 4999), b = entre(rnd, 100, 2999), c = entre(rnd, 10, 999); return { k: 0, t: [a, b, c] }; }
    const a = entre(rnd, 1000, 5000), b = entre(rnd, 100, 999); return { k: 1, t: [a, b] }; // 100,0 à 500,0 + 10,0 à 99,9
  }
  const a = entre(rnd, 100, 3000), b = entre(rnd, 50, 999), c = entre(rnd, 1000, 9999); return { k: 1, t: [a, b, c] };
}
function soustraction(niveau, rnd) {
  if (niveau === 0) { const a = entre(rnd, 2000, 9999), b = entre(rnd, 1000, a - 100); return { k: 0, t: [a, b] }; }
  if (niveau === 1) { const a = entre(rnd, 200, 999), b = entre(rnd, 100, a - 10); return { k: 1, t: [a, b] }; }
  if (rnd() < 0.5) { const a = choisir(rnd, [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000]) + choisir(rnd, [0, 5, 7, 40, 60]); const b = entre(rnd, 100, a - 100); return { k: 0, t: [a, b] }; }
  const a = entre(rnd, 3, 99) * 100, b = entre(rnd, 100, a - 11); // 60 − 23,4 : un entier moins un décimal
  return { k: 1, t: [a, b] };
}
function multiplication(niveau, rnd) {
  const m = entre(rnd, 2, 9);
  if (niveau === 0) return { a: entre(rnd, 12, 99), m };
  const max = Math.floor(1000 / m);
  if (max < 101) return null;
  let a = entre(rnd, 101, max);
  if (niveau === 2 && rnd() < 0.6) a = Math.floor(a / 100) * 100 + entre(rnd, 1, 9); // un 0 aux dizaines : 205 × 4
  return a * m <= 1000 && a >= 101 ? { a, m } : null;
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['addition', 'soustraction', 'multiplication', 'probleme'], ['addition', 'soustraction', 'multiplication', 'estimer', 'trou', 'probleme'], ['addition', 'soustraction', 'multiplication', 'estimer', 'verifier', 'trou', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'probleme') {
      const qui = prenom(rnd);
      const sorte = choisir(rnd, niveau === 0 ? ['add', 'mul'] : ['add', 'sous', 'mul', 'trois']);
      if (sorte === 'add') {
        const { k, t } = addition(niveau === 0 ? 0 : 1, rnd);
        if (t.length !== 2) return null;
        const r = t[0] + t[1];
        const u = k ? 'kg' : 'livres';
        const histoire = k ? `Cette semaine, un marchand a vendu ${aff(t[0], k)} kg de pommes et ${aff(t[1], k)} kg de poires.` : `Une bibliothèque a ${aff(t[0], 0)} livres pour les grands et ${aff(t[1], 0)} livres pour les petits.`;
        return probleme({ id: `pb-a-${t.join('-')}`, histoire, question: k ? 'Combien de kilos de fruits a-t-il vendus en tout ?' : 'Combien de livres a-t-elle en tout ?', calcul: `${aff(t[0], k)} + ${aff(t[1], k)}`, k, bonne: aff(r, k),
          cherche: 'le total (une addition).', etapes: [`Je pose ${aff(t[0], k)} + ${aff(t[1], k)}${k ? ' (virgule sous virgule)' : ''} :${colonnes('+', t, r, k)}`], phrase: `${aff(r, k)} ${u}.` });
      }
      if (sorte === 'sous') {
        const a = entre(rnd, 2, 9) * 100, b = entre(rnd, 100, a * 10 - 100); // a en litres, b en dixièmes de litre
        const r = a * 10 - b;
        return probleme({ id: `pb-s-${a}-${b}`, histoire: `Une citerne contient ${a} l d'eau. ${qui} en utilise ${aff(b, 1)} l pour arroser le jardin.`, question: 'Combien de litres reste-t-il dans la citerne ?', calcul: `${a} − ${aff(b, 1)}`, k: 1, bonne: aff(r, 1),
          cherche: 'ce qui reste (une soustraction).', etapes: [`Je pose ${a},0 − ${aff(b, 1)} (${a} = ${a},0) :${colonnes('−', [a * 10, b], r, 1)}`, ...etapesSoustraction(a * 10, b, 1), `Vérification : ${aff(r, 1)} + ${aff(b, 1)} = ${a}`], phrase: `il reste ${aff(r, 1)} l.` });
      }
      if (sorte === 'mul') {
        const x = multiplication(niveau === 0 ? 0 : 1, rnd);
        if (!x) return null;
        return probleme({ id: `pb-m-${x.a}-${x.m}`, histoire: `Une boite contient ${x.a} perles. ${qui} achète ${x.m} boites.`, question: 'Combien de perles y a-t-il en tout ?', calcul: `${x.a} × ${x.m}`, bonne: String(x.a * x.m),
          cherche: `${x.m} fois ${x.a} perles (une multiplication).`, etapes: [`Je pose ${x.a} × ${x.m} et je multiplie chaque chiffre par ${x.m}, de droite à gauche :${colonnes('×', [x.a, x.m], x.a * x.m, 0)}`], phrase: `${x.a * x.m} perles.` });
      }
      // trois étapes d'une randonnée, au dixième de km
      const t = [entre(rnd, 51, 189), entre(rnd, 51, 189), entre(rnd, 51, 189)];
      const r = t[0] + t[1] + t[2];
      return probleme({ id: `pb-t-${t.join('-')}`, histoire: `Pendant trois jours de randonnée, ${qui} marche ${aff(t[0], 1)} km, puis ${aff(t[1], 1)} km, puis ${aff(t[2], 1)} km.`, question: 'Combien de kilomètres en tout ?', calcul: t.map((x) => aff(x, 1)).join(' + '), k: 1, bonne: aff(r, 1),
        cherche: 'le total des trois jours (une addition de trois nombres).', etapes: [`Je pose les trois nombres, virgule sous virgule :${colonnes('+', t, r, 1)}`], phrase: `${aff(r, 1)} km.` });
    }
    if (type === 'trou') {
      // … + 1 278 = 4 005 ou 4 005 − … = 2 727 : on trouve le nombre manquant par l'opération inverse.
      const { k, t } = soustraction(niveau === 1 ? 0 : 2, rnd);
      if (k) return null; // à trou : nombres entiers seulement
      const [a, b] = t, r = a - b;
      if (r <= 0) return null;
      if (rnd() < 0.5) return { type, sorte: 'add', id: `tr-a-${a}-${b}`, a, b, r, k: 0, enonce: `Quel nombre manque ?${grand(`… + ${aff(b, 0)} = ${aff(a, 0)}`)}`, saisie: true, bonne: aff(r, 0) };
      return { type, sorte: 'sous', id: `tr-s-${a}-${r}`, a, b, r, k: 0, enonce: `Quel nombre manque ?${grand(`${aff(a, 0)} − … = ${aff(r, 0)}`)}`, saisie: true, bonne: aff(b, 0) };
    }
    if (type === 'addition') {
      const { k, t } = addition(niveau, rnd);
      const r = t.reduce((x, y) => x + y, 0);
      if (r > (k ? 99999 : 10000)) return null;
      return { type, id: `add-${t.join('+')}-${k}`, k, t, r, op: '+', enonce: `Pose et calcule :${grand(t.map((x) => aff(x, k)).join(' + '))}`, saisie: true, bonne: aff(r, k) };
    }
    if (type === 'soustraction') {
      const { k, t } = soustraction(niveau, rnd);
      const r = t[0] - t[1];
      if (r <= 0) return null;
      return { type, id: `sou-${t.join('-')}-${k}`, k, t, r, op: '−', enonce: `Pose et calcule :${grand(`${aff(t[0], k)} − ${aff(t[1], k)}`)}`, saisie: true, bonne: aff(r, k) };
    }
    if (type === 'multiplication') {
      const x = multiplication(niveau, rnd);
      if (!x) return null;
      return { type, id: `mul-${x.a}x${x.m}`, k: 0, t: [x.a, x.m], r: x.a * x.m, op: '×', enonce: `Pose et calcule :${grand(`${x.a} × ${x.m}`)}`, saisie: true, bonne: String(x.a * x.m) };
    }
    if (type === 'estimer') {
      // Le bon résultat parmi d'autres d'un ordre de grandeur différent : on estime avant de calculer.
      const { k, t } = addition(1, rnd);
      if (k) return null;
      const r = t.reduce((x, y) => x + y, 0);
      const choix = [...new Set([r, r * 10, Math.round(r / 10), r + 1000 <= 10000 ? r + 1000 : r - 1000])];
      if (choix.length < 4) return null;
      return { type, id: `est-${t.join('+')}`, k: 0, t, r, op: '+', enonce: `Sans poser l'opération : quel est le bon résultat de${grand(`${t.map((x) => aff(x, 0)).join(' + ')} ?`)}`, choix: melanger(choix.map((x) => aff(x, 0)), rnd), bonne: aff(r, 0) };
    }
    // verifier : quelle opération permet de vérifier une soustraction ?
    const { k, t } = soustraction(2, rnd);
    const r = t[0] - t[1];
    if (r === t[1]) return null; // sinon deux propositions identiques
    const [A, B, R] = [aff(t[0], k), aff(t[1], k), aff(r, k)];
    const bonne = `${R} + ${B}`;
    return { type, id: `ver-${t.join('-')}`, k, t, r, op: '−', enonce: `${prenom(rnd)} a calculé ${grand(`${A} − ${B} = ${R}`)}Quel calcul permet de vérifier sa réponse ?`, choix: melanger([bonne, `${R} − ${B}`, `${A} + ${B}`, `${A} + ${R}`], rnd), bonne, attendu: A };
  });
}

export function estJuste(q, reponse) {
  if (q.choix) return reponse === q.bonne;
  const v = lireNombre(reponse, q.k);
  if (q.type === 'probleme' || q.type === 'trou') return v != null && !Number.isNaN(v) && v === lireNombre(q.bonne, q.k);
  return v != null && !Number.isNaN(v) && v === q.r;
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'trou') return q.sorte === 'add'
    ? `<p>Le nombre qui manque se trouve par une <b>soustraction</b> : ${aff(q.a, 0)} − ${aff(q.b, 0)}.</p>${colonnes('−', [q.a, q.b], q.r, 0)}<p>Vérification : ${aff(q.r, 0)} + ${aff(q.b, 0)} = ${aff(q.a, 0)} ✔</p>`
    : `<p>Ce qu'on a enlevé : ${aff(q.a, 0)} − ${aff(q.r, 0)}.</p>${colonnes('−', [q.a, q.r], q.b, 0)}<p>Vérification : ${aff(q.a, 0)} − ${aff(q.b, 0)} = ${aff(q.r, 0)} ✔</p>`;
  if (q.type === 'estimer') {
    const arrondi = q.t.map((x) => (x < 100 ? Math.round(x / 10) * 10 : Math.round(x / 100) * 100));
    return `<p>J'arrondis chaque nombre (à la centaine, ou à la dizaine s'il est petit) : ${arrondi.map((x) => aff(x, 0)).join(' + ')} = environ ${aff(arrondi.reduce((a, b) => a + b, 0), 0)}.</p><p>Le seul résultat proche est <b>${q.bonne}</b>.</p>`;
  }
  if (q.type === 'verifier') return `<p>La soustraction se vérifie par l'<b>addition</b> : le résultat + le nombre enlevé doit redonner le premier nombre.</p><p>${q.bonne} = ${q.attendu} ✔</p>`;
  const conseil = q.k ? '<p>J\'aligne les <b>virgules</b> les unes sous les autres (un entier s\'écrit avec ,0).</p>' : '<p>J\'aligne les unités sous les unités, puis je calcule de droite à gauche.</p>';
  const proche = q.t[0] < 100 ? Math.round(q.t[0] / 10) * 10 : Math.round(q.t[0] / 100) * 100;
  const emprunts = q.op === '−' ? `<ol class="etapes-calc">${etapesSoustraction(q.t[0], q.t[1], q.k).map((x) => `<li>${x}</li>`).join('')}</ol>` : '';
  const verif = q.op === '−' ? `${emprunts}<p>Vérification : ${aff(q.r, q.k)} + ${aff(q.t[1], q.k)} = ${aff(q.t[0], q.k)} ✔</p>` : q.op === '×' ? `<p>Ordre de grandeur : ${q.t[0]} est proche de ${proche} ; ${proche} × ${q.t[1]} = ${proche * q.t[1]}, c'est proche du résultat.</p>` : '';
  return `${q.op === '×' ? '<p>Je multiplie chaque chiffre par ' + q.t[1] + ', de droite à gauche, sans oublier les retenues.</p>' : conseil}${colonnes(q.op, q.t, q.r, q.k)}${verif}`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'trou' ? `${aff(q.a, 0)} − ${aff(q.b, 0)} = ${aff(q.r, 0)}.` : q.choix ? '' : `${q.t.map((x) => aff(x, q.k)).join(` ${q.op} `)} = ${aff(q.r, q.k)}.`);
