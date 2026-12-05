// P4 · Grandeurs et mesures · « Les longueurs de mm à km ; convertir avec l'abaque »
// (référentiel FWB, 4e primaire, bloc 2.2, p. 68-69 : m, dm, cm, mm, km, hm, dam ; préfixes ; conversions avec ou
// sans abaque ; choisir l'estimation la plus plausible ; estimer de longues distances).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { UNITES, nombreEn, mesure, egalEn, complexe } from './grandeurs.js';
import { espacer } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Vers une plus petite unité (3 m = 300 cm)', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Dans les deux sens, mesures en deux unités', emoji: '1f680' },
  { nom: 'Défi', detail: 'Virgules, comparer, estimer', emoji: '1f3c6' },
];

const U = Object.keys(UNITES.longueur);
const E = UNITES.longueur;
const ESTIMATIONS = [['la hauteur d\'une porte', 2000, 'm'], ['la longueur d\'un crayon', 150, 'cm'], ['l\'épaisseur d\'une pièce de 1 €', 2, 'mm'], ['la longueur d\'une salle de classe', 8000, 'm'], ['la distance entre Bruxelles et Liège', 97000000, 'km'], ['la longueur d\'une fourmi', 5, 'mm'], ['la hauteur d\'un enfant de 10 ans', 1400, 'cm'], ['la longueur d\'un terrain de football', 100000, 'm']];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['bas', 'bas', 'bas', 'probleme'], ['bas', 'haut', 'complexe', 'probleme'], ['decimal', 'comparer', 'estimer', 'haut', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'bas' || type === 'haut' || type === 'decimal') {
      // Deux unités : de u1 vers u2 (bas : u2 plus petite).
      const i = entre(rnd, 0, U.length - 2), j = entre(rnd, i + 1, Math.min(U.length - 1, i + 3));
      const [u1, u2] = type === 'bas' ? [U[i], U[j]] : [U[j], U[i]];
      const d = E[U[i]] - E[U[j]]; // écart en puissances de 10
      let v;
      if (type === 'bas') v = entre(rnd, 1, niveau === 0 ? 9 : 99) * 10 ** E[u1];
      else if (type === 'haut') v = entre(rnd, 1, 20) * 10 ** E[u2];
      if (type === 'decimal') { const big = U[i], small = U[j]; const n = entre(rnd, 11, 99); if (n % 10 === 0) return null; v = n * 10 ** (E[big] - 1); if (E[big] - 1 < E[small]) return null; return { type, v, u1: small, u2: big, id: `dc-${v}-${small}-${big}`, enonce: `Convertis :${grand(`${mesure(v, small)} = … ${big}`)}`, saisie: true, bonne: nombreEn(v, big) }; }
      if (v > 10 ** 7 || nombreEn(v, u1).includes(',') || nombreEn(v, u2).includes(',')) return null;
      return { type, v, u1, u2, id: `${type}-${v}-${u1}-${u2}`, enonce: `Convertis :${grand(`${mesure(v, u1)} = … ${u2}`)}`, saisie: true, bonne: nombreEn(v, u2) };
    }
    if (type === 'complexe') {
      const [u1, u2] = choisir(rnd, [['m', 'cm'], ['km', 'm'], ['m', 'mm'], ['cm', 'mm']]);
      const v = entre(rnd, 1, 9) * 10 ** E[u1] + entre(rnd, 1, 10 ** (E[u1] - E[u2]) - 1) * 10 ** E[u2];
      return { type, v, u1, u2, id: `cx-${v}-${u1}`, enonce: `Écris en ${u2} :${grand(`${complexe(v, u1, u2)} = … ${u2}`)}`, saisie: true, bonne: nombreEn(v, u2) };
    }
    if (type === 'comparer') {
      const [u1, u2] = choisir(rnd, [['cm', 'm'], ['m', 'km'], ['mm', 'cm'], ['dm', 'm']]);
      const b = entre(rnd, 1, 5) * 10 ** E[u2], a = rnd() < 0.2 ? b : b + choisir(rnd, [-1, 1]) * entre(rnd, 1, 9) * 10 ** (E[u2] - 1);
      if (a <= 0) return null;
      return { type, a, b, u1, u2, id: `co-${a}-${b}-${u1}`, enonce: `Quel signe faut-il mettre ?${grand(`${mesure(a, u1)} … ${mesure(b, u2)}`)}`, choix: ['<', '>', '='], bonne: a < b ? '<' : a > b ? '>' : '=' };
    }
    if (type === 'estimer') {
      const [quoi, v, u] = choisir(rnd, ESTIMATIONS);
      // Toujours 3 propositions : les deux unités usuelles les plus proches de la bonne.
      const autres = melanger(['mm', 'cm', 'm', 'km'].filter((x) => x !== u), rnd).sort((x, y) => Math.abs(E[x] - E[u]) - Math.abs(E[y] - E[u]));
      const choix = melanger([u, ...autres.slice(0, 2)].map((x) => `${nombreEn(v, u)} ${x}`), rnd);
      return { type, quoi, id: `es-${quoi}`, enonce: `Quelle est la mesure la plus plausible pour <b>${quoi}</b> ?`, choix, bonne: `${nombreEn(v, u)} ${u}` };
    }
    // Problème : deux trajets ou deux rubans en unités différentes.
    const qui = prenom(rnd);
    if (rnd() < 0.5) {
      const a = entre(rnd, 1, 3) * 1000 + entre(rnd, 1, 9) * 100, b = entre(rnd, 2, 9) * 100;
      return probleme({ id: `pb-t-${a}-${b}`, histoire: `${qui} marche ${Math.floor(a / 1000)} km ${a % 1000} m jusqu'au parc, puis ${b} m jusqu'à la boulangerie.`, question: 'Combien de mètres a-t-' + il(qui) + ' parcourus en tout ?', calcul: `${a} + ${b}`, bonne: String(a + b), cherche: 'la distance totale, en mètres.', etapes: [`${Math.floor(a / 1000)} km ${a % 1000} m = ${espacer(a)} m`, `${espacer(a)} + ${b} = ${espacer(a + b)}`], phrase: `${qui} a parcouru ${espacer(a + b)} m.`, implicites: [a, Math.floor(a / 1000), a % 1000] });
    }
    const a = entre(rnd, 1, 3) * 100, b = entre(rnd, 10, 90);
    return probleme({ id: `pb-r-${a}-${b}`, histoire: `${qui} a un ruban de ${a / 100} m. ${il(qui) === 'elle' ? 'Elle' : 'Il'} en coupe ${b} cm.`, question: 'Combien de centimètres reste-t-il ?', calcul: `${a} − ${b}`, bonne: String(a - b), cherche: 'ce qui reste, en centimètres.', etapes: [`${a / 100} m = ${a} cm`, `${a} − ${b} = ${a - b}`], phrase: `Il reste ${a - b} cm de ruban.`, implicites: [a] });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'probleme') return egalEn(r, Number(q.bonne), 'mm');
  return egalEn(r, q.v, q.u2);
}

// Abaque miniature : chiffres de v dans les colonnes.
function abaque(v, u1, u2) {
  const E2 = UNITES.longueur, ordre = Object.keys(E2);
  const bas = Math.min(E2[u1], E2[u2]), haut = Math.max(E2[u1], E2[u2], String(v).length - 1);
  const cols = ordre.filter((u) => E2[u] <= haut && E2[u] >= bas);
  const chiffres = cols.map((u) => { const c = Math.floor(v / 10 ** E2[u]); return c === 0 && E2[u] > Math.max(E2[u1], E2[u2]) ? '' : String(c % 10); });
  return `<span class="mini" style="grid-template-columns:repeat(${cols.length},auto)">${cols.map((u) => `<span class="t">${u}</span>`).join('')}${chiffres.map((c) => `<span>${c || '&nbsp;'}</span>`).join('')}</span>`;
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'estimer') return `<p>Pour ${q.quoi}, la mesure qui a du sens est <b>${q.bonne}</b>. Repères : un ongle ≈ 1 cm ; une porte ≈ 2 m ; 1 km ≈ 15 minutes à pied.</p>`;
  if (q.type === 'comparer') return `<p>Je mets tout dans la même unité : ${mesure(q.a, q.u1)} et ${mesure(q.b, q.u1)}. ${q.a === q.b ? 'Les deux sont égales' : `${mesure(q.a, q.u1)} ${q.a < q.b ? 'est plus petit que' : 'est plus grand que'} ${mesure(q.b, q.u2)}`} : <b>${q.bonne.replace('<', '&lt;').replace('>', '&gt;')}</b>.</p>`;
  const d = Math.abs(UNITES.longueur[q.u1] - UNITES.longueur[q.u2]);
  return `<p>De ${q.u1} à ${q.u2}, je me déplace de ${d} colonne${d > 1 ? 's' : ''} vers ${UNITES.longueur[q.u1] > UNITES.longueur[q.u2] ? `la droite, donc je multiplie par ${espacer(10 ** d)}` : `la gauche, donc je divise par ${espacer(10 ** d)}`}.</p><p>Dans l'abaque :</p>${abaque(q.v, q.u1, q.u2)}<p>${q.type === 'complexe' ? complexe(q.v, q.u1, q.u2) : mesure(q.v, q.u1)} = <b>${mesure(q.v, q.u2)}</b>.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.choix ? '' : `${q.type === 'complexe' ? complexe(q.v, q.u1, q.u2) : mesure(q.v, q.u1)} = ${mesure(q.v, q.u2)}.`);
