// P4 · Grandeurs et mesures · « Achats : 1 + 1 gratuit, 2e à moitié prix, bénéfice et perte »
// (référentiel FWB, 4e primaire, bloc 2.2, p. 69 : problèmes d'achats avec prix en euros et centimes (1,50 €),
// offres « 1 + 1 gratuit », « le deuxième à moitié prix », bénéfice et perte).
import { entre, choisir, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { euros, egalEuros } from './grandeurs.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Euros et centimes, la monnaie', emoji: '1f331' },
  { nom: 'Entrainement', detail: '1 + 1 gratuit, 2e à moitié prix', emoji: '1f680' },
  { nom: 'Défi', detail: 'Bénéfice ou perte, plusieurs articles', emoji: '1f3c6' },
];
// Articles avec un prix vraisemblable (en centimes : de … à …).
const ART = [['un cahier', 'des cahiers', 150, 400], ['un paquet de biscuits', 'des paquets de biscuits', 120, 350], ['une bouteille de jus', 'des bouteilles de jus', 150, 350], ['un stylo', 'des stylos', 80, 300], ['un pot de confiture', 'des pots de confiture', 200, 500], ['une boite de crayons', 'des boites de crayons', 300, 900]];
// Un prix de l'article, multiple de « pas » centimes.
const prixDe = (rnd, [, , min, max], pas) => pas * entre(rnd, Math.ceil(min / pas), Math.floor(max / pas));
const les = (des) => des.replace(/^des /, 'les ');
const e = (c) => euros(c).replace(' €', ' €');

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['total', 'monnaie', 'centimes', 'monnaie'], ['un-plus-un', 'moitie', 'total', 'monnaie'], ['benef', 'benef-sorte', 'un-plus-un', 'moitie', 'benef']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const qui = prenom(rnd), art = choisir(rnd, ART), [un, des] = art;
    if (type === 'centimes') {
      const c = entre(rnd, 101, 999);
      return probleme({ id: `ce-${c}`, histoire: `Un prix est de ${e(c)}.`, question: 'Combien de centimes cela fait-il en tout ?', calcul: `${Math.floor(c / 100)} × 100 + ${c % 100}`, bonne: String(c), cherche: 'le nombre de centimes en tout (1 € = 100 centimes).', etapes: [`${Math.floor(c / 100)}\u00a0€ = ${Math.floor(c / 100) * 100} centimes`, `${Math.floor(c / 100) * 100} + ${c % 100} = ${c}`], phrase: `${e(c)} = ${c} centimes.`, implicites: [100, Math.floor(c / 100), c % 100], k: 0, cents: false });
    }
    if (type === 'total') {
      const a = prixDe(rnd, art, 5), b = 5 * entre(rnd, 100, 300); // un livre : 5 à 15 €
      return probleme({ id: `t-${a}-${b}`, histoire: `${qui} achète ${un} à ${e(a)} et un livre à ${e(b)}.`, question: 'Combien paie-t-' + il(qui) + ' en tout ?', calcul: `${a / 100} + ${b / 100}`.replace(/\./g, ','), bonne: euros(a + b).replace(/[\s\u00a0]€/, ''), cherche: 'le prix des deux articles ensemble.', etapes: [`${e(a)} + ${e(b)} = ${e(a + b)}`], phrase: `${qui} paie ${e(a + b)}.`, cents: a + b });
    }
    if (type === 'monnaie') {
      const p = prixDe(rnd, art, 5), billet = p < 500 ? 500 : p < 1000 ? 1000 : 2000;
      return probleme({ id: `m-${p}`, histoire: `${qui} achète ${un} à ${e(p)} et paie avec un billet de ${e(billet)}.`, question: 'Combien lui rend-on ?', calcul: `${billet / 100} − ${p / 100}`.replace(/\./g, ','), bonne: euros(billet - p).replace(/[\s\u00a0]€/, ''), cherche: `ce qu'il faut ajouter à ${e(p)} pour arriver à ${e(billet)}.`, etapes: (() => { const r = Math.ceil(p / 100) * 100; return r > p && r < billet ? [`D'abord jusqu'à l'euro rond : ${e(p)} + ${e(r - p)} = ${e(r)}`, `Puis jusqu'au billet : ${e(r)} + ${e(billet - r)} = ${e(billet)}`, `On rend ${e(r - p)} + ${e(billet - r)} = ${e(billet - p)}`] : [`${e(p)} + ${e(billet - p)} = ${e(billet)}`, `Je vérifie : ${e(billet)} − ${e(p)} = ${e(billet - p)}`]; })(), phrase: `On lui rend ${e(billet - p)}.`, cents: billet - p });
    }
    if (type === 'un-plus-un') {
      const p = prixDe(rnd, art, 10), n = entre(rnd, 2, 5), payes = Math.ceil(n / 2);
      return probleme({ id: `u-${p}-${n}`, histoire: `Au magasin, ${les(des)} coutent ${e(p)} pièce. Promotion : « 1 + 1 gratuit ». ${qui} en prend ${n}.`, question: 'Combien paie-t-' + il(qui) + ' ?', calcul: `${payes} × ${p / 100}`.replace(/\./g, ','), bonne: euros(p * payes).replace(/[\s\u00a0]€/, ''), cherche: `combien d'articles on paie vraiment : 1 sur 2.`, etapes: [`${n} articles : ${Math.floor(n / 2)} paire${Math.floor(n / 2) > 1 ? 's' : ''}${n % 2 ? ' et 1 article seul' : ''}. On paie ${payes} article${payes > 1 ? 's' : ''}.`, `${payes} × ${e(p)} = ${e(p * payes)}`], phrase: `${qui} paie ${e(p * payes)}.`, implicites: [payes], cents: p * payes });
    }
    if (type === 'moitie') {
      const p = prixDe(rnd, art, 20);
      return probleme({ id: `mo-${p}`, histoire: `Au magasin, ${les(des)} coutent ${e(p)} pièce. Promotion : « le 2e à moitié prix ». ${qui} en achète 2.`, question: 'Combien paie-t-' + il(qui) + ' ?', calcul: `${p / 100} + ${p / 200}`.replace(/\./g, ','), bonne: euros(p + p / 2).replace(/[\s\u00a0]€/, ''), cherche: 'le prix du 1er, plus la moitié du prix pour le 2e.', etapes: [`La moitié de ${e(p)}, c'est ${e(p / 2)}.`, `${e(p)} + ${e(p / 2)} = ${e(p + p / 2)}`], phrase: `${qui} paie ${e(p + p / 2)}.`, implicites: [2, p / 200], cents: p + p / 2 });
    }
    // Bénéfice ou perte (vide-grenier).
    const achat = 50 * entre(rnd, 2, 30), vente = achat + 50 * choisir(rnd, [-4, -3, -2, -1, 1, 2, 3, 4]);
    if (vente <= 0) return null;
    const gain = vente > achat;
    if (type === 'benef-sorte') return { type, achat, vente, id: `bs-${achat}-${vente}`, enonce: `<span class="histoire">${qui} avait acheté un jeu pour ${e(achat)}. ${il(qui) === 'elle' ? 'Elle' : 'Il'} le revend ${e(vente)} au vide-grenier.</span> <b>Fait-${il(qui)} un bénéfice ou une perte ?</b>`, choix: ['Un bénéfice', 'Une perte'], bonne: gain ? 'Un bénéfice' : 'Une perte' };
    return probleme({ id: `b-${achat}-${vente}`, histoire: `${qui} avait acheté un jeu pour ${e(achat)}. ${il(qui) === 'elle' ? 'Elle' : 'Il'} le revend ${e(vente)} au vide-grenier.`, question: 'Quelle est la différence entre le prix de vente et le prix d\'achat (en euros) ?', calcul: (gain ? `${vente / 100} − ${achat / 100}` : `${achat / 100} − ${vente / 100}`).replace(/\./g, ','), bonne: euros(Math.abs(vente - achat)).replace(/[\s\u00a0]€/, ''), cherche: `si le prix de vente est plus grand (bénéfice) ou plus petit (perte) que le prix d'achat.`, etapes: [`${e(vente)} ${gain ? '>' : '<'} ${e(achat)} : c'est ${gain ? 'un bénéfice' : 'une perte'}.`.replace('<', '&lt;').replace('>', '&gt;'), `${e(Math.max(vente, achat))} − ${e(Math.min(vente, achat))} = ${e(Math.abs(vente - achat))}`], phrase: `${qui} fait ${gain ? 'un bénéfice' : 'une perte'} de ${e(Math.abs(vente - achat))}.`, cents: Math.abs(vente - achat) });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.cents === false) return lireNombre(r) === Number(q.bonne);
  return egalEuros(String(r).replace(/€|euros?/g, ''), q.cents);
}
export const explication = (q) => (q.type === 'benef-sorte' ? `<p>Le prix de vente est ${q.vente > q.achat ? 'plus grand' : 'plus petit'} que le prix d'achat : ${e(q.vente)} ${q.vente > q.achat ? '&gt;' : '&lt;'} ${e(q.achat)}. C'est <b>${q.bonne.toLowerCase()}</b> de ${e(Math.abs(q.vente - q.achat))}.</p>` : explicationProbleme(q));
export const bravo = (q) => (q.type === 'benef-sorte' ? `C'est ${q.bonne.toLowerCase()}.` : q.phrase);
