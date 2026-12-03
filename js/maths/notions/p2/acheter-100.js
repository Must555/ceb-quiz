// P2 · Grandeurs et mesures · « Acheter jusqu'à 100 € »
// (référentiel FWB, 2e primaire, bloc 2.2, p. 41 : utiliser l'euro ; résoudre des problèmes d'achats — 3 articles au
// plus, prix entiers jusqu'à 100 € ; bloc 2.5, p. 42 : déterminer une quantité « nombre de … pour … »).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { argent } from '../../dessins-mesures.js';
import { estJuste as estJusteBase, dessin, situation } from './commun.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Compter l\'argent, le prix de 2 articles', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'La monnaie, assez d\'argent ?', emoji: '1f680' },
  { nom: 'Défi', detail: '3 articles, « 2 € pour 1 »', emoji: '1f3c6' },
];
export function estJuste(q, r) {
  if (q.choix) return estJusteBase(q, r);
  const m = String(r ?? '').trim().match(/^(\d+)\s*(€|euros?)$/i);
  return m ? Number(m[1]) === Number(q.bonne) : estJusteBase(q, r);
}
const ARTICLES = [['un livre', 12], ['un ballon', 15], ['une trousse', 8], ['un jeu de cartes', 6], ['une peluche', 23], ['un puzzle', 18], ['une boite de crayons', 9], ['un cahier', 3], ['une lampe de poche', 14], ['un sac à dos', 35], ['une voiture téléguidée', 42], ['un tablier de peinture', 11]];
// Décompose une somme en billets (50, 20, 10, 5) et pièces (2, 1).
const enArgent = (v) => { const l = []; for (const b of [50, 20, 10, 5, 2, 1]) while (v >= b) { l.push(b); v -= b; } return l; };
const Il = (p) => (il(p) === 'elle' ? 'Elle' : 'Il');

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['compter', 'total', 'compter', 'probleme'], ['rendu', 'assez', 'total', 'compter', 'probleme'], ['total3', 'pour', 'rendu', 'assez', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), qui = prenom(rnd);
    if (type === 'compter') { const v = entre(rnd, niveau ? 21 : 8, niveau ? 100 : 40), l = enArgent(v); if (l.length > 7) return null; return { type, v, l, id: `c-${v}`, enonce: `Combien d'euros y a-t-il ?${dessin(argent(melanger([...l], rnd)))}`, saisie: true, bonne: String(v) }; }
    if (type === 'total' || type === 'total3') {
      const k = type === 'total3' ? 3 : 2, art = melanger([...ARTICLES], rnd).slice(0, k), t = art.reduce((s, a) => s + a[1], 0);
      if (t > 100) return null;
      const liste = art.map((a) => `${a[0]} à ${a[1]} €`);
      return { ...probleme({ id: `t-${art.map((a) => a[0]).join('.')}`, histoire: `${qui} achète ${liste.slice(0, -1).join(', ')} et ${liste.at(-1)}.`, question: `Combien ${qui} paie-t-${il(qui)} ?`, calcul: art.map((a) => a[1]).join(' + '), bonne: String(t), cherche: 'le prix total : j\'additionne les prix.', etapes: [`${art.map((a) => a[1]).join(' + ')} = ${t}`], phrase: `${qui} paie ${t} €.` }), genre: type };
    }
    if (type === 'rendu') { const [o, p] = choisir(rnd, ARTICLES), b = [10, 20, 50, 100].find((x) => x > p + 1); return { ...probleme({ id: `r-${o}-${b}`, histoire: `${qui} achète ${o} à ${p} €. ${Il(qui)} paie avec un billet de ${b} €.`, question: 'Combien d\'euros lui rend-on ?', calcul: `${b} − ${p}`, bonne: String(b - p), cherche: 'la monnaie : la différence entre ce que je donne et le prix.', etapes: [`${b} − ${p} = ${b - p}`], phrase: `On lui rend ${b - p} €.` }), genre: type }; }
    if (type === 'assez') { const [o, p] = choisir(rnd, ARTICLES), a = p + choisir(rnd, [-5, -3, -2, 0, 2, 5]); if (a < 1) return null; return situation({ id: `a-${o}-${a}`, histoire: `${qui} a ${a} € dans son porte-monnaie. ${o[0].toUpperCase() + o.slice(1)} coute ${p} €.`, question: `${qui} a-t-${il(qui)} assez d'argent pour l'acheter ?`, choix: ['Oui', 'Non'], bonne: a >= p ? 'Oui' : 'Non', pourquoi: a > p ? `${a} € est plus que ${p} € : oui, et il restera ${a - p} €.` : a === p ? `${a} € = ${p} € : oui, tout juste.` : `${a} € est moins que ${p} € : non, il manque ${p - a} €.` }); }
    if (type === 'pour') { const [un, o, pl, p] = choisir(rnd, [['Un', 'cahier', 'cahiers', 2], ['Un', 'crayon', 'crayons', 1], ['Une', 'carte postale', 'cartes postales', 2], ['Un', 'ballon de baudruche', 'ballons de baudruche', 1], ['Un', 'autocollant', 'autocollants', 2], ['Un', 'stylo', 'stylos', 3], ['Un', 'croissant', 'croissants', 1]]), n = entre(rnd, 3, 9); return { ...probleme({ id: `p-${o}-${n}`, histoire: `${un} ${o} coute ${p} €. ${qui} en achète ${n}.`, question: `Combien ${qui} paie-t-${il(qui)} ?`, calcul: `${n} × ${p}`, bonne: String(n * p), cherche: `le prix de ${n} ${pl} : ${p} € pour 1, donc ${n} fois ${p} €.`, etapes: [`${Array(n).fill(p).join(' + ')} = ${n * p}`, `${n} × ${p} = ${n * p}`], phrase: `${qui} paie ${n * p} €.` }), genre: type }; }
    // Problèmes : ce qui manque pour acheter
    const [o, p] = choisir(rnd, ARTICLES.filter((a) => a[1] > 10)), a = entre(rnd, 3, p - 2);
    return probleme({ id: `pb-${o}-${a}`, histoire: `${qui} veut acheter ${o} à ${p} €. ${Il(qui)} a déjà ${a} €.`, question: 'Combien d\'euros lui manque-t-il ?', calcul: `${p} − ${a}`, bonne: String(p - a), cherche: 'ce qui manque jusqu\'au prix.', etapes: [`${p} − ${a} = ${p - a}`, `Je vérifie : ${a} + ${p - a} = ${p}.`], phrase: `Il lui manque ${p - a} €.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  return `<p>J'additionne les billets, puis les pièces : ${q.l.join(' + ')} = <b>${q.v} €</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
