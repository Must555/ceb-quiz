// P6 · Grandeurs et mesures · « Calculer avec les fractions »
// (référentiel FWB, 6e primaire, bloc 2.4, p. 101 : additionner des grandeurs fractionnées et simplifier ; multiplier une
// grandeur fractionnée par un nombre entier et simplifier ; problèmes avec des fractions). Pas de soustraction de
// fractions en 6e. Dénominateurs « amis » : l'un est un multiple de l'autre (2 et 4, 3 et 6…).
import { entre, choisir, melanger, sansDoublon, grand, choisirType, lireNombre } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { frac, lireFraction, simplifier, pgcd } from './grandeurs6.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Même dénominateur ; fraction d\'une quantité', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Dénominateurs différents, × un nombre entier', emoji: '1f680' },
  { nom: 'Défi', detail: 'Simplifier le résultat, problèmes', emoji: '1f3c6' },
];
const F = (n, d) => `${n}/${d}`;
const S = (n, d) => { const [a, b] = simplifier(n, d); return b === 1 ? String(a) : F(a, b); }; // « 1 » et non « 1/1 »
const PARTS = { 2: 'demis', 3: 'tiers', 4: 'quarts', 5: 'cinquièmes', 6: 'sixièmes', 8: 'huitièmes', 9: 'neuvièmes', 10: 'dixièmes', 12: 'douzièmes', 15: 'quinzièmes' };
const fc = (t) => ({ v: t, html: frac(...t.split('/')) });

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['somme', 'somme', 'quantite', 'somme', 'probleme'], ['amis', 'fois', 'somme', 'quantite', 'probleme', 'piege'], ['amis', 'fois', 'piege', 'probleme', 'quantite', 'amis']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'somme') { // même dénominateur ; au Défi et à l'Entrainement, le résultat se simplifie
      const d = choisir(rnd, [4, 5, 6, 8, 10, 12]), a = entre(rnd, 1, d - 2), b = entre(rnd, 1, d - a - (niveau ? 0 : 1));
      const g = pgcd(a + b, d);
      if (niveau === 0 && g > 1) return null;
      if (niveau > 0 && g === 1 && rnd() < 0.7) return null;
      return { type, a, b, d, id: `s-${a}-${b}-${d}`, enonce: `Calcule${g > 1 ? ' et simplifie le résultat' : ''} :${grand(`${frac(a, d)} + ${frac(b, d)} = …`)}(Écris par exemple 3/4.)`, saisie: true, bonne: S(a + b, d) };
    }
    if (type === 'amis') { // 1/2 + 1/4 ; 1/3 + 1/6 : je transforme d'abord une fraction
      const [d1, k] = choisir(rnd, [[2, 2], [2, 4], [3, 2], [4, 2], [5, 2], [3, 3], [2, 3]]), d2 = d1 * k, a = entre(rnd, 1, d1 - 1), b = entre(rnd, 1, d2 - 1);
      if (a * k + b > d2 * 2 || pgcd(a, d1) > 1 || pgcd(b, d2) > 1) return null;
      return { type, a, d1, b, d2, k, id: `a-${a}-${d1}-${b}-${d2}`, enonce: `Calcule et simplifie si tu peux :${grand(`${frac(a, d1)} + ${frac(b, d2)} = …`)}(Écris par exemple 3/4.)`, saisie: true, bonne: S(a * k + b, d2) };
    }
    if (type === 'fois') { // 3 × 2/5
      const d = choisir(rnd, [3, 4, 5, 6, 7, 8, 9, 10]), n = entre(rnd, 1, d - 1), m = entre(rnd, 2, 5);
      if (pgcd(n, d) > 1) return null;
      return { type, n, d, m, id: `f-${m}-${n}-${d}`, enonce: `Calcule${pgcd(n * m, d) > 1 ? ' et simplifie le résultat' : ''} :${grand(`${m} × ${frac(n, d)} = …`)}(Écris par exemple 6/5.)`, saisie: true, bonne: S(n * m, d) };
    }
    if (type === 'piege') { // on n'additionne pas les dénominateurs
      const d = choisir(rnd, [5, 7, 8, 9, 10]), a = entre(rnd, 1, d - 2), b = entre(rnd, 1, d - a - 1);
      if (pgcd(a + b, d) > 1) return null;
      return { type, a, b, d, id: `p-${a}-${b}-${d}`, enonce: `Combien fait ${grand(`${frac(a, d)} + ${frac(b, d)} ?`)}`, choix: melanger([F(a + b, d), F(a + b, 2 * d), F(a * b, d)].filter((x, i, t) => t.indexOf(x) === i).map(fc), rnd), bonne: F(a + b, d) };
    }
    if (type === 'quantite') { // 3/4 de 20 €
      const d = choisir(rnd, [2, 3, 4, 5, 6, 8, 10]), n = entre(rnd, 1, d - 1), q = d * entre(rnd, 2, niveau ? 15 : 8), u = choisir(rnd, ['€', 'billes', 'km', 'élèves']);
      if (pgcd(n, d) > 1) return null;
      return { type, n, d, q, u, id: `q-${n}-${d}-${q}-${u}`, enonce: `Calcule :${grand(`${frac(n, d)} de ${q} ${u}`)}`, saisie: true, bonne: String((q / d) * n), nombre: true };
    }
    return pb(rnd, niveau);
  });
}

function pb(rnd, niveau) {
  const qui = prenom(rnd), s = choisir(rnd, niveau === 0 ? ['livre', 'argent'] : ['pizza', 'livre', 'argent']); // la pizza demande des dénominateurs différents
  if (s === 'pizza') { // 1/2 + 1/4 de pizza : quelle part ?
    const [a, d1, b, d2] = choisir(rnd, [[1, 2, 1, 4], [1, 4, 3, 8], [1, 3, 1, 6], [1, 2, 1, 8], [1, 4, 1, 8]]), k = d2 / d1, r = S(a * k + b, d2);
    return situation({ id: `pb-z-${a}-${d1}-${b}-${d2}`, histoire: `${qui} mange ${F(a, d1)} d'une pizza, et son frère mange ${F(b, d2)} de la même pizza.`, question: 'Quelle part de la pizza ont-ils mangée en tout ?', choix: melanger([r, F(a + b, d1 + d2), F(a * k + b + 1, d2)].filter((x, i, t) => t.indexOf(x) === i).map(fc), rnd), bonne: r, pourquoi: `Je mets les fractions au même dénominateur : ${F(a, d1)} = ${F(a * k, d2)} ; ${F(a * k, d2)} + ${F(b, d2)} = ${F(a * k + b, d2)}${r !== F(a * k + b, d2) ? ` = ${r}` : ''}. On n'additionne pas les dénominateurs.` });
  }
  if (s === 'livre') { const d = choisir(rnd, [3, 4, 5]), n = entre(rnd, 1, d - 1), p = d * entre(rnd, 20, 60); if (pgcd(n, d) > 1) return null; return probleme({ id: `pb-l-${n}-${d}-${p}`, histoire: `Le livre de ${qui} a ${p} pages. ${il(qui) === 'elle' ? 'Elle' : 'Il'} en a déjà lu ${n === 1 ? '' : 'les '}${F(n, d)}.`, question: 'Combien de pages a-t-' + il(qui) + ' lues ?', calcul: `(${p} : ${d}) × ${n}`, bonne: String((p / d) * n), cherche: `${F(n, d)} de ${p} : je divise par ${d}, puis je multiplie par ${n}.`, etapes: [`${p} : ${d} = ${p / d}`, `${p / d} × ${n} = ${(p / d) * n}`], phrase: `${qui} a lu ${(p / d) * n} pages.` }); }
  const d = choisir(rnd, [4, 5, 10]), n = entre(rnd, 1, d - 1), e = d * entre(rnd, 3, 12);
  if (pgcd(n, d) > 1) return null;
  return probleme({ id: `pb-a-${n}-${d}-${e}`, histoire: `${qui} a ${e} € d'économies. ${il(qui) === 'elle' ? 'Elle' : 'Il'} dépense ${F(n, d)} de son argent pour un cadeau.`, question: 'Combien coute le cadeau, en euros ?', calcul: `(${e} : ${d}) × ${n}`, bonne: String((e / d) * n), cherche: `${F(n, d)} de ${e} € : je divise par ${d}, puis je multiplie par ${n}.`, etapes: [`${e} : ${d} = ${e / d}`, `${e / d} × ${n} = ${(e / d) * n} €`], phrase: `Le cadeau coute ${(e / d) * n} €.` });
}

export function estJuste(q, r) {
  if (q.choix) return (typeof r === 'object' ? r.v : r) === q.bonne;
  if (q.nombre || (q.type === 'probleme' && !q.frac)) return lireNombre(String(r ?? '').replace(/\s*[a-zé€]+\.?$/i, '')) === Number(q.bonne);
  if (!q.bonne.includes('/')) return lireNombre(String(r ?? '').trim()) === Number(q.bonne); // résultat entier : « 1 »
  const f = lireFraction(r); // la fraction simplifiée est demandée
  return !!f && F(...f) === q.bonne;
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'somme' || q.type === 'piege') return `<p>Même dénominateur : les parts ont la même taille, j'additionne les numérateurs : ${q.a} + ${q.b} = ${q.a + q.b}. ${F(q.a, q.d)} + ${F(q.b, q.d)} = ${F(q.a + q.b, q.d)}${S(q.a + q.b, q.d) !== F(q.a + q.b, q.d) ? ` = <b>${S(q.a + q.b, q.d)}</b> (simplifié)` : ''}. Le dénominateur ne change pas. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'amis') return `<p>Je transforme ${F(q.a, q.d1)} en ${PARTS[q.d2]} : ${F(q.a, q.d1)} = ${F(q.a * q.k, q.d2)} (× ${q.k} en haut et en bas). ${F(q.a * q.k, q.d2)} + ${F(q.b, q.d2)} = ${F(q.a * q.k + q.b, q.d2)}${q.bonne !== F(q.a * q.k + q.b, q.d2) ? ` = <b>${q.bonne}</b>` : ''}. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'fois') return `<p>Je multiplie seulement le numérateur : ${q.m} × ${q.n} = ${q.n * q.m}. ${q.m} × ${F(q.n, q.d)} = ${F(q.n * q.m, q.d)}${q.bonne !== F(q.n * q.m, q.d) ? ` = <b>${q.bonne}</b>` : ''}. Réponse : <b>${q.bonne}</b>.</p>`;
  return `<p>${F(q.n, q.d)} de ${q.q} : je divise par le dénominateur, puis je multiplie par le numérateur. ${q.q} : ${q.d} = ${q.q / q.d} ; ${q.q / q.d} × ${q.n} = <b>${q.bonne} ${q.u}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
