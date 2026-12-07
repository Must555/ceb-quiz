// P2 · Nombres et calculs · « La multiplication : des paquets de… »
// (référentiel FWB, 2e primaire, bloc 3.2, p. 45 : associer × à son expression ; donner du sens à la multiplication
// (faire des tas, des paquets pareils) ; commutativité de la multiplication). Résultats jusqu'à 50.
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { image, nomObjet } from '../../dessins.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Des paquets pareils → ×', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Addition répétée, 3 × 4 = 4 × 3', emoji: '1f680' },
  { nom: 'Défi', detail: '+ ou × ?, calculer', emoji: '1f3c6' },
];
const OBJ = ['pomme', 'etoile', 'fleur', 'ballon', 'oeuf'];
// a paquets de b objets, chacun dans un cadre.
export const paquets = (a, b, o) => `<span class="paquets" role="img" aria-label="${a} paquets de ${b} ${nomObjet(o, b)}">${Array.from({ length: a }, () => `<span class="paquet">${Array.from({ length: b }, () => image(o)).join('')}</span>`).join('')}</span>`;
const PLUSFOIS = [
  ['Léa a 3 sachets de 5 billes.', '×', 'Des paquets pareils (3 sachets de 5) : 3 × 5.', 'billes'],
  ['Hugo a 3 billes rouges et 5 billes bleues.', '+', 'On réunit deux quantités différentes : 3 + 5.', 'billes'],
  ['Il y a 4 tables de 2 enfants.', '×', 'Des paquets pareils (4 tables de 2) : 4 × 2.', 'enfants'],
  ['Emma a 4 crayons et sa sœur en a 2.', '+', 'On réunit deux quantités : 4 + 2.', 'crayons'],
  ['Il y a 6 boites de 10 crayons.', '×', 'Des paquets pareils (6 boites de 10) : 6 × 10.', 'crayons'],
  ['Louis mange 6 cerises, puis encore 10.', '+', 'On ajoute une quantité à une autre : 6 + 10.', 'cerises'],
  ['Un vélo a 2 roues. Il y a 7 vélos.', '×', 'Des paquets pareils (7 vélos de 2 roues) : 7 × 2.', 'roues'],
  ['Il y a 7 garçons et 2 filles dans le groupe.', '+', 'On réunit deux groupes différents : 7 + 2.', 'enfants'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['dessin', 'addition', 'dessin', 'probleme'], ['addition', 'dessin', 'commut', 'calcul', 'probleme'], ['calcul', 'commut', 'plusfois', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), a = entre(rnd, 2, 5), b = entre(rnd, 2, niveau ? 6 : 5), o = choisir(rnd, OBJ);
    if (type === 'dessin') { if (a === b) return null; return { type, a, b, id: `d-${a}-${b}-${o}`, enonce: `Quelle multiplication va avec ce dessin ?${dessin(paquets(a, b, o))}`, choix: melanger([`${a} × ${b}`, `${a} + ${b}`, `${b} × ${b}`], rnd), bonne: `${a} × ${b}` }; }
    if (type === 'addition') { const sens = rnd() < 0.5; return { type, a, b, sens, id: `a-${a}-${b}-${sens}`, enonce: `Quel nombre manque ?${grand(sens ? `${Array(a).fill(b).join(' + ')} = … × ${b}` : `${a} × ${b} = ${Array(a).fill(b).map((x, i) => (i === a - 1 ? '…' : x)).join(' + ')}`)}`, saisie: true, bonne: String(sens ? a : b) }; }
    if (type === 'commut') { if (a === b) return null; return { type, a, b, id: `c-${a}-${b}`, enonce: `L'ordre ne change pas le résultat. Quel nombre manque ?${grand(`${a} × ${b} = ${b} × …`)}`, saisie: true, bonne: String(a) }; }
    if (type === 'calcul') { const x = entre(rnd, 2, 5), y = choisir(rnd, [2, 3, 4, 5, 10]); if (x * y > 50) return null; return { type, a: x, b: y, id: `k-${x}-${y}`, enonce: `Calcule :${grand(`${x} × ${y} = …`)}`, saisie: true, bonne: String(x * y) }; }
    if (type === 'plusfois') { const [txt, bonne, pourquoi, quoi] = choisir(rnd, PLUSFOIS); return situation({ id: `f-${txt}`, histoire: txt, question: `Faut-il faire une addition (+) ou une multiplication (×) pour trouver combien de ${quoi} il y a en tout ?`, choix: ['+', '×'], bonne, pourquoi }); }
    // Problèmes : paquets pareils.
    const qui = prenom(rnd), x = entre(rnd, 2, 6), y = choisir(rnd, niveau ? [2, 3, 4, 5, 10] : [2, 3, 4, 5]), sorte = choisir(rnd, ['boites', 'sacs', 'rangs']);
    if (x * y > 50 || (sorte === 'rangs' && y < 3)) return null; // pas de rangées de 2 chaises
    const h = { boites: [`${qui} a ${x} boites. Dans chaque boite, il y a ${y} crayons.`, 'Combien de crayons ' + qui + ' a-t-' + il(qui) + ' ?', 'crayons', `${qui} a ${x * y} crayons.`], sacs: [`Au marché, ${qui} achète ${x} sacs de ${y} pommes.`, 'Combien de pommes achète-t-' + il(qui) + ' ?', 'pommes', `${qui} achète ${x * y} pommes.`], rangs: [`Dans la salle, il y a ${x} rangées de ${y} chaises.`, 'Combien de chaises y a-t-il ?', 'chaises', `Il y a ${x * y} chaises.`] }[sorte];
    return probleme({ id: `pb-${sorte}-${x}-${y}`, histoire: h[0], question: h[1], calcul: `${x} × ${y}`, bonne: String(x * y), cherche: `le nombre de ${h[2]} en tout.`, etapes: [`${x} paquets de ${y} : ${Array(x).fill(y).join(' + ')}.`, `${x} × ${y} = ${x * y}`], phrase: h[3] });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const { a, b } = q;
  if (q.type === 'dessin') return `<p>Il y a ${a} paquets de ${b} : ${Array(a).fill(b).join(' + ')} = ${a * b}. On écrit <b>${a} × ${b}</b> (${a} fois ${b}).</p>`;
  if (q.type === 'addition') return `<p>${Array(a).fill(b).join(' + ')} : ${a} fois ${b}, c'est ${a} × ${b} = ${a * b}. Il manque <b>${q.bonne}</b>.</p>`;
  if (q.type === 'commut') return `<p>${a} paquets de ${b} ou ${b} paquets de ${a}, c'est le même nombre (${a * b}) : il manque <b>${a}</b>.</p>`;
  return `<p>${a} × ${b}, c'est ${Array(a).fill(b).join(' + ')} = <b>${a * b}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
