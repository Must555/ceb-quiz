// P1 · Nombres et calculs · « Les additions jusqu'à 10 (les maisons du 10) »
// (référentiel FWB, 1re primaire, bloc 3.2, p. 33 : mémoriser les additions dont le résultat vaut 10 et celles
// dont le résultat vaut au maximum 10 ; associer + à l'addition, = à « est égal à » ; commutativité).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { cadres, objets } from '../../dessins.js';
import { estJuste, propositions, dessin, qte, combienDe, completerTexte } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Avec le cadre de 10', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'De tête, les maisons du 10', emoji: '1f680' },
  { nom: 'Défi', detail: 'Nombres cachés, vrai ou faux', emoji: '1f3c6' },
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['calcul', 'calcul', 'maison', 'probleme'], ['calcul', 'maison', 'partenaire', 'trou', 'probleme'], ['trou', 'vrai-faux', 'commut', 'maison', 'calcul', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'calcul') {
      const s = entre(rnd, 2, 10), a = entre(rnd, niveau === 2 ? 0 : 1, s - (niveau === 2 ? 0 : 1)), b = s - a;
      return { type, a, b, id: `c-${a}+${b}`, enonce: `Calcule :${grand(`${a} + ${b} = …`)}${niveau === 0 ? dessin(cadres(a, b, { nb: 1 })) : ''}`, saisie: true, bonne: String(s) };
    }
    if (type === 'maison') {
      const a = entre(rnd, 1, 9), gauche = niveau > 0 && rnd() < 0.5;
      return { type, a, gauche, id: `m-${a}-${gauche ? 'g' : 'd'}`, enonce: `Complète la maison du 10 :${grand(gauche ? `… + ${a} = 10` : `${a} + … = 10`)}${niveau === 0 ? dessin(cadres(a, 10 - a, { nb: 1, bVides: true })) : ''}`, saisie: true, bonne: String(10 - a) };
    }
    if (type === 'partenaire') {
      const a = entre(rnd, 1, 9);
      return { type, a, id: `p-${a}`, enonce: `Quel nombre va avec ${grand(`${a}`)}pour faire 10 ?`, consigneVoix: `Quel nombre va avec ${a} pour faire 10 ?`, choix: propositions(rnd, 10 - a, [9 - a, 11 - a, a, 8 - a], { min: 1, max: 10 }), bonne: String(10 - a) };
    }
    if (type === 'trou') {
      const s = entre(rnd, 3, 9), a = entre(rnd, 1, s - 1), gauche = rnd() < 0.5; // 10 : type « maison »
      return { type, s, a, gauche, id: `t-${a}-${s}-${gauche ? 'g' : 'd'}`, enonce: `Quel nombre manque ?${grand(gauche ? `… + ${a} = ${s}` : `${a} + … = ${s}`)}`, saisie: true, bonne: String(s - a) };
    }
    if (type === 'vrai-faux') {
      const a = entre(rnd, 1, 8), b = entre(rnd, 1, 10 - a), r = a + b + choisir(rnd, [0, 0, 1, -1]);
      if (r > 10) return null;
      return { type, a, b, r, id: `v-${a}+${b}=${r}`, enonce: `Vrai ou faux ?${grand(`${a} + ${b} = ${r}`)}`, choix: ['Vrai', 'Faux'], bonne: a + b === r ? 'Vrai' : 'Faux' };
    }
    if (type === 'commut') {
      const a = entre(rnd, 1, 8), b = entre(rnd, 1, 10 - a);
      if (a === b) return null;
      return { type, a, b, id: `co-${a}-${b}`, enonce: `Quel nombre manque ?${grand(`${a} + ${b} = ${b} + …`)}`, saisie: true, bonne: String(a) };
    }
    // Problèmes : on ajoute (Découverte, Entrainement) ; il manque combien pour 10 (Défi).
    const qui = prenom(rnd), o = choisir(rnd, ['pomme', 'fleur', 'ballon', 'livre', 'oeuf']);
    if (niveau === 2 && rnd() < 0.6) {
      const a = entre(rnd, 2, 8);
      const h = { pomme: 'Pour faire une tarte, il faut 10 pommes.', fleur: 'Pour faire un bouquet, il faut 10 fleurs.', ballon: 'Pour la fête, il faut 10 ballons.', oeuf: 'Pour la recette, il faut 10 œufs.' }[o];
      if (o === 'livre') return probleme({ id: `pb-m-${o}-${a}`, histoire: `${qui} doit ranger 10 livres dans la caisse de la classe. ${il(qui) === 'elle' ? 'Elle' : 'Il'} en a déjà rangé ${a}.`, question: `Combien de livres doit-${il(qui)} encore ranger ?`, calcul: `10 − ${a}`, bonne: String(10 - a), cherche: `ce qu'il faut ajouter à ${a} pour faire 10 : ${a} + … = 10.`, etapes: [`Dans la maison du 10 : ${a} + ${10 - a} = 10.`], phrase: `${qui} doit encore ranger ${qte(10 - a, o)}.`, a });
      return probleme({ id: `pb-m-${o}-${a}`, histoire: `${h} ${qui} en a déjà ${a}.`, question: `${combienDe(o)} manque-t-il ?`, calcul: `10 − ${a}`, bonne: String(10 - a), cherche: `ce qu'il faut ajouter à ${a} pour faire 10 : ${a} + … = 10.`, etapes: [`Dans la maison du 10 : ${a} + ${10 - a} = 10.`], phrase: `Il manque ${qte(10 - a, o)}.`, a });
    }
    const a = entre(rnd, 2, 7), b = entre(rnd, 1, 10 - a);
    return probleme({ id: `pb-a-${o}-${a}-${b}`, histoire: `${qui} a ${qte(a, o)}. On lui en donne ${b}.${niveau === 0 ? dessin(objets(a + b, o, { plus: b })) : ''}`, question: `${combienDe(o)} ${qui} a-t-${il(qui)} maintenant ?`, calcul: `${a} + ${b}`, bonne: String(a + b), cherche: `${a} et encore ${b}.`, etapes: [`J'ajoute : ${a} + ${b} = ${a + b}.`], phrase: `${qui} a maintenant ${qte(a + b, o)}.`, a, b });
  });
}

const surComptage = (a, b) => { const [g, p] = a >= b ? [a, b] : [b, a]; return p ? `Je pars du plus grand, ${g}, et j'avance de ${p} : ${Array.from({ length: p }, (_, i) => g + 1 + i).join(', ')}.` : `Ajouter 0 ne change rien.`; };

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'calcul') return `<p>${surComptage(q.a, q.b)} <b>${q.a} + ${q.b} = ${q.a + q.b}</b>.</p>${dessin(cadres(q.a, q.b, { nb: 1 }))}`;
  if (q.type === 'maison' || q.type === 'partenaire') return `<p>Dans la maison du 10, ${q.a} va avec <b>${10 - q.a}</b> : ${q.a} + ${10 - q.a} = 10.</p>${dessin(cadres(q.a, 10 - q.a, { nb: 1 }))}<p>Les maisons du 10 : 1 + 9, 2 + 8, 3 + 7, 4 + 6, 5 + 5.</p>`;
  if (q.type === 'trou') return `<p>${completerTexte(q.a, q.s)} ${q.a} + ${q.s - q.a} = ${q.s}.</p>`;
  if (q.type === 'vrai-faux') return `<p>${q.a} + ${q.b} = ${q.a + q.b}. ${q.a + q.b === q.r ? '<b>Vrai</b>.' : `Ce n'est pas ${q.r} : <b>faux</b>.`}</p>`;
  return `<p>L'ordre ne change rien : ${q.a} + ${q.b} = ${q.b} + <b>${q.a}</b> = ${q.a + q.b}.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'calcul' ? `${q.a} + ${q.b} = ${q.a + q.b}.` : q.type === 'maison' || q.type === 'partenaire' ? `${q.a} + ${10 - q.a} = 10.` : q.type === 'trou' ? `${q.a} + ${q.s - q.a} = ${q.s}.` : '');
