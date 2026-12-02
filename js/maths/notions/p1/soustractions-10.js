// P1 · Nombres et calculs · « Les soustractions jusqu'à 10 »
// (référentiel FWB, 1re primaire, bloc 3.2, p. 33 : associer − à la soustraction ; mémoriser les soustractions
// dont le premier terme vaut au maximum 10 ; sens de l'opération : enlever, reculer).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { objets, bande } from '../../dessins.js';
import { estJuste, dessin, qte, combienDe } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Enlever avec un dessin', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'De tête, 10 moins…', emoji: '1f680' },
  { nom: 'Défi', detail: 'Nombres cachés, vrai ou faux', emoji: '1f3c6' },
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['calcul', 'calcul', 'calcul', 'probleme'], ['calcul', 'dix', 'trou', 'probleme'], ['trou', 'vrai-faux', 'lien', 'calcul', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'calcul') {
      const a = entre(rnd, niveau === 0 ? 3 : 2, niveau === 1 ? 9 : 10), b = entre(rnd, niveau === 2 ? 0 : 1, a); // en Entrainement, 10 − … est le type « dix »
      if (niveau === 0 && b === a) return null;
      return { type, a, b, id: `c-${a}-${b}`, enonce: `Calcule :${grand(`${a} − ${b} = …`)}${niveau === 0 ? dessin(objets(a, 'ballon', { barres: b })) : ''}`, saisie: true, bonne: String(a - b) };
    }
    if (type === 'dix') {
      const b = entre(rnd, 1, 9);
      return { type, a: 10, b, id: `d-${b}`, enonce: `Calcule :${grand(`10 − ${b} = …`)}`, saisie: true, bonne: String(10 - b) };
    }
    if (type === 'trou') {
      const a = entre(rnd, 3, 10), b = entre(rnd, 1, a - 1), sorte = niveau === 2 ? choisir(rnd, ['b', 'a']) : 'b';
      return { type, a, b, sorte, id: `t-${sorte}-${a}-${b}`, enonce: `Quel nombre manque ?${grand(sorte === 'b' ? `${a} − … = ${a - b}` : `… − ${b} = ${a - b}`)}`, saisie: true, bonne: String(sorte === 'b' ? b : a) };
    }
    if (type === 'vrai-faux') {
      const a = entre(rnd, 2, 10), b = entre(rnd, 1, a), r = a - b + choisir(rnd, [0, 0, 1, -1]);
      if (r < 0) return null;
      return { type, a, b, r, id: `v-${a}-${b}=${r}`, enonce: `Vrai ou faux ?${grand(`${a} − ${b} = ${r}`)}`, choix: ['Vrai', 'Faux'], bonne: a - b === r ? 'Vrai' : 'Faux' };
    }
    if (type === 'lien') {
      const b = entre(rnd, 1, 9);
      return { type, a: 10, b, id: `l-${b}`, enonce: `${grand(`${10 - b} + ${b} = 10`)}Alors, combien font ${grand(`10 − ${b} ?`)}`, consigneVoix: `${10 - b} plus ${b} égale 10. Alors, combien font 10 moins ${b} ?`, saisie: true, bonne: String(10 - b) };
    }
    // Problèmes : s'envoler, manger, donner, perdre.
    const qui = prenom(rnd), a = entre(rnd, 3, 10), b = entre(rnd, 1, a - 1);
    const sorte = choisir(rnd, ['ballon', 'pomme', 'livre', 'carotte']);
    const h = {
      ballon: [`${qui} a ${qte(a, 'ballon')}. ${b === 1 ? 'Un ballon s\'envole' : `${b} ballons s'envolent`}.`, 'ballon', `à ${qui}`],
      pomme: [`Dans le panier, il y a ${qte(a, 'pomme')}. La famille de ${qui} en mange ${b}.`, 'pomme', 'dans le panier'],
      livre: [`${qui} a ${qte(a, 'livre')}. ${il(qui) === 'elle' ? 'Elle' : 'Il'} en prête ${b} à son amie.`, 'livre', `à ${qui}`],
      carotte: [`Le lapin de ${qui} a ${qte(a, 'carotte')}. Il en mange ${b}.`, 'carotte', 'au lapin'],
    }[sorte];
    return probleme({ id: `pb-${sorte}-${a}-${b}`, histoire: `${h[0]}${niveau === 0 ? dessin(objets(a, h[1], { barres: b })) : ''}`, question: `${combienDe(h[1])} reste-t-il ${h[2]} ?`, calcul: `${a} − ${b}`, bonne: String(a - b), cherche: `ce qui reste quand on enlève ${b} à ${a}.`, etapes: [`J'enlève : ${a} − ${b} = ${a - b}.`], phrase: `Il reste ${qte(a - b, h[1])} ${h[2]}.`, a, b });
  });
}

const reculer = (a, b) => (b === 0 ? `Enlever 0 ne change rien.` : b === a ? `J'enlève tout : il ne reste rien.` : `Sur la bande, je pars de ${a} et je recule de ${b} : ${Array.from({ length: b }, (_, i) => a - 1 - i).join(', ')}.`);

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'calcul' || q.type === 'dix') return `<p>${reculer(q.a, q.b)} <b>${q.a} − ${q.b} = ${q.a - q.b}</b>.</p>${q.b && q.b < q.a ? dessin(bande(Math.max(0, q.a - q.b - 1), q.a, { marque: [q.a - q.b], sauts: Array.from({ length: q.b }, (_, i) => [q.a - i - 1, q.a - i]) })) : ''}`;
  if (q.type === 'trou' && q.sorte === 'b') return `<p>De ${q.a}, il faut enlever combien pour garder ${q.a - q.b} ? Je pars de ${q.a} et je recule jusqu'à ${q.a - q.b} : ${Array.from({ length: q.b }, (_, i) => q.a - 1 - i).join(', ')}. J'ai reculé de <b>${q.b}</b>.</p>`;
  if (q.type === 'trou') return `<p>J'avais un nombre, j'ai enlevé ${q.b} et il reste ${q.a - q.b}. Avant d'enlever, il y avait ${q.a - q.b} + ${q.b} = <b>${q.a}</b>.</p>`;
  if (q.type === 'vrai-faux') return `<p>${q.a} − ${q.b} = ${q.a - q.b}. ${q.a - q.b === q.r ? '<b>Vrai</b>.' : `Ce n'est pas ${q.r} : <b>faux</b>.`}</p>`;
  return `<p>Dans la maison du 10, ${q.b} va avec ${10 - q.b}. Donc 10 − ${q.b} = <b>${10 - q.b}</b>.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'calcul' || q.type === 'dix' || q.type === 'lien' ? `${q.a} − ${q.b} = ${q.a - q.b}.` : '');
