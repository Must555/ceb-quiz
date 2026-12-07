// P3 · Grandeurs et mesures · « € et centimes : les achats »
// (référentiel FWB, 3e primaire, blocs 2.1-2.2, p. 52-54 : euro et centimes ; résoudre des problèmes d'achats, au
// maximum trois articles, prix en euros et centimes). Montants en centimes entiers ; pas de virgule en P3.
import { entre, choisir, melanger, sansDoublon, grand, choisirType, lireNombre } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { dessin } from './commun.js';
import { monnaie } from '../../dessins-p3.js';
import { eu, lireEuros } from './grandeurs3.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Compter l\'argent, 1 € = 100 c', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le total de 2 ou 3 articles', emoji: '1f680' },
  { nom: 'Défi', detail: 'La monnaie, assez d\'argent ?', emoji: '1f3c6' },
];
// Articles et prix vraisemblables (en dizaines de centimes : [10, 30] = de 1 € à 3 €).
const ARTICLES = [['un cahier', [10, 30]], ['un stylo', [5, 20]], ['une gomme', [3, 10]], ['une latte', [8, 20]], ['un livre', [40, 90]], ['une balle', [10, 30]], ['un jus', [8, 20]], ['une pomme', [3, 8]], ['un sandwich', [25, 45]], ['une carte postale', [5, 15]], ['un taille-crayon', [5, 15]], ['une boite de crayons', [20, 45]]];
const prixDe = (rnd, a) => 10 * entre(rnd, a[1][0], a[1][1]);
const PIECES = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['compter', 'compter', 'payer', 'convertir', 'probleme'], ['total', 'total', 'payer', 'compter', 'convertir', 'probleme'], ['monnaie', 'assez', 'total', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'compter') {
      const n = entre(rnd, 3, niveau ? 6 : 4), liste = Array.from({ length: n }, () => choisir(rnd, niveau ? PIECES.slice(2) : [1000, 500, 200, 100, 50, 20, 10])).sort((a, b) => b - a);
      const t = liste.reduce((a, b) => a + b, 0);
      return { type, liste, t, id: `cp-${liste.join('-')}`, enonce: `Combien d'argent y a-t-il ? Écris avec € et c (par exemple : 3 € 40 c).${dessin(monnaie(liste))}`, saisie: true, bonne: eu(t), c: t };
    }
    if (type === 'payer') { // payer le compte juste : une seule poignée de pièces donne exactement le prix
      const p = 100 * entre(rnd, 1, niveau ? 6 : 3) + 10 * entre(rnd, 1, 9), bonne = [];
      let r = p; for (const x of [200, 100, 50, 20, 10]) while (r >= x) { bonne.push(x); r -= x; }
      const i10 = bonne.indexOf(10), i20 = bonne.indexOf(20), i50 = bonne.indexOf(50);
      const moins = i20 >= 0 ? bonne.map((x, i) => (i === i20 ? 10 : x)) : i50 >= 0 ? bonne.map((x, i) => (i === i50 ? 20 : x)) : bonne.filter((_, i) => i !== i10);
      moins.sort((a, b) => b - a);
      const plus = [...bonne, choisir(rnd, [10, 20, 50])].sort((a, b) => b - a), autre = bonne.map((x) => (x === 100 ? 200 : x)).sort((a, b) => b - a);
      const somme = (l) => l.reduce((a, b) => a + b, 0), txt = (l) => l.map(P).join(' + ');
      const faux = [moins, plus, autre].filter((l) => l.length && somme(l) !== p);
      const pris = [bonne, ...melanger(faux, rnd).slice(0, 2)], choix = [...new Set(pris.map(txt))];
      if (choix.length < 3) return null;
      // Le porte-monnaie contient toutes les pièces des propositions.
      const porte = []; for (const x of [200, 100, 50, 20, 10]) porte.push(...Array(Math.max(...pris.map((l) => l.filter((y) => y === x).length))).fill(x));
      return { type, p, liste: bonne, id: `pa-${p}`, enonce: `Tu dois payer <b>${eu(p)}</b> avec les pièces de ton porte-monnaie, sans qu'on te rende de monnaie. <b>Quelles pièces donnes-tu ?</b>${dessin(monnaie(porte))}`, choix: melanger(choix, rnd), bonne: txt(bonne) };
    }
    if (type === 'convertir') {
      if (rnd() < 0.5) { const e = entre(rnd, 1, 9), c = 10 * entre(rnd, 1, 9); return { type, sens: 'c', e, c, id: `cv-${e}-${c}`, enonce: `Écris en centimes :${grand(`${e} € ${c} c = … c`)}`, saisie: true, bonne: `${e * 100 + c} c`, cv: e * 100 + c }; }
      const t = 100 * entre(rnd, 1, 9) + 10 * entre(rnd, 1, 9);
      return { type, sens: 'e', t, id: `cv2-${t}`, enonce: `Écris en euros et centimes :${grand(`${t} c = …`)}`, choix: melanger([eu(t), `${Math.floor(t / 100)} € ${(t % 100) / 10} c`, `${t} €`].filter((x, i, a) => a.indexOf(x) === i), rnd), bonne: eu(t), cv: t };
    }
    if (type === 'total') {
      const n = niveau === 1 ? choisir(rnd, [2, 3]) : 3, arts = melanger([...ARTICLES], rnd).slice(0, n), prix = arts.map((a) => prixDe(rnd, a));
      const t = prix.reduce((a, b) => a + b, 0);
      if (prix.every((p) => p % 100 === 0)) return null;
      return { type, arts, prix, t, id: `to-${prix.join('-')}`, enonce: `${arts.map((a, i) => `${a[0][0].toUpperCase() + a[0].slice(1)} coute <b>${eu(prix[i])}</b>.`).join(' ')} <b>Combien faut-il payer en tout ?</b> Écris avec € et c.`, saisie: true, bonne: eu(t), c: t };
    }
    if (type === 'monnaie') {
      const art = choisir(rnd, ARTICLES), p = prixDe(rnd, art), billet = choisir(rnd, [500, 1000, 2000].filter((b) => b > p && b <= 4 * p + 500));
      if (p % 100 === 0 || !billet) return null;
      return { type, billet, p, art, id: `mo-${billet}-${p}`, enonce: `${art[0][0].toUpperCase() + art[0].slice(1)} coute <b>${eu(p)}</b>. Je paie avec un billet de <b>${eu(billet)}</b>. <b>Combien me rend-on ?</b> Écris avec € et c.`, saisie: true, bonne: eu(billet - p), c: billet - p };
    }
    if (type === 'assez') {
      const art = choisir(rnd, ARTICLES), p = prixDe(rnd, art), a = 100 * Math.max(1, Math.round(p / 100) + choisir(rnd, [-1, 0, 1])), qui = prenom(rnd);
      if (a === p) return null;
      return { type, a, p, art, qui, id: `as-${a}-${p}`, enonce: `${qui} a <b>${eu(a)}</b>. ${art[0][0].toUpperCase() + art[0].slice(1)} coute <b>${eu(p)}</b>. <b>A-t-${il(qui)} assez d'argent ?</b>`, choix: ['Oui', 'Non'], bonne: p <= a ? 'Oui' : 'Non' };
    }
    return pb(niveau, rnd);
  });
}

function pb(niveau, rnd) {
  const qui = prenom(rnd), [a1, a2] = melanger([...ARTICLES], rnd);
  if (niveau === 0) {
    const e = entre(rnd, 2, 9);
    return probleme({ id: `pb-t-${e}`, histoire: `${qui} a ${e} pièces de 50 c dans sa tirelire.`, question: 'Combien de centimes a-t-' + il(qui) + ' ?', calcul: `${e} × 50`, bonne: String(e * 50), c: e * 50, cherche: 'l\'argent de la tirelire, en centimes.', etapes: [`${e} × 50 = ${e * 50}`], phrase: `${qui} a ${e * 50} c, c'est-à-dire ${eu(e * 50)}.` });
  }
  const p1 = prixDe(rnd, a1), p2 = prixDe(rnd, a2), billet = p1 + p2 < 500 ? 500 : p1 + p2 < 1000 ? 1000 : 2000;
  if (p1 + p2 >= billet || (p1 % 100 === 0 && p2 % 100 === 0)) return null;
  return probleme({ id: `pb-m-${p1}-${p2}`, histoire: `${qui} achète ${a1[0]} à ${eu(p1)} et ${a2[0]} à ${eu(p2)}. ${il(qui) === 'elle' ? 'Elle' : 'Il'} paie avec un billet de ${eu(billet)}.`, question: 'Combien lui rend-on ?', calcul: `${billet} − ${p1} − ${p2}`, implicites: [billet, p1, p2], bonne: String(billet - p1 - p2), c: billet - p1 - p2, cherche: 'la monnaie : le prix du billet moins le total.', etapes: [`Total : ${eu(p1)} + ${eu(p2)} = ${eu(p1 + p2)}`, `${eu(billet)} − ${eu(p1 + p2)} = ${eu(billet - p1 - p2)}`, `${eu(billet - p1 - p2)} = ${billet - p1 - p2} c`], phrase: `On lui rend ${eu(billet - p1 - p2)}, c'est-à-dire ${billet - p1 - p2} c.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'probleme') { const c = lireEuros(r) ?? lireNombre(String(r ?? '').trim().replace(/\s*[a-zé]+\.?$/i, '')); return c !== null && c === q.c; }
  const s = String(r ?? '').trim(), deuxNb = s.match(/^(\d+)\s+(\d{1,2})$/), c = lireEuros(r) ?? (deuxNb ? 100 * Number(deuxNb[1]) + Number(deuxNb[2]) : /^\d+$/.test(s) && q.c < 100 ? Number(s) : null); // « 8 40 » = 8 € 40 c ; « 70 » = 70 c quand il n'y a pas d'euro
  if (q.type === 'convertir') return c === q.cv || (c === null && /^\d+$/.test(String(r ?? '').trim()) && Number(r) === q.cv);
  return c !== null && c === q.c;
}

const P = (x) => (x >= 100 ? eu(x) : `${x} c`);
export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'compter') { const e = q.liste.filter((x) => x >= 100), c = q.liste.filter((x) => x < 100), se = e.reduce((a, b) => a + b, 0), sc = c.reduce((a, b) => a + b, 0); return `<p>J'ajoute d'abord les euros${e.length ? ` : ${e.length > 1 ? `${e.map((x) => x / 100).join(' + ')} = ` : ''}${se / 100} €` : ' : aucun'} ; puis les centimes${c.length ? ` : ${c.length > 1 ? `${c.join(' + ')} = ` : ''}${sc} c` : ' : aucun'}${sc >= 100 ? ` = ${eu(sc)}` : ''}. En tout : <b>${eu(q.t)}</b>.</p>`; }
  if (q.type === 'payer') { const e = q.liste.filter((x) => x >= 100), c = q.liste.filter((x) => x < 100), se = e.reduce((a, b) => a + b, 0), sc = c.reduce((a, b) => a + b, 0); const s = (l, t) => (l.length > 1 ? `${l.map(P).join(' + ')} = ${t}` : t); return `<p>${e.length ? `Les euros : ${s(e, eu(se))}. ` : ''}Les centimes : ${s(c, `${sc} c`)}. Ensemble : <b>${eu(q.p)}</b>, juste le prix.</p>`; }
  if (q.type === 'convertir') return q.sens === 'c' ? `<p>1 € = 100 c, donc ${q.e} € = ${q.e * 100} c ; ${q.e * 100} + ${q.c} = <b>${q.cv} c</b>.</p>` : `<p>100 c = 1 €. Dans ${q.t} c, il y a ${Math.floor(q.t / 100)} fois 100 c et il reste ${q.t % 100} c : <b>${eu(q.t)}</b>.</p>`;
  if (q.type === 'total') { const le = q.prix.map((p) => Math.floor(p / 100)).filter((x) => x), lc = q.prix.map((p) => p % 100).filter((x) => x), se = le.reduce((a, b) => a + b, 0), sc = lc.reduce((a, b) => a + b, 0), liste = (l, t, u) => (l.length > 1 ? `${l.join(' + ')} = ${t} ${u}` : `${t} ${u}`); return `<p>${le.length ? `Les euros : ${liste(le, se, '€')}.` : 'Il n\'y a pas d\'euro entier.'} ${lc.length ? `Les centimes : ${liste(lc, sc, 'c')}${sc >= 100 ? ` = ${eu(sc)}` : ''}.` : 'Il n\'y a pas de centimes.'} Total : <b>${eu(q.t)}</b>.</p>`; }
  if (q.type === 'monnaie') { const haut = Math.ceil(q.p / 100) * 100; return `<p>Je complète jusqu'au billet : ${eu(q.p)} + ${P(haut - q.p)} = ${eu(haut)}${haut < q.billet ? ` ; ${eu(haut)} + ${eu(q.billet - haut)} = ${eu(q.billet)}` : ''}. On me rend <b>${eu(q.billet - q.p)}</b>.</p>`; }
  return q.bonne === 'Oui' ? `<p>${eu(q.p)} est moins que ${eu(q.a)} : <b>oui</b>, il y a assez d'argent.</p>` : `<p>${eu(q.p)} est plus que ${eu(q.a)} : <b>non</b>, il manque ${eu(q.p - q.a)}.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
