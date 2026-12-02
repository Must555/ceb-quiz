// P1 · Nombres et calculs · « Dizaines et unités jusqu'à 20 »
// (référentiel FWB, 1re primaire, bloc 3.1, p. 32 : représenter les nombres jusqu'à 20 en dizaines et unités ;
// décomposer en lien avec la numération décimale : 17 = 1 D et 7 U).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { barres, objets, pictogramme } from '../../dessins.js';
import { estJuste, propositions, dessin, choixDessin } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Une barre de 10 et des cubes', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'D et U jusqu\'à 20', emoji: '1f680' },
  { nom: 'Défi', detail: 'Dans le désordre, faire des paquets', emoji: '1f3c6' },
];

const DU = (d, u) => `${d} D et ${u} U`;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['barres', 'barres', 'du', 'probleme'], ['composer', 'du', 'barres', 'probleme'], ['composer-choix', 'inverse', 'grouper', 'dessin', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const n = niveau === 0 ? entre(rnd, 10, 19) : entre(rnd, 10, 20);
    const d = Math.floor(n / 10), u = n % 10;
    if (type === 'barres') return { type, n, id: `b-${n}`, enonce: `Combien de cubes ?${dessin(barres(d, u))}`, consigneVoix: 'Combien de cubes ? Une barre vaut 10.', saisie: true, bonne: String(n) };
    if (type === 'du') {
      const quoi = choisir(rnd, ['dizaines', 'unites']);
      return { type, n, quoi, id: `du-${n}-${quoi}`, enonce: `Quel nombre manque ?${grand(quoi === 'dizaines' ? `${n} = … D et ${u} U` : `${n} = ${d} D et … U`)}`, saisie: true, bonne: String(quoi === 'dizaines' ? d : u) };
    }
    if (type === 'composer') return { type, n, id: `c-${n}`, enonce: `Écris le nombre :${grand(`${DU(d, u)} = …`)}`, saisie: true, bonne: String(n) };
    if (type === 'composer-choix') {
      if (!u || u === d) return null;
      return { type, n, id: `cc-${n}`, enonce: `Quel nombre fait ${grand(`${DU(d, u)} ?`)}`, choix: propositions(rnd, n, [Number(`${u}${d}`), d + u, n + 1, n - 1, u], { max: 20 }), bonne: String(n) };
    }
    if (type === 'inverse') {
      if (!u) return null;
      return { type, n, id: `i-${n}`, enonce: `Attention à l'ordre ! Écris le nombre :${grand(`${u} U et ${d} D = …`)}`, saisie: true, bonne: String(n) };
    }
    if (type === 'grouper') {
      if (n === 10 || n === 20) return null;
      return { type, n, id: `g-${n}`, enonce: `Avec ces diamants, on fait un paquet de 10. Combien de diamants restent à côté ?${dessin(objets(n, 'diamant', { disposition: 'vrac', rnd }))}`, saisie: true, bonne: String(u) };
    }
    if (type === 'dessin') {
      if (!u || u === d || n > 19) return null;
      // Leurres : un cube de plus ou de moins ; les cubes seuls, sans la barre (16 → 6).
      const autres = [[d, u + 1 <= 9 ? u + 1 : u - 1], [0, u]].filter(([x, y]) => x * 10 + y !== n && y >= 0);
      const choix = [choixDessin(n, barres(d, u)), ...autres.slice(0, 2).map(([x, y]) => choixDessin(10 * x + y, barres(x, y)))];
      return { type, n, id: `ds-${n}`, enonce: `Où vois-tu <b>${n}</b> ?`, choix: melanger(choix, rnd), bonne: String(n), bonneTexte: `le dessin avec ${d} barre et ${u} cube${u > 1 ? 's' : ''}` };
    }
    // Problèmes : boites de 10 œufs, billet de 10 €, paquet de 10 crayons.
    const qui = prenom(rnd);
    const sorte = niveau === 0 ? choisir(rnd, ['oeufs', 'euros']) : choisir(rnd, ['oeufs', 'euros', 'crayons']);
    if (n === 20 || !u) return null;
    if (sorte === 'oeufs') return probleme({ id: `pb-o-${n}`, histoire: `Les œufs sont rangés par boites de 10. Il y a 1 boite pleine et ${u} œuf${u > 1 ? 's' : ''} à côté.${niveau === 0 ? dessin(objets(10, 'oeuf', { disposition: 'rangs' }), objets(u, 'oeuf')) : ''}`, question: "Combien d'œufs y a-t-il ?", calcul: `10 + ${u}`, bonne: String(n), cherche: "le nombre d'œufs en tout.", etapes: [`1 boite de 10 et ${u} œuf${u > 1 ? 's' : ''} : ${DU(1, u)}.`, `${DU(1, u)} = ${n}`], phrase: `Il y a ${n} œufs.`, n });
    if (sorte === 'euros') return probleme({ id: `pb-e-${n}`, histoire: `${qui} a un billet de 10 € et ${u} pièce${u > 1 ? 's' : ''} de 1 €.${dessin(pictogramme('1f4b6'))}`, question: `Combien d'euros ${qui} a-t-${il(qui)} ?`, calcul: `10 + ${u}`, bonne: String(n), cherche: `l'argent de ${qui} en tout.`, etapes: [`Le billet vaut 10 € : c'est 1 dizaine. ${u > 1 ? `Les ${u} pièces : ${u} unités.` : 'La pièce : 1 unité.'}`, `${DU(1, u)} = ${n}`], phrase: `${qui} a ${n} €.`, n });
    return probleme({ id: `pb-c-${n}`, histoire: `${qui} a ${n} crayons. ${il(qui) === 'elle' ? 'Elle' : 'Il'} fait un paquet de 10 crayons avec un élastique.`, question: 'Combien de crayons restent à côté du paquet ?', calcul: `${n} − 10`, bonne: String(u), cherche: 'les crayons qui ne sont pas dans le paquet.', etapes: [`${n} = ${DU(1, u)}`, `Le paquet, c'est la dizaine. Il reste les ${u} unité${u > 1 ? 's' : ''}.`], phrase: `${u} crayon${u > 1 ? 's restent' : ' reste'} à côté du paquet.`, n });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  const n = q.n, d = Math.floor(n / 10), u = n % 10;
  const base = `<p>${n} = <b>${DU(d, u)}</b> : ${d === 1 ? 'une barre de 10' : `${d} barres de 10`}${u ? ` et ${u} cube${u > 1 ? 's' : ''}` : ''}.</p>${dessin(barres(d, u))}`;
  if (q.type === 'du') return `<p>Dans ${n}, le chiffre de gauche (${d}) compte les dizaines, le chiffre de droite (${u}) compte les unités.</p>${base}`;
  if (q.type === 'inverse') return `<p>Les dizaines s'écrivent toujours à gauche, même si on les dit en dernier : ${u} U et ${d} D = ${d} D et ${u} U = <b>${n}</b>.</p>`;
  if (q.type === 'grouper') return `<p>${n} diamants, c'est un paquet de 10 et <b>${u}</b> diamant${u > 1 ? 's' : ''} à côté : ${n} = ${DU(1, u)}.</p>`;
  return base;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : `${q.n} = ${DU(Math.floor(q.n / 10), q.n % 10)}.`);
