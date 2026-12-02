// P1 · Grandeurs et mesures · « L'euro : acheter jusqu'à 20 € »
// (référentiel FWB, 1re primaire, bloc 2.2, p. 29 : utiliser et symboliser l'euro ; problèmes d'achats de 2 articles
// au maximum, prix entiers jusqu'à 20 € ; bloc 2.5, p. 30 : « nombre de… pour… » en situation vécue).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { argent } from '../../dessins-mesures.js';
import { image } from '../../dessins.js';
import { estJuste, propositions, dessin, choixDessin, situation } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Pièces de 1 € et 2 €, billet de 5 €', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Billets, payer juste, la monnaie', emoji: '1f680' },
  { nom: 'Défi', detail: 'Deux achats, assez d\'argent ?, tant de… pour…', emoji: '1f3c6' },
];

// Articles et fourchette de prix réaliste (en €).
const ARTICLES = [['ballon', 'un ballon', 3, 12], ['livre', 'un livre', 5, 15], ['cadeau', 'un jeu', 8, 20], ['pomme', 'un sac de pommes', 2, 5], ['fleur', 'un bouquet de fleurs', 4, 12], ['oeuf', 'une boite d\'œufs', 2, 4]];
const prixDe = (rnd, a, max = 20) => entre(rnd, a[2], Math.min(a[3], max));
const somme = (v) => v.reduce((s, x) => s + x, 0);
const etiquette = (o, p) => `<span class="article">${image(o)}<b>${p} €</b></span>`;
// Une façon de payer p € avec des pièces et des billets (du plus grand au plus petit), éventuellement « autrement ».
function payer(p, rnd, varier = false) {
  const v = [];
  for (const x of [20, 10, 5, 2, 1]) while (p - somme(v) >= x) { if (varier && x >= 2 && rnd() < 0.4 && x !== 1) { v.push(...(x === 2 ? [1, 1] : x === 5 ? [2, 2, 1] : x === 10 ? [5, 5] : [10, 10])); continue; } v.push(x); }
  return v.sort((a, b) => b - a);
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['compter', 'compter', 'pour', 'probleme'], ['compter', 'payer', 'reste', 'probleme'], ['deux', 'assez', 'pour', 'reste', 'payer', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'compter') {
      const pieces = niveau === 0 ? [5, 2, 2, 1, 1, 1] : [20, 10, 5, 5, 2, 2, 1, 1];
      const v = melanger([...pieces], rnd).slice(0, entre(rnd, 2, niveau === 0 ? 4 : 4)).sort((a, b) => b - a);
      if (somme(v) > 20) return null;
      return { type, v, id: `c-${v.join('.')}`, enonce: `Combien d'euros y a-t-il ?${dessin(argent(v))}`, saisie: true, bonne: String(somme(v)) };
    }
    if (type === 'payer') {
      const art = choisir(rnd, ARTICLES), [o, nom] = art, p = prixDe(rnd, art);
      const bon = payer(p, rnd, true);
      const faux = [payer(p + choisir(rnd, [1, 2]), rnd), payer(Math.max(1, p - choisir(rnd, [1, 2])), rnd)].filter((x) => somme(x) !== p && somme(x) <= 20);
      if (faux.length < 2 || somme(faux[0]) === somme(faux[1])) return null;
      return { type, p, id: `p-${p}-${o}`, enonce: `${nom[0].toUpperCase() + nom.slice(1)} coute ${p} €. Avec quel argent paies-tu juste ?${dessin(etiquette(o, p))}`, choix: melanger([bon, ...faux].map((v) => choixDessin(somme(v), argent(v))), rnd), bonne: String(p), bonneTexte: `l'argent qui fait ${p} €` };
    }
    if (type === 'reste') {
      const qui = prenom(rnd), art = choisir(rnd, ARTICLES), [o, nom] = art, a = choisir(rnd, niveau === 1 ? [5, 10] : [10, 20]), p = prixDe(rnd, art, a - 1);
      if (p >= a) return null;
      return probleme({ id: `r-${a}-${p}-${o}`, histoire: `${qui} a ${a} €. ${il(qui) === 'elle' ? 'Elle' : 'Il'} achète ${nom} à ${p} €.${dessin(argent(payer(a, rnd)), etiquette(o, p))}`, question: `Combien d'euros reste-t-il à ${qui} ?`, calcul: `${a} − ${p}`, bonne: String(a - p), cherche: `ce qui reste quand on enlève ${p} € à ${a} €.`, etapes: [`${a} − ${p} = ${a - p}`], phrase: `Il reste ${a - p} € à ${qui}.`, a, p });
    }
    if (type === 'deux') {
      const [a1, a2] = melanger([...ARTICLES], rnd).slice(0, 2), [o1, n1] = a1, [o2, n2] = a2, p1 = prixDe(rnd, a1), p2 = prixDe(rnd, a2);
      if (p1 + p2 > 20) return null;
      const qui = prenom(rnd);
      return probleme({ id: `d-${p1}-${p2}-${o1}-${o2}`, histoire: `${qui} achète ${n1} à ${p1} € et ${n2} à ${p2} €.${dessin(etiquette(o1, p1), etiquette(o2, p2))}`, question: `Combien ${qui} paie-t-${il(qui)} en tout ?`, calcul: `${p1} + ${p2}`, bonne: String(p1 + p2), cherche: 'le prix des deux achats ensemble.', etapes: [`${p1} + ${p2} = ${p1 + p2}`], phrase: `${qui} paie ${p1 + p2} €.`, p1, p2 });
    }
    if (type === 'assez') {
      const qui = prenom(rnd), art = choisir(rnd, ARTICLES), [o, nom] = art, p = prixDe(rnd, art), a = p + choisir(rnd, [-3, -2, -1, 0, 1, 2, 3]);
      if (a < 1) return null;
      if (p < 2 || p > 20) return null;
      return situation({ id: `as-${a}-${p}-${o}`, histoire: `${qui} a ${a} €. ${nom[0].toUpperCase() + nom.slice(1)} coute ${p} €.${dessin(etiquette(o, p))}`, question: `${qui} a-t-${il(qui)} assez d'argent pour l'acheter ?`, choix: ['Oui', 'Non'], bonne: a >= p ? 'Oui' : 'Non', pourquoi: a >= p ? `${a} €, ${a === p ? 'c\'est juste le prix' : `c'est plus que ${p} €`} : oui, ${qui} peut l'acheter.` : `${a} €, c'est moins que ${p} € : non, il manque ${p - a} €.` });
    }
    if (type === 'pour') {
      const u = niveau === 0 ? choisir(rnd, [1, 2]) : choisir(rnd, [2, 5]), k = entre(rnd, 2, Math.min(niveau === 0 ? 5 : 10, Math.floor(20 / u)));
      const [chose, choses] = choisir(rnd, [['sucette', 'sucettes'], ['carte postale', 'cartes postales'], ['balle', 'balles'], ['crayon', 'crayons']]);
      const une = chose === 'crayon' ? 'Un' : 'Une';
      return probleme({ id: `po-${u}-${k}-${chose}`, histoire: `${une} ${chose} coute ${u} €.`, question: `Combien coutent ${k} ${choses} ?`, calcul: Array(k).fill(u).join(' + '), bonne: String(u * k), cherche: `le prix de ${k} ${choses}, ${u} € pour chaque ${chose}.`, etapes: [`Je compte${u > 1 ? ` par ${u}` : ''}, une fois par ${chose} : ${Array.from({ length: k }, (_, i) => u * (i + 1)).join(', ')}.`], phrase: `${k} ${choses} coutent ${u * k} €.`, u, k });
    }
    // Problèmes : un achat avec un billet (Découverte : 5 € ou 10 €), économies.
    const qui = prenom(rnd);
    if (niveau === 0) {
      const art = choisir(rnd, ARTICLES.filter((x) => x[2] <= 4)), [o, nom] = art, p = prixDe(rnd, art, 4);
      return probleme({ id: `pb-5-${p}-${o}`, histoire: `${qui} paie ${nom} à ${p} € avec un billet de 5 €.${dessin(argent([5]), etiquette(o, p))}`, question: 'Combien d\'euros lui rend-on ?', calcul: `5 − ${p}`, bonne: String(5 - p), cherche: `ce qu'il faut ajouter à ${p} € pour faire 5 €.`, etapes: [`${p} + ${5 - p} = 5`, `5 − ${p} = ${5 - p}`], phrase: `On lui rend ${5 - p} €.`, p });
    }
    const a = entre(rnd, 3, 12), b = entre(rnd, 2, 20 - a);
    if (a + b > 20) return null;
    return probleme({ id: `pb-e-${a}-${b}`, histoire: `Dans sa tirelire, ${qui} a ${a} €. Pour son anniversaire, ${il(qui)} reçoit ${b} €.`, question: `Combien d'euros a-t-${il(qui)} maintenant ?`, calcul: `${a} + ${b}`, bonne: String(a + b), cherche: `${a} € et encore ${b} €.`, etapes: [`${a} + ${b} = ${a + b}`], phrase: `${qui} a maintenant ${a + b} €.`, a, b });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'compter') return `<p>Je commence par le plus grand : ${q.v.map((x) => `${x} €`).join(' + ')} = <b>${somme(q.v)} €</b>.</p>`;
  return `<p>J'additionne l'argent de chaque dessin. Seul celui qui fait <b>${q.p} €</b> paie juste.</p>${dessin(...q.choix.filter((c) => c.v === String(q.p)).map((c) => c.html))}`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : q.type === 'compter' ? `Il y a ${somme(q.v)} €.` : `Ça fait bien ${q.p} €.`);
