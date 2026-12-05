// P6 · Nombres et calculs · « Régularités des tables et suites de nombres »
// (référentiel FWB, 6e primaire, bloc 3.1, p. 104 : exprimer les régularités des tables de multiplication jusqu'à 100 ;
// déterminer la régularité d'une suite de nombres et compléter une suite). Les multiples et diviseurs ne sont pas un
// attendu de 6e : on dit « est dans la table de ». Les suites décimales sont gardées en millièmes entiers.
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { dec } from '../p5/decimaux-millieme.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Tables de 2, 5, 9, 10 ; suites qui avancent', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Tables de 3, 4, 6, 8 ; suites avec des décimaux', emoji: '1f680' },
  { nom: 'Défi', detail: 'L\'intrus, la règle, le nombre caché, problèmes', emoji: '1f3c6' },
];
const somme = (n) => String(n).split('').reduce((s, c) => s + Number(c), 0);
const dans = (n, d) => n % d === 0 && n / d >= 1 && n / d <= 10; // la table de d : d × 1 à d × 10
// La régularité qui permet de répondre, en mots, pour un nombre n et une table d.
function pourquoi(n, d) {
  const oui = dans(n, d);
  if (d === 2) return `${n} finit par ${n % 10} : ${oui ? 'il est pair' : 'il n\'est pas pair'}.`;
  if (d === 5) return `Les résultats de la table de 5 finissent par 0 ou 5 ; ${n} finit par ${n % 10}.`;
  if (d === 10) return `Les résultats de la table de 10 finissent par 0 ; ${n} finit par ${n % 10}.`;
  if (d === 9) return `Dans la table de 9, la somme des chiffres fait 9 ; ${String(n).split('').join(' + ')} = ${somme(n)}.`;
  if (d === 3) return `Dans la table de 3, la somme des chiffres fait 3, 6 ou 9 ; ${String(n).split('').join(' + ')} = ${somme(n)}.`;
  if (d === 8) return `Les résultats de la table de 8 finissent par 8, 6, 4, 2 ou 0, et ce sont les doubles de la table de 4 : la moitié de ${n}${n % 2 ? ' n\'est pas un nombre entier' : ` est ${n / 2}, ${dans(n / 2, 4) ? '' : 'pas '}dans la table de 4`}.`;
  if (d === 6) return `La table de 6 donne les doubles de la table de 3 : la moitié de ${n}${n % 2 ? ' n\'est pas un nombre entier' : ` est ${n / 2}, ${dans(n / 2, 3) ? '' : 'pas '}dans la table de 3`}.`;
  return `La table de 4 donne les doubles de la table de 2 : la moitié de ${n}${n % 2 ? ' n\'est pas un nombre entier' : ` est ${n / 2}, ${(n / 2) % 2 === 0 ? '' : 'pas '}un nombre pair`}.`;
}
// Vérités et faussetés sur les tables (pour « quelle phrase est vraie ? »).
const PHRASES = {
  2: [['Tous les résultats sont pairs.', 'Tous les résultats finissent par 0 ou 5.'], ['Les résultats finissent par 0, 2, 4, 6 ou 8.', 'Les résultats finissent tous par 2.']],
  5: [['Les résultats finissent par 0 ou par 5.', 'Les résultats sont tous impairs.'], ['Un résultat sur deux finit par 0.', 'Les résultats finissent par 5 seulement.']],
  9: [['De 9 × 1 à 9 × 10, la somme des chiffres de chaque résultat fait 9.', 'Les résultats sont tous impairs.'], ['De 9 × 1 à 9 × 10, le chiffre des dizaines augmente de 1 et celui des unités diminue de 1.', 'Les résultats finissent tous par 9.']],
  3: [['La somme des chiffres fait 3, 6 ou 9.', 'Les résultats sont tous impairs.']],
  8: [['Les unités reviennent dans l\'ordre 8, 6, 4, 2, 0.', 'Les résultats finissent tous par 8.'], ['Ce sont les doubles de la table de 4.', 'Ce sont les doubles de la table de 3.']],
  6: [['Ce sont les doubles de la table de 3.', 'Ce sont les doubles de la table de 4.']],
  4: [['Ce sont les doubles de la table de 2.', 'Tous les nombres pairs sont dans la table de 4.']],
};
// Suites : [départ, règle] en millièmes ; règle + p, − p ou × k.
function suite(rnd, niveau) {
  const sorte = niveau === 0 ? choisir(rnd, ['+', '+', '×']) : choisir(rnd, ['+', '+', '−', '×']);
  if (sorte === '×') { const k = choisir(rnd, niveau === 0 ? [2, 10] : [2, 3, 10]), a = niveau ? choisir(rnd, [500, 250, 1000 * entre(rnd, 1, 5), 125]) : 1000 * entre(rnd, 1, 5); return { sorte, k, s: [0, 1, 2, 3, 4].map((i) => a * k ** i), regle: `× ${k}` }; }
  const p = niveau === 0 ? 1000 * entre(rnd, 2, 9) : choisir(rnd, [250, 500, 200, 125, 50, 1500, 750]), a = niveau === 0 ? 1000 * entre(rnd, 1, 20) : entre(rnd, 1, 40) * 250;
  const s = [0, 1, 2, 3, 4].map((i) => (sorte === '+' ? a + i * p : a + 4 * p - i * p));
  return { sorte, p, s, regle: `${sorte} ${dec(p)}` };
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['table', 'phrase', 'suite', 'table'], ['table', 'table', 'phrase', 'suite', 'regle', 'unites8'], ['intrus', 'regle', 'trou', 'suite', 'table', 'probleme']][niveau];
  const TABLES = niveau === 0 ? [2, 5, 9, 10] : niveau === 1 ? [3, 4, 6, 8] : [3, 4, 6, 8, 9];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'table') {
      const d = choisir(rnd, TABLES), oui = rnd() < 0.5;
      // Les « non » sont des pièges : pairs pour 4 et 8, même dernier chiffre, etc.
      const n = oui ? d * entre(rnd, 2, 10) : choisir(rnd, Array.from({ length: 10 * d - 10 }, (_, i) => i + 11).filter((x) => !dans(x, d) && (d % 2 || x % 2 === 0 || rnd() < 0.2)));
      if (!n) return null;
      return { type, d, n, id: `t-${d}-${n}`, enonce: `Le nombre <b>${n}</b> est-il dans la table de <b>${d}</b> ?`, choix: ['Oui', 'Non'], bonne: dans(n, d) ? 'Oui' : 'Non' };
    }
    if (type === 'phrase') {
      const d = choisir(rnd, TABLES.filter((x) => PHRASES[x] || x === 10).filter((x) => x !== 10)), [vrai, faux] = choisir(rnd, PHRASES[d]);
      const autre = choisir(rnd, Object.entries(PHRASES).filter(([k]) => Number(k) !== d).flatMap(([, v]) => v.map((x) => x[0])).filter((x) => x !== vrai && x !== faux && !PHRASES[d].some((p) => p[0] === x)));
      // L'autre phrase vient d'une autre table : elle ne doit pas être vraie pour celle-ci.
      if (d === 4 && /pairs/.test(autre)) return null;
      if ((d === 8 || d === 4 || d === 6) && /pairs\.|0, 2, 4, 6 ou 8/.test(autre)) return null;
      if ((d === 6 || d === 9) && /3, 6 ou 9/.test(autre)) return null; // vrai aussi pour ces tables
      if (/0 ou (par )?5/.test(faux) && /0 ou (par )?5/.test(autre)) return null; // deux propositions presque pareilles
      return { type, d, vrai, id: `ph-${d}-${vrai}-${autre}`, enonce: `Quelle phrase est vraie pour la <b>table de ${d}</b> ?`, choix: melanger([vrai, faux, autre], rnd), bonne: vrai };
    }
    if (type === 'unites8') {
      const k = entre(rnd, 6, 10);
      return { type, k, id: `u8-${k}`, enonce: `Dans la table de 8, les unités reviennent dans le même ordre : 8, 16, 24, 32, 40… <b>Par quel chiffre finit 8 × ${k} ?</b>`, saisie: true, bonne: String((8 * k) % 10) };
    }
    if (type === 'intrus') {
      const d = choisir(rnd, TABLES), bons = melanger([2, 3, 4, 5, 6, 7, 8, 9, 10], rnd).slice(0, 3).map((x) => x * d);
      const faux = choisir(rnd, Array.from({ length: 10 * d - 11 }, (_, i) => i + 12).filter((x) => !dans(x, d) && (d % 2 || x % 2 === 0)));
      return { type, d, faux, id: `i-${d}-${[...bons].sort().join('.')}-${faux}`, enonce: `Un de ces nombres <b>n'est pas</b> dans la table de <b>${d}</b>. Lequel ?`, choix: melanger([...bons, faux].map(String), rnd), bonne: String(faux) };
    }
    if (type === 'suite' || type === 'regle' || type === 'trou') {
      const S = suite(rnd, niveau);
      if (S.s.some((x) => x <= 0 || x > 1000000)) return null;
      if (type === 'suite') return { type, ...S, id: `s-${S.s.join('.')}`, enonce: `Quel nombre vient ensuite ?${grand(`${S.s.slice(0, 4).map(dec).join(' ; ')} ; …`)}`, saisie: true, bonne: dec(S.s[4]) };
      if (type === 'trou') { const i = entre(rnd, 1, 3); return { type, ...S, i, id: `tr-${S.s.join('.')}-${i}`, enonce: `Quel nombre manque ?${grand(S.s.map((x, j) => (j === i ? '…' : dec(x))).join(' ; '))}`, saisie: true, bonne: dec(S.s[i]) }; }
      // La règle : le piège « + l'écart entre les deux premiers » pour une suite × 2.
      const autres = S.sorte === '×' ? [`+ ${dec(S.s[1] - S.s[0])}`, `× ${S.k + 1}`] : [choisir(rnd, ['× 2', `${S.sorte === '+' ? '−' : '+'} ${dec(S.p)}`]), `${S.sorte} ${dec(S.p * 2)}`];
      const choix = [...new Set([S.regle, ...autres])];
      if (choix.length < 3) return null;
      return { type, ...S, id: `rg-${S.s.join('.')}`, enonce: `Quelle est la règle de cette suite ?${grand(S.s.map(dec).join(' ; '))}`, choix: melanger(choix, rnd), bonne: S.regle };
    }
    // Problème : une suite dans la vie (plante, tirelire).
    const qui = prenom(rnd);
    if (rnd() < 0.5) {
      const a = entre(rnd, 2, 9), p = choisir(rnd, [500, 250, 1500]), n = entre(rnd, 3, 8);
      return probleme({ id: `pb-p-${a}-${p}-${n}`, histoire: `La plante de ${qui} mesure ${a} cm aujourd'hui. Chaque jour, elle grandit de ${dec(p)} cm.`, question: `Combien mesurera-t-elle dans ${n} jours ?`, calcul: `${a} + (${n} × ${dec(p)})`, bonne: dec(a * 1000 + n * p), cherche: 'la taille de la plante : elle grandit de la même longueur chaque jour.', etapes: [`${n} × ${dec(p)} = ${dec(n * p)} cm`, `${a} + ${dec(n * p)} = ${dec(a * 1000 + n * p)} cm`], phrase: `Dans ${n} jours, la plante mesurera ${dec(a * 1000 + n * p)} cm.` });
    }
    const a = entre(rnd, 5, 30), p = choisir(rnd, [2, 5, 3]), n = entre(rnd, 4, 10);
    return probleme({ id: `pb-t-${a}-${p}-${n}`, histoire: `${qui} a ${a} € dans sa tirelire. Chaque semaine, ${il(qui)} y met ${p} €.`, question: `Combien aura-t-${il(qui)} dans ${n} semaines ?`, calcul: `${a} + (${n} × ${p})`, bonne: String(a + n * p), cherche: 'l\'argent de la tirelire : la même somme s\'ajoute chaque semaine.', etapes: [`${n} × ${p} = ${n * p} €`, `${a} + ${n * p} = ${a + n * p} €`], phrase: `Dans ${n} semaines, ${qui} aura ${a + n * p} €.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'unites8') return lireNombre(r) === Number(q.bonne);
  return lireNombre(r, 3) === lireNombre(q.bonne, 3);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'table') return `<p>${pourquoi(q.n, q.d)} ${q.bonne === 'Oui' ? `Oui : ${q.d} × ${q.n / q.d} = ${q.n}.` : `Non : ${q.n} n'est pas dans la table de ${q.d}.`}</p>`;
  if (q.type === 'intrus') return `<p>${pourquoi(q.faux, q.d)} Les trois autres sont dans la table de ${q.d}. L'intrus est <b>${q.faux}</b>.</p>`;
  if (q.type === 'phrase') return `<p>Je vérifie sur quelques résultats de la table de ${q.d} (${[1, 2, 3, 4, 5, 6].map((k) => k * q.d).join(', ')}…) : <b>${q.vrai}</b></p>`;
  if (q.type === 'unites8') return `<p>Dans la table de 8, les unités sont 8, 6, 4, 2, 0, puis encore 8, 6, 4, 2, 0. 8 × ${q.k} = ${8 * q.k}, donc il finit par <b>${q.bonne}</b>.</p>`;
  const pas = q.sorte === '×' ? `on multiplie par ${q.k}` : q.sorte === '+' ? `on ajoute ${dec(q.p)}` : `on retire ${dec(q.p)}`;
  return `<p>Je regarde comment on passe d'un nombre au suivant, sur plusieurs nombres : ${pas} à chaque fois (règle <b>${q.regle}</b>).</p><p class="suite-l">${q.s.map(dec).join(' ; ')}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
