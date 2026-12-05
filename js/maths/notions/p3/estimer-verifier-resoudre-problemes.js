// P3 · Nombres et calculs · « Estimer, vérifier, résoudre des problèmes »
// (référentiel FWB, 3e primaire, bloc 3.2, p. 61-62 : estimer un résultat (ordre de grandeur), juger de la
// plausibilité, vérifier à la calculatrice ou par l'opération réciproque ; résoudre des problèmes (schéma, calcul,
// réponse communiquée) ; imaginer un énoncé à partir d'un résultat).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, deuxPrenoms, il, probleme, explicationProbleme, elider } from '../../contextes.js';
import { estJuste, esp, situation } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Estimer à la centaine ; plausible ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Vérifier ; problèmes en une étape', emoji: '1f680' },
  { nom: 'Défi', detail: 'Problèmes en deux étapes ; quelle question ?', emoji: '1f3c6' },
];
const arr = (n) => Math.round(n / 100) * 100;
// Deux nombres dont l'arrondi à la centaine n'est jamais ambigu (pas de …50).
function deux(rnd, plus) {
  const a = entre(rnd, 210, 690), b = entre(rnd, 110, plus ? 990 - a : a - 110);
  return a % 100 === 50 || b % 100 === 50 || b < 101 ? null : [a, b];
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['estimer', 'plausible', 'estimer', 'probleme'], ['verifier', 'probleme', 'plausible', 'estimer', 'probleme'], ['probleme2', 'question', 'probleme2', 'verifier', 'plausible']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'estimer') {
      const plus = rnd() < 0.6, p = deux(rnd, plus); if (!p) return null;
      const [a, b] = p, e = plus ? arr(a) + arr(b) : arr(a) - arr(b), op = plus ? '+' : '−';
      if (arr(plus ? a + b : a - b) !== e) return null; // sinon, le résultat exact serait plus près d'une autre centaine
      return { type, a, b, plus, e, id: `e-${a}-${op}-${b}`, enonce: `Sans calculer exactement, le résultat est à peu près…${grand(`${a} ${op} ${b}`)}`, choix: [...new Set([e, e + 100, e - 100, e + 200, e - 200].filter((x) => x > 0 && x <= 1000))].slice(0, 4).sort((x, y) => x - y).map(esp), bonne: esp(e) };
    }
    if (type === 'plausible') {
      const plus = rnd() < 0.5, p = deux(rnd, plus); if (!p) return null;
      const [a, b] = p, vrai = plus ? a + b : a - b, ok = rnd() < 0.5, r = ok ? vrai : choisir(rnd, [vrai + 300, vrai > 400 ? vrai - 300 : vrai + 400, plus ? a * 10 : vrai * 10].filter((x) => x <= 1000 && x !== vrai)) ?? vrai + 300;
      const op = plus ? '+' : '−', e = plus ? arr(a) + arr(b) : arr(a) - arr(b);
      return situation({ id: `p-${a}-${op}-${b}-${r}`, question: `Hugo a calculé : ${a} ${op} ${b} = ${esp(r)}. Est-ce possible ?`, choix: ['Oui, c\'est possible', 'Non, c\'est impossible'], bonne: Math.abs(r - e) < 150 ? 'Oui, c\'est possible' : 'Non, c\'est impossible', pourquoi: `J'estime : ${arr(a)} ${op} ${arr(b)} = ${esp(e)}. ${Math.abs(r - e) < 150 ? `${esp(r)} est proche de ${esp(e)} : c'est possible (le calcul exact donne ${esp(vrai)}).` : `${esp(r)} est trop loin de ${esp(e)} : c'est impossible.`}` });
    }
    if (type === 'verifier') {
      const sorte = choisir(rnd, ['−', ':', '+']);
      if (sorte === ':') { const d = choisir(rnd, [3, 4, 5, 6]), q = entre(rnd, 3, 10), n = d * q; if (q === d) return null; return { type, sorte, id: `v-d-${n}-${d}`, enonce: `${n} : ${d} = ${q}. Quel calcul permet de vérifier ?`, choix: melanger([`${q} × ${d} = ${n}`, `${q} + ${d} = ${q + d}`, `${n} − ${d} = ${n - d}`], rnd), bonne: `${q} × ${d} = ${n}`, n, d, q }; }
      const p = deux(rnd, sorte === '+'); if (!p) return null;
      const [a, b] = p;
      // Les propositions sont des calculs à faire (sans résultat) : un seul est l'opération inverse.
      if (sorte === '+') return { type, sorte, a, b, id: `v-a-${a}-${b}`, enonce: `${a} + ${b} = ${a + b}. Quel calcul permet de vérifier ?`, choix: melanger([`${a + b} − ${b}`, `${a + b} + ${b}`, `${a} + ${b} + ${b}`], rnd), bonne: `${a + b} − ${b}`, attendu: a };
      return { type, sorte, a, b, id: `v-s-${a}-${b}`, enonce: `${a} − ${b} = ${a - b}. Quel calcul permet de vérifier ?`, choix: melanger([`${a - b} + ${b}`, `${a} + ${b}`, `${a} − ${a - b} − ${b}`], rnd), bonne: `${a - b} + ${b}`, attendu: a };
    }
    if (type === 'question') {
      const [p1, p2] = deuxPrenoms(rnd), a = entre(rnd, 120, 480), b = entre(rnd, 110, 400), filles = il(p1) === 'elle' && il(p2) === 'elle';
      if (a === b) return null;
      const bonnes = [[`${a} + ${b}`, `Combien de pages ont-${filles ? 'elles' : 'ils'} lues à ${filles ? 'elles' : 'eux'} deux ?`], [`${Math.max(a, b)} − ${Math.min(a, b)}`, `Combien de pages ${a > b ? p1 : p2} a-t-${il(a > b ? p1 : p2)} lues de plus que ${a > b ? p2 : p1} ?`]];
      const [calc, bonne] = choisir(rnd, bonnes), autre = bonnes.find((x) => x[1] !== bonne)[1];
      return situation({ id: `q-${a}-${b}-${calc}`, histoire: `${p1} a lu ${a} pages. ${p2} a lu ${b} pages.`, question: `Quelle question va avec le calcul ${calc} ?`, choix: melanger([elider(bonne), elider(autre), `Combien de livres ont-${filles ? 'elles' : 'ils'} lus ?`], rnd), bonne: elider(bonne), pourquoi: calc.includes('+') ? `${calc} : on assemble les pages des deux enfants.` : `${calc} : on cherche l'écart entre les deux.` });
    }
    const qui = prenom(rnd);
    if (type === 'probleme2') {
      const prix = entre(rnd, 120, 380), deja = entre(rnd, 60, prix - 40), gagne = entre(rnd, 10, Math.min(prix - deja - 5, 90));
      return probleme({ id: `pb2-${prix}-${deja}-${gagne}`, histoire: `${qui} veut une console à ${prix} €. ${il(qui) === 'elle' ? 'Elle' : 'Il'} a ${deja} € dans sa tirelire, et sa grand-mère lui donne ${gagne} €.`, question: 'Combien d\'euros lui manque-t-il encore ?', calcul: `${prix} − (${deja} + ${gagne})`, bonne: String(prix - deja - gagne),
        cherche: `d'abord ce que ${qui} a en tout, puis ce qui manque pour arriver à ${prix} €.`, etapes: [`${deja} + ${gagne} = ${deja + gagne} € en tout`, `${prix} − ${deja + gagne} = ${prix - deja - gagne}`, `Je vérifie : ${deja + gagne} + ${prix - deja - gagne} = ${prix}`], phrase: `Il manque encore ${prix - deja - gagne} € à ${qui}.` });
    }
    // probleme en une étape
    const plus = rnd() < 0.5, p = deux(rnd, plus); if (!p) return null;
    const [a, b] = p;
    return plus
      ? probleme({ id: `pb-a-${a}-${b}`, histoire: `Une bibliothèque a ${a} livres pour les enfants et ${b} livres pour les adultes.`, question: 'Combien de livres a-t-elle en tout ?', calcul: `${a} + ${b}`, bonne: String(a + b),
        cherche: `le tout : ${a} + ${b}. J'estime d'abord : ${arr(a)} + ${arr(b)} = ${esp(arr(a) + arr(b))}.`, etapes: [`${a} + ${b} = ${esp(a + b)}`, `${esp(a + b)} est proche de ${esp(arr(a) + arr(b))} : c'est plausible`], phrase: `La bibliothèque a ${esp(a + b)} livres.` })
      : probleme({ id: `pb-s-${a}-${b}`, histoire: `Un train part avec ${a} voyageurs. À la première gare, ${b} voyageurs descendent.`, question: 'Combien de voyageurs reste-t-il dans le train ?', calcul: `${a} − ${b}`, bonne: String(a - b),
        cherche: `${a} − ${b}. J'estime d'abord : ${arr(a)} − ${arr(b)} = ${arr(a) - arr(b)}.`, etapes: [`${a} − ${b} = ${a - b}`, `Je vérifie : ${a - b} + ${b} = ${a}`], phrase: `Il reste ${a - b} voyageurs dans le train.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'estimer') return `<p>J'arrondis à la centaine : ${q.a} → ${arr(q.a)} et ${q.b} → ${arr(q.b)}. ${arr(q.a)} ${q.plus ? '+' : '−'} ${arr(q.b)} = <b>${esp(q.e)}</b>. (Le calcul exact donne ${esp(q.plus ? q.a + q.b : q.a - q.b)}.)</p>`;
  return `<p>${q.sorte === ':' ? 'Une division se vérifie par une multiplication' : q.sorte === '+' ? 'Une addition se vérifie par une soustraction' : 'Une soustraction se vérifie par une addition'} : l'opération inverse doit redonner le nombre du départ. <b>${q.bonne}</b>${q.attendu !== undefined ? ` = ${q.attendu}` : ''}.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
