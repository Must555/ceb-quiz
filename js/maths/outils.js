// Outils communs aux exercices de Mission Maths.
// Contrat d'un module d'exercices (js/maths/notions/<annee>/<id>.js) :
//   NIVEAUX : [{ nom, detail, emoji }] × 3
//   creerQuestion(niveau, deja: Set, rnd) → { type, id, enonce (HTML), saisie: true | choix: [..], bonne, ... }
//     id : identifiant de l'exercice (mémoire « déjà vu », dans la série et d'une séance à l'autre) ; jamais deux fois le même dans `deja`.
//   estJuste(q, reponse) → booléen ; explication(q) → HTML (en cas d'erreur) ; bravo(q) → texte (en cas de réussite)
//   texte(q) (facultatif) → énoncé pour la fiche papier, si l'énoncé HTML ne convient pas tel quel.
import { espacer } from './lettres.js';

export const entre = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
export const choisir = (rnd, t) => t[Math.floor(rnd() * t.length)];
// Type d'exercice tiré par un module (« choisirType(rnd, types) ») : noté dans la question (q.genre),
// pour que l'enfant puisse s'entrainer sur un seul type (menu « Je m'entraine sur… »).
let typeCourant = null;
export const choisirType = (rnd, t) => (typeCourant = choisir(rnd, t));
export const genreDe = (q) => q.genre ?? q.type;
// Ce que l'enfant voit : l'énoncé et les propositions (dans n'importe quel ordre). Deux questions qui se montrent pareil
// sont la même question, même si leurs identifiants diffèrent.
export const cleTexte = (q) => `${q.enonce}|${q.choix ? q.choix.map((c) => (typeof c === 'object' ? c.html : c)).sort().join('¦') : ''}`;
// Série d'un seul type d'exercice ({ genres, niveaux }) : les questions montent doucement dans les niveaux où ce type existe ;
// si un niveau n'a plus de question nouvelle pour ce type, on prend dans un autre niveau.
export function serieDuType(mod, type, deja, n = 10, rnd = Math.random) {
  deja.genres = new Set(type.genres);
  const out = [];
  for (let i = 0; i < n; i++) {
    const ordre = [type.niveaux[Math.floor((i * type.niveaux.length) / n)], ...type.niveaux];
    let q = null, erreur = null;
    for (const niv of ordre) { try { q = mod.creerQuestion(niv, deja, rnd); break; } catch (e) { erreur = e; } }
    if (!q) throw erreur;
    out.push(q);
  }
  return out;
}
export function melanger(t, rnd) {
  for (let i = t.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [t[i], t[k]] = [t[k], t[i]]; }
  return t;
}

// Tire une question dont l'id n'est pas dans `deja` (200 essais).
// `deja` peut porter `deja.serie` (Set) : les exercices de la série en cours. Si le réservoir est épuisé
// (petites tables, exercices déjà vus aux séances précédentes), on accepte un exercice déjà vu avant,
// mais jamais deux fois le même dans la série.
// fabriquer() peut renvoyer null : tirage refusé, on recommence.
// `deja.genres` (Set, facultatif) : seuls ces types d'exercices sont gardés (entrainement sur un type).
export function sansDoublon(deja, fabriquer) {
  const serie = deja.serie ?? deja, genres = deja.genres ?? null, max = genres ? 3000 : 400;
  serie.textes ??= new Set(); // énoncés déjà posés dans la série
  let q = null, secours = null;
  for (let essai = 0; essai < max; essai++) {
    typeCourant = null;
    const x = fabriquer();
    if (!x) continue;
    if (typeCourant !== null && x.genre === undefined) x.genre = typeCourant;
    if (genres && !genres.has(genreDe(x))) continue;
    if (serie.textes.has(cleTexte(x))) continue;
    if (!deja.has(x.id)) { q = x; break; }
    if (!secours && !serie.has(x.id)) secours = x;
    if (secours && essai >= max / 2) break;
  }
  q ??= secours;
  if (!q) throw new Error('Aucune question n\'a pu être fabriquée');
  deja.add(q.id);
  if (deja.serie) deja.serie.add(q.id);
  serie.textes.add(cleTexte(q));
  return q;
}

// Nombre décimal écrit en entier de « unités / 10^k » : fmt(345, 1) → « 34,5 » ; fmt(4005, 0) → « 4 005 ».
export function fmt(entier, k = 0) {
  const signe = entier < 0 ? '−' : '';
  const s = String(Math.abs(entier)).padStart(k + 1, '0');
  const ent = s.slice(0, s.length - k), dec = s.slice(s.length - k);
  return signe + espacer(Number(ent)) + (k ? `,${dec}` : '');
}

// Réponse tapée → nombre (accepte « 45 302 », « 45.302 » pour les entiers, « 3,4 » ou « 3.4 » pour les décimaux).
// Renvoie null si ce n'est pas un nombre. Comparaison exacte en « entier de 10^-k ».
export function lireNombre(reponse, k = 0) {
  // On accepte une unité ou un mot après le nombre : « 56 biscuits », « 3,4 m », « 207 € ».
  let t = String(reponse ?? '').trim().replace(/^(-?[\d\s\u00a0\u202f.,]*\d)[\s\u00a0\u202f]*[^\d\s.,][^\d]*$/u, '$1').replace(/[\s\u00a0\u202f]/g, '');
  t = t.replace(/[.,]$/, ''); // « 16. » → 16
  if (!t) return null;
  if (k === 0) t = t.replace(/\.(?=\d{3}(\D|$))/g, ''); // 45.302 → 45302 (point des milliers)
  t = t.replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  const [e, d = ''] = t.split('.');
  if (d.replace(/0+$/, '').length > k) return NaN; // trop de décimales
  return Number(e) * 10 ** k + Number((d + '0'.repeat(k)).slice(0, k) || 0) * (t.startsWith('-') ? -1 : 1);
}

export const grand = (t) => `<span class="grand">${t}</span>`;

// Tableau de numération miniature (explications) : colonnes et chiffres.
export function tableau(colonnes, chiffres) {
  return `<span class="mini" style="grid-template-columns:repeat(${colonnes.length},auto)">${colonnes.map((c) => `<span class="t">${c}</span>`).join('')}${chiffres.map((c) => `<span>${c}</span>`).join('')}</span>`;
}
