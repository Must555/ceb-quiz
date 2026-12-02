// P5 · Nombres et calculs · « Résoudre des problèmes (deux calculs) ; les égalités »
// (référentiel FWB, 5e primaire, bloc 3.2, p. 89-91 : identifier une opération ou une suite d'opérations à partir d'une
// situation ; utiliser l'égalité en termes de résultat et d'équivalence — 12 × 3 = 72 : 2 ; enchainer correctement des
// égalités et corriger les fausses égalités — 64 + 56 = 120 × 3 = 360 ; parenthèses ; deux calculs consécutifs maximum).
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Deux étapes, vrai ou faux', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le bon calcul, les parenthèses', emoji: '1f680' },
  { nom: 'Défi', detail: 'Corriger les fausses égalités', emoji: '1f3c6' },
];
const e = espacer, maj = (s) => s[0].toUpperCase() + s.slice(1);

// Problèmes en deux calculs : chaque modèle donne l'histoire, la question, le calcul (avec parenthèses), les étapes.
function probleme2(rnd, niveau) {
  const qui = prenom(rnd), sorte = choisir(rnd, ['equipes', 'achats', 'caisses', 'lecture', 'cinema']);
  if (sorte === 'equipes') {
    const c = entre(rnd, 4, 8), autres = c * entre(rnd, 8, 15), b = entre(rnd, 12, 45), a = autres + b;
    return probleme({ id: `pb-e-${a}-${b}-${c}`, histoire: `L'école compte ${a} élèves. ${b} élèves sont à la piscine ; les autres jouent dans la cour, en équipes de ${c}.`, question: 'Combien d\'équipes y a-t-il dans la cour ?', calcul: `(${a} − ${b}) : ${c}`, bonne: String(autres / c), cherche: `d'abord le nombre d'élèves dans la cour, puis le nombre d'équipes de ${c}.`, etapes: [`${a} − ${b} = ${autres} élèves dans la cour`, `${autres} : ${c} = ${autres / c} équipes`], phrase: `Il y a ${autres / c} équipes dans la cour.` });
  }
  if (sorte === 'achats') {
    const n = entre(rnd, 3, 9), p = entre(rnd, 2, 9), s = entre(rnd, 12, 35);
    return probleme({ id: `pb-a-${n}-${p}-${s}`, histoire: `${qui} achète ${n} cahiers à ${p} € chacun et un cartable à ${s} €.`, question: `Combien paie-t-${il(qui)} en tout, en euros ?`, calcul: `${n} × ${p} + ${s}`, bonne: String(n * p + s), cherche: 'd\'abord le prix des cahiers, puis le total avec le cartable.', etapes: [`${n} × ${p} = ${n * p} € pour les cahiers`, `${n * p} + ${s} = ${n * p + s} €`], phrase: `${maj(il(qui))} paie ${n * p + s} €.` });
  }
  if (sorte === 'caisses') {
    const c = choisir(rnd, [5, 6, 8, 10, 12, 15]), t = c * entre(rnd, 12, 40), a = entre(rnd, Math.ceil(t * 0.3), Math.floor(t * 0.7)), b = t - a;
    return probleme({ id: `pb-c-${a}-${b}-${c}`, histoire: `Un fermier récolte ${a} kg de pommes et ${b} kg de poires. Il range tous ces fruits dans des caisses de ${c} kg.`, question: 'Combien de caisses remplit-il ?', calcul: `(${a} + ${b}) : ${c}`, bonne: String(t / c), cherche: 'd\'abord le poids total des fruits, puis le nombre de caisses.', etapes: [`${a} + ${b} = ${t} kg de fruits`, `${t} : ${c} = ${t / c} caisses`], phrase: `Il remplit ${t / c} caisses.` });
  }
  if (sorte === 'lecture') {
    const b = entre(rnd, 8, 25), c = entre(rnd, 3, 7), a = b * c + entre(rnd, 20, 150);
    return probleme({ id: `pb-l-${a}-${b}-${c}`, histoire: `Un livre a ${a} pages. ${qui} en lit ${b} par jour pendant ${c} jours.`, question: `Combien de pages lui reste-t-il à lire ?`, calcul: `${a} − ${b} × ${c}`, bonne: String(a - b * c), cherche: 'd\'abord le nombre de pages déjà lues, puis ce qui reste.', etapes: [`${b} × ${c} = ${b * c} pages lues`, `${a} − ${b * c} = ${a - b * c} pages`], phrase: `Il lui reste ${a - b * c} pages à lire.` });
  }
  const n = entre(rnd, 3, 6), p = entre(rnd, 6, 12), billet = choisir(rnd, [50, 100].filter((x) => x > n * p));
  if (!billet) return null;
  return probleme({ id: `pb-ci-${n}-${p}-${billet}`, histoire: `${qui} achète ${n} places de cinéma à ${p} € pour sa famille. ${maj(il(qui))} paie avec un billet de ${billet} €.`, question: 'Combien lui rend-on, en euros ?', calcul: `${billet} − ${n} × ${p}`, bonne: String(billet - n * p), cherche: 'd\'abord le prix des places, puis la monnaie rendue.', etapes: [`${n} × ${p} = ${n * p} €`, `${billet} − ${n * p} = ${billet - n * p} €`], phrase: `On lui rend ${billet - n * p} €.` });
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['probleme', 'probleme', 'egalite', 'parentheses'], ['probleme', 'quel-calcul', 'egalite', 'parentheses', 'question'], ['probleme', 'corriger', 'quel-calcul', 'egalite', 'question']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'probleme') return probleme2(rnd, niveau);
    if (type === 'egalite') { // 12 × 3 = 72 : 2 ? (vrai, ou faux de peu)
      const a = entre(rnd, 3, 12), b = entre(rnd, 3, 9), v = a * b, d = choisir(rnd, [2, 3, 4]), vrai = rnd() < 0.5, droite = vrai ? v * d : v * d + d;
      return situation({ id: `g-${a}-${b}-${d}-${vrai}`, question: `Vrai ou faux ? ${a} × ${b} = ${droite} : ${d}`, choix: ['Vrai', 'Faux'], bonne: vrai ? 'Vrai' : 'Faux', pourquoi: `${a} × ${b} = ${v} et ${droite} : ${d} = ${vrai ? v : v + 1}. ${vrai ? 'Les deux côtés valent autant : l\'égalité est vraie.' : `${v} ≠ ${v + 1} : l'égalité est fausse.`}` });
    }
    if (type === 'parentheses') {
      const a = entre(rnd, 12, 60), b = entre(rnd, 5, 30), c = entre(rnd, 2, 6), sorte = choisir(rnd, ['plus', 'moins']);
      if (sorte === 'moins' && a <= b) return null;
      const dans = sorte === 'plus' ? a + b : a - b, calc = `(${a} ${sorte === 'plus' ? '+' : '−'} ${b}) × ${c}`;
      return { type, calc, dans, c, id: `p-${calc}`, enonce: `Calcule : d'abord ce qui est entre parenthèses.${grand(`${calc} = …`)}`, saisie: true, bonne: e(dans * c) };
    }
    if (type === 'quel-calcul') { // quel calcul résout ce problème ?
      const p = probleme2(rnd, niveau);
      if (!p) return null;
      const faux = melanger(fauxCalculs(p.calcul), rnd).slice(0, 2);
      if (faux.length < 2) return null;
      return situation({ id: `q-${p.id}`, histoire: p.enonce.replace(/<b>.*<\/b>/, '').replace(/<[^>]+>/g, '').trim(), question: `${p.enonce.match(/<b>(.*)<\/b>/)[1]} Quel calcul faut-il faire ?`, choix: melanger([p.calcul, ...faux], rnd), bonne: p.calcul, pourquoi: `Je cherche ${p.cherche} ${p.etapes.join(' ; ')}.`, sorte: 'calcul' });
    }
    if (type === 'corriger') { // 64 + 56 = 120 × 3 = 360
      const a = entre(rnd, 21, 79), b = entre(rnd, 11, 59), c = entre(rnd, 2, 5), s = a + b, op = choisir(rnd, ['×', '−']), d = op === '×' ? c : entre(rnd, 5, s - 5), r = op === '×' ? s * c : s - d;
      const bon = `(${a} + ${b}) ${op} ${d} = ${r}`, faux1 = `${a} + ${b} = ${s} ${op} ${d} = ${r}`, faux2 = op === '×' ? `${a} + ${b} × ${d} = ${r}` : `${a} + ${b} = ${r}`;
      return situation({ id: `c-${a}-${b}-${op}-${d}`, histoire: `${prenom(rnd)} a écrit : ${a} + ${b} = ${s} ${op} ${d} = ${r}. C'est faux : ${a} + ${b} ne vaut pas ${r}.`, question: 'Quelle écriture est juste ?', choix: melanger([bon, faux1, faux2], rnd), bonne: bon, pourquoi: `Le signe = veut dire « vaut autant que ». J'écris (${a} + ${b}) ${op} ${d} = ${r} : les parenthèses disent de calculer ${a} + ${b} en premier. On peut aussi écrire deux égalités : ${a} + ${b} = ${s}, puis ${s} ${op} ${d} = ${r}.` });
    }
    // Quelle question va avec ce calcul ? (rédiger à partir d'un calcul)
    const qui = prenom(rnd), n = entre(rnd, 3, 6), p = entre(rnd, 12, 30), deja2 = entre(rnd, 5, 15), calc = `${n} × ${p} + ${deja2}`;
    const choix = [`Combien de biscuits ${qui} a-t-${il(qui)} en tout ?`, `Combien de biscuits ${qui} a-t-${il(qui)} achetés ?`, `Combien de paquets ${qui} achète-t-${il(qui)} ?`];
    return situation({ id: `u-${n}-${p}-${deja2}`, histoire: `${qui} avait ${deja2} biscuits. ${maj(il(qui))} achète ${n} paquets de ${p} biscuits.`, question: `On a calculé ${calc} = ${n * p + deja2}. À quelle question ce calcul répond-il ?`, choix: melanger([...choix], rnd), bonne: choix[0], pourquoi: `${n} × ${p} = ${n * p} biscuits achetés ; + ${deja2} biscuits qu'${il(qui)} avait déjà : c'est le total. Le calcul répond à « ${choix[0]} »` });
  });
}
// Calculs faux mais tentants : une seule étape, mauvaise opération, mauvais ordre.
function fauxCalculs(c) {
  const out = new Set();
  let m;
  if ((m = c.match(/^\((\d+) ([−+]) (\d+)\) : (\d+)$/))) { out.add(`${m[1]} ${m[2]} ${m[3]} : ${m[4]}`.replace(/ : /, ' : ')); out.add(`(${m[1]} ${m[2] === '−' ? '+' : '−'} ${m[3]}) : ${m[4]}`); out.add(`(${m[1]} ${m[2]} ${m[3]}) × ${m[4]}`); }
  if ((m = c.match(/^(\d+) × (\d+) \+ (\d+)$/))) { out.add(`${m[1]} + ${m[2]} + ${m[3]}`); out.add(`${m[1]} × (${m[2]} + ${m[3]})`); out.add(`${m[1]} × ${m[2]}`); }
  if ((m = c.match(/^(\d+) − (\d+) × (\d+)$/))) { out.add(`${m[1]} − ${m[2]} − ${m[3]}`); out.add(`(${m[1]} − ${m[2]}) × ${m[3]}`); out.add(`${m[2]} × ${m[3]}`); }
  out.delete(c);
  // Seulement des calculs faisables en 5e (pas de résultat négatif) et qui ne donnent pas, par hasard, la bonne réponse.
  const val = (x) => Function(`return ${x.replace(/×/g, '*').replace(/:/g, '/').replace(/−/g, '-')}`)();
  return [...out].filter((x) => val(x) >= 0 && val(x) !== val(c));
}

export function estJuste(q, r) { return q.choix ? String(r) === String(q.bonne) : lireNombre(r) === lireNombre(q.bonne); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  return `<p>D'abord les parenthèses : ${q.calc.match(/\((.*)\)/)[1]} = ${q.dans}. Puis ${q.dans} × ${q.c} = <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
