// P5 · Grandeurs et mesures · « Achats : remises, « à partir de », « jusqu'à 70 % » »
// (référentiel FWB, 5e primaire, bloc 2.2, p. 84 : euros et centimes, « 1 + 1 gratuit », « le deuxième à moitié prix »,
// « prix à partir de… », « jusqu'à 70 % de remise », bénéfice et perte ; bloc 2.4, p. 86 : 10 %, 20 %, 25 %, 50 %).
// Les prix sont gardés en centimes. On ne calcule que des remises de 10, 20, 25 ou 50 % (programme de 5e).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { euros, egalEuros } from './grandeurs5.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Remises de 50 % et 10 %, « à partir de »', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Remises de 20 % et 25 %, promotions', emoji: '1f680' },
  { nom: 'Défi', detail: 'La meilleure offre, bénéfice, monnaie', emoji: '1f3c6' },
];
const ARTICLES = [['un jeu de société', 20, 60], ['une paire de baskets', 40, 90], ['un sac à dos', 20, 50], ['un ballon', 10, 30], ['une trottinette', 60, 120], ['un livre', 10, 25], ['un casque de vélo', 20, 60]];
const PAS = { 50: 2, 25: 4, 10: 10, 20: 5 }; // prix (en €) multiple de… pour une remise sans centimes
const remise = (c, p) => (c * p) / 100; // c en centimes
const ACCROCHES = [
  ['Soldes : « jusqu\'à 70 % de remise ». Que veut dire cette affiche ?', ['Certains articles ont 70 % de remise, les autres moins.', 'Tous les articles ont 70 % de remise.', 'Tous les articles coutent 70 €.'], 'Certains articles ont 70 % de remise, les autres moins.', '« Jusqu\'à 70 % » : 70 % est la plus grande remise ; beaucoup d\'articles ont une remise plus petite.'],
  ['Affiche : « T-shirts à partir de 8 € ». Quel prix est impossible pour un de ces T-shirts ?', ['6 €', '8 €', '12 €'], '6 €', '« À partir de 8 € » : 8 € est le prix le plus bas. Un T-shirt peut couter 8 € ou plus, jamais moins.'],
  ['Affiche : « Vélos à partir de 150 € ». Que veut dire cette affiche ?', ['Le vélo le moins cher coute 150 €.', 'Tous les vélos coutent 150 €.', 'Le vélo le plus cher coute 150 €.'], 'Le vélo le moins cher coute 150 €.', '« À partir de » donne le prix le plus bas : les autres vélos coutent plus cher.'],
  ['Soldes : « jusqu\'à 50 % de remise ». Un pull a 20 % de remise. Est-ce possible ?', ['Oui', 'Non'], 'Oui', '« Jusqu\'à 50 % » : la remise peut être plus petite que 50 %, par exemple 20 %.'],
  ['Soldes : « jusqu\'à 30 % de remise ». Un manteau a 40 % de remise. Est-ce possible ?', ['Oui', 'Non'], 'Non', '« Jusqu\'à 30 % » : 30 % est la plus grande remise ; 40 %, c\'est plus.'],
  ['Affiche : « Glaces à partir de 2 € ». Avec 1,50 €, peut-on acheter une glace ?', ['Oui', 'Non'], 'Non', 'La glace la moins chère coute 2 € ; 1,50 €, c\'est moins.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['prix', 'remise', 'affiche', 'prix', 'probleme'], ['prix', 'remise', 'promo', 'affiche', 'probleme'], ['meilleure', 'prix', 'benef', 'promo', 'probleme']][niveau];
  const P = [[50, 10], [20, 25, 50, 10], [10, 20, 25, 50]][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'prix' || type === 'remise') {
      const [art, a, b] = choisir(rnd, ARTICLES), p = choisir(rnd, P), e = PAS[p] * entre(rnd, Math.ceil(a / PAS[p]), Math.floor(b / PAS[p])), c = e * 100;
      return type === 'prix'
        ? { type, art, p, c, id: `p-${art}-${p}-${e}`, enonce: `${art[0].toUpperCase() + art.slice(1)} coute <b>${euros(c)}</b>. Le magasin fait une remise de <b>${p} %</b>. Combien paie-t-on ?`, saisie: true, cents: c - remise(c, p), bonne: euros(c - remise(c, p)) }
        : { type, art, p, c, id: `r-${art}-${p}-${e}`, enonce: `${art[0].toUpperCase() + art.slice(1)} coute <b>${euros(c)}</b>. Il y a une remise de <b>${p} %</b>. De combien d'euros est la remise ?`, saisie: true, cents: remise(c, p), bonne: euros(remise(c, p)) };
    }
    if (type === 'affiche') { const [q, choix, bonne, pourquoi] = choisir(rnd, ACCROCHES); return situation({ id: `a-${q}`, question: q, choix: choix.length === 2 ? choix : melanger([...choix], rnd), bonne, pourquoi }); }
    if (type === 'promo') { // 1 + 1 gratuit, le 2e à moitié prix (prix pairs : pas de demi-centime)
      const [art, a, b] = choisir(rnd, ARTICLES), c = 2 * entre(rnd, Math.ceil(a / 2), Math.floor(b / 2)) * 100, sorte = choisir(rnd, ['gratuit', 'moitie']), n = 2;
      const paie = sorte === 'gratuit' ? c : c + c / 2;
      return { type, art, c, sorte, n, id: `pr-${sorte}-${c}`, enonce: `${art[0].toUpperCase() + art.slice(1)} coute <b>${euros(c)}</b>. Promotion : « <b>${sorte === 'gratuit' ? '1 + 1 gratuit' : 'le 2e à moitié prix'}</b> ». Combien paie-t-on pour <b>2</b> articles ?`, saisie: true, cents: paie, bonne: euros(paie) };
    }
    if (type === 'meilleure') { // deux magasins : prix et remise différents
      // Deux prix dans la fourchette de l'article ; le magasin le moins cher au hasard (A ou B).
      const [art, a, b] = choisir(rnd, ARTICLES), p1 = choisir(rnd, [25, 50, 20]), c1 = PAS[p1] * entre(rnd, Math.ceil(a / PAS[p1]), Math.floor(b / PAS[p1])) * 100, f1 = c1 - remise(c1, p1);
      const p2 = 10, c2 = 10 * entre(rnd, Math.ceil(a / 10), Math.floor(b / 10)) * 100, f2 = c2 - remise(c2, p2);
      if (f1 === f2 || Math.abs(f1 - f2) > 2000 || (f1 < f2) !== (rnd() < 0.5)) return null;
      const A = `Magasin A : ${euros(c1)}, remise de ${p1} %`, B = `Magasin B : ${euros(c2)}, remise de ${p2} %`;
      return { type, art, c1, p1, f1, c2, p2, f2, id: `m-${c1}-${p1}-${c2}`, enonce: `Pour ${art} : <b>${A}</b> ; <b>${B}</b>. Où paie-t-on le moins ?`, choix: ['au magasin A', 'au magasin B'], bonne: f1 < f2 ? 'au magasin A' : 'au magasin B' };
    }
    if (type === 'benef') {
      const achat = entre(rnd, 5, 40), vente = achat + choisir(rnd, [-1, 1]) * entre(rnd, 1, 8), qui = prenom(rnd);
      if (vente <= 0) return null;
      return { type, achat, vente, qui, id: `b-${achat}-${vente}`, enonce: `${qui} avait acheté un jeu <b>${achat} €</b>. ${il(qui)[0].toUpperCase() + il(qui).slice(1)} le revend <b>${vente} €</b> à la brocante. Fait-${il(qui)} un bénéfice ou une perte, et de combien ?`, choix: melanger([`un bénéfice de ${Math.abs(vente - achat)} €`, `une perte de ${Math.abs(vente - achat)} €`, `un bénéfice de ${achat + vente} €`], rnd), bonne: `${vente > achat ? 'un bénéfice' : 'une perte'} de ${Math.abs(vente - achat)} €` };
    }
    // Problèmes : remise puis monnaie (2 calculs), ou remise sur plusieurs articles.
    const qui = prenom(rnd), sorte = choisir(rnd, niveau === 0 ? ['moitie'] : ['monnaie', 'moitie', 'dixieme']);
    if (sorte === 'moitie') { const e = 2 * entre(rnd, 5, 30); return probleme({ id: `pb-m-${e}`, histoire: `${qui} achète un sac à ${e} € pendant les soldes, avec une remise de 50 %.`, question: 'Combien paie-t-' + il(qui) + ', en euros ?', calcul: `${e} : 2`, implicites: [2], bonne: String(e / 2), cherche: 'le prix après la remise : 50 %, c\'est la moitié du prix ; je paie l\'autre moitié.', etapes: [`${e} : 2 = ${e / 2}`], phrase: `${qui} paie ${e / 2} €.` }); }
    if (sorte === 'dixieme') { const e = 10 * entre(rnd, 2, 12); return probleme({ id: `pb-d-${e}`, histoire: `Un casque coute ${e} €. Le magasin fait une remise de 10 %.`, question: 'Quel est le prix après la remise, en euros ?', calcul: `${e} − ${e} : 10`, implicites: [10], bonne: String(e - e / 10), cherche: 'le prix moins la remise ; 10 %, c\'est le dixième du prix.', etapes: [`Remise : ${e} : 10 = ${e / 10}`, `${e} − ${e / 10} = ${e - e / 10}`], phrase: `Le casque coute ${e - e / 10} €.` }); }
    const e = 4 * entre(rnd, 3, 12), billet = e - e / 4 < 50 ? 50 : 100;
    return probleme({ id: `pb-r-${e}-${billet}`, histoire: `${qui} achète un jeu à ${e} €, avec une remise de 25 %. ${il(qui)[0].toUpperCase() + il(qui).slice(1)} paie avec un billet de ${billet} €.`, question: 'Combien d\'euros lui rend-on ?', calcul: `${billet} − (${e} − ${e} : 4)`, implicites: [4], bonne: String(billet - (e - e / 4)), cherche: 'd\'abord le prix après la remise (25 % = le quart), puis la monnaie.', etapes: [`Remise : ${e} : 4 = ${e / 4}`, `Prix : ${e} − ${e / 4} = ${e - e / 4}`, `Monnaie : ${billet} − ${e - e / 4} = ${billet - (e - e / 4)}`], phrase: `On lui rend ${billet - (e - e / 4)} €.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'probleme') return lireNombre(r, 2) === lireNombre(q.bonne, 2);
  return egalEuros(r, q.cents);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const quoi = (p, c) => (p === 50 ? `50 %, c'est la moitié : ${euros(c)} : 2 = ${euros(remise(c, 50))}` : p === 25 ? `25 %, c'est le quart : ${euros(c)} : 4 = ${euros(remise(c, 25))}` : p === 10 ? `10 %, c'est le dixième : ${euros(c)} : 10 = ${euros(remise(c, 10))}` : `20 % = 2 fois 10 % : ${euros(c)} : 10 = ${euros(c / 10)}, × 2 = ${euros(remise(c, 20))}`);
  if (q.type === 'remise') return `<p>${quoi(q.p, q.c)}. La remise est de <b>${q.bonne}</b>.</p>`;
  if (q.type === 'prix') return `<p>La remise : ${quoi(q.p, q.c)}. J'enlève la remise du prix : ${euros(q.c)} − ${euros(remise(q.c, q.p))} = <b>${q.bonne}</b>.</p>`;
  if (q.type === 'promo') return q.sorte === 'gratuit' ? `<p>« 1 + 1 gratuit » : j'en paie 1, j'en reçois 2. Je paie <b>${q.bonne}</b>.</p>` : `<p>« Le 2e à moitié prix » : le 1<sup>er</sup> coute ${euros(q.c)}, le 2<sup>e</sup> ${euros(q.c / 2)}. ${euros(q.c)} + ${euros(q.c / 2)} = <b>${q.bonne}</b>.</p>`;
  if (q.type === 'meilleure') return `<p>Magasin A : ${quoi(q.p1, q.c1)} ; je paie ${euros(q.c1)} − ${euros(remise(q.c1, q.p1))} = ${euros(q.f1)}. Magasin B : ${quoi(q.p2, q.c2)} ; je paie ${euros(q.c2)} − ${euros(remise(q.c2, q.p2))} = ${euros(q.f2)}. On paie le moins <b>${q.bonne}</b>.</p>`;
  const Il = il(q.qui)[0].toUpperCase() + il(q.qui).slice(1);
  return `<p>${q.vente > q.achat ? `${Il} revend plus cher que le prix d'achat : c'est un bénéfice. ${q.vente} − ${q.achat}` : `${Il} revend moins cher que le prix d'achat : c'est une perte. ${q.achat} − ${q.vente}`} = ${Math.abs(q.vente - q.achat)} €. Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
