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
export function melanger(t, rnd) {
  for (let i = t.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [t[i], t[k]] = [t[k], t[i]]; }
  return t;
}

// Tire une question dont l'id n'est pas dans `deja` (200 essais).
// `deja` peut porter `deja.serie` (Set) : les exercices de la série en cours. Si le réservoir est épuisé
// (petites tables, exercices déjà vus aux séances précédentes), on accepte un exercice déjà vu avant,
// mais jamais deux fois le même dans la série.
// fabriquer() peut renvoyer null : tirage refusé, on recommence.
export function sansDoublon(deja, fabriquer) {
  const serie = deja.serie ?? deja;
  let q = null, secours = null;
  for (let essai = 0; essai < 400; essai++) {
    const x = fabriquer();
    if (!x) continue;
    if (!deja.has(x.id)) { q = x; break; }
    if (!secours && !serie.has(x.id)) secours = x;
    if (secours && essai >= 200) break;
  }
  q ??= secours;
  if (!q) throw new Error('Aucune question n\'a pu être fabriquée');
  deja.add(q.id);
  if (deja.serie) deja.serie.add(q.id);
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
