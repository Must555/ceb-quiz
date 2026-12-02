// P1 · Grandeurs et mesures · « La moitié et le quart »
// (référentiel FWB, 1re primaire, bloc 2.4, p. 30 : fraction-partage d'objets réels ou représentés ; un demi,
// la moitié, un quart ; fractionner en demis et en quarts ; recomposer l'unité avec 2 demis ou 4 quarts).
import { choisir, melanger, sansDoublon, entre, choisirType } from '../../outils.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { partage } from '../../dessins-mesures.js';
import { estJuste, dessin, choixDessin, situation } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Parts égales, la moitié', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le quart, refaire le tout', emoji: '1f680' },
  { nom: 'Défi', detail: 'Ce qui reste, 2 quarts = 1 moitié', emoji: '1f3c6' },
];

const FORMES = ['disque', 'rectangle', 'carre'];
const OBJ = { disque: ['la pizza', 'la tarte', 'le gâteau'], rectangle: ['la tablette de chocolat', 'la feuille', 'le cake'], carre: ['la gaufre', 'le sandwich', 'le carré de chocolat'] };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['egales', 'egales', 'ou-moitie', 'combien'], ['ou-quart', 'nom', 'egales', 'combien', 'ou-moitie'], ['reste', 'quarts-moitie', 'ou-quart', 'nom', 'reste']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const f = choisir(rnd, FORMES);
    if (type === 'egales') {
      const k = niveau === 0 ? 2 : choisir(rnd, [2, 4]), egales = rnd() < 0.5;
      return { type, f, k, egales, id: `e-${f}-${k}-${egales}`, enonce: `Les ${k} parts sont-elles égales ?${dessin(partage(f, k, [], { egales }))}`, choix: ['Oui', 'Non'], bonne: egales ? 'Oui' : 'Non' };
    }
    if (type === 'ou-moitie' || type === 'ou-quart') {
      const moitie = type === 'ou-moitie';
      const options = moitie
        ? [['moitie', partage(f, 2, [0])], ['inegal', partage(f, 2, [0], { egales: false })], ['quart', partage(f, 4, [0])]]
        : [['quart', partage(f, 4, [0])], ['moitie', partage(f, 2, [0])], ['inegal', partage(f, 4, [0], { egales: false })]];
      return { type, f, id: `${type}-${f}`, enonce: `Où vois-tu ${moitie ? 'une moitié' : 'un quart'} colorié${moitie ? 'e' : ''} ?`, choix: melanger(options.map(([v, h]) => choixDessin(v, h)), rnd), bonne: moitie ? 'moitie' : 'quart', bonneTexte: `le dessin coupé en ${moitie ? '2' : '4'} parts égales, avec une part coloriée` };
    }
    if (type === 'nom') {
      const k = choisir(rnd, [2, 4]);
      return { type, f, k, id: `n-${f}-${k}`, enonce: `La part coloriée, c'est…${dessin(partage(f, k, [0]))}`, choix: ['une moitié', 'un quart'], bonne: k === 2 ? 'une moitié' : 'un quart' };
    }
    if (type === 'combien') {
      const k = niveau === 0 ? 2 : choisir(rnd, [2, 4]), o = choisir(rnd, OBJ[f]);
      return { type, f, k, o, id: `c-${k}-${o}`, enonce: `Combien de ${k === 2 ? 'moitiés' : 'quarts'} faut-il pour refaire ${o} en entier ?${dessin(partage(f, k, Array.from({ length: k }, (_, i) => i)))}`, saisie: true, bonne: String(k) };
    }
    if (type === 'quarts-moitie') {
      return { type, f, id: `qm-${f}`, enonce: `Combien de quarts faut-il pour faire une moitié ?${dessin(partage(f, 4, [0, 1]))}`, saisie: true, bonne: '2' };
    }
    // Ce qui reste quand on a mangé un ou plusieurs quarts (ou une moitié).
    const qui = prenom(rnd), o = choisir(rnd, OBJ.disque), mange = entre(rnd, 1, 3);
    return probleme({ id: `r-${o}-${mange}`, histoire: `${o[0].toUpperCase() + o.slice(1)} est coupé${o.startsWith('la') ? 'e' : ''} en 4 parts égales. ${qui} en mange ${mange === 1 ? 'un quart' : `${mange} quarts`}.${dessin(partage('disque', 4, Array.from({ length: 4 - mange }, (_, i) => i + mange)))}`, question: 'Combien de quarts reste-t-il ?', calcul: `4 − ${mange}`, bonne: String(4 - mange), cherche: `ce qui reste des 4 quarts quand on en enlève ${mange}.`, etapes: [`4 − ${mange} = ${4 - mange}`], phrase: `Il reste ${4 - mange === 1 ? 'un quart' : `${4 - mange} quarts`}.`, mange, implicites: [mange] });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'egales') return `<p>${q.egales ? `Oui : les ${q.k} parts sont pareilles.` : `Non : ${q.k === 2 ? 'une part est plus grande que l\'autre' : 'les 4 parts ne sont pas toutes pareilles'}. Avec des parts pas égales, ce ne sont pas des ${q.k === 2 ? 'moitiés' : 'quarts'}.`}</p>${q.egales ? '' : `<p>Des parts égales :</p>${dessin(partage(q.f, q.k))}`}`;
  if (q.type === 'ou-moitie') return `<p>Une moitié : la forme est coupée en <b>2 parts égales</b> et une part est coloriée.</p>${dessin(partage(q.f, 2, [0]))}`;
  if (q.type === 'ou-quart') return `<p>Un quart : la forme est coupée en <b>4 parts égales</b> et une part est coloriée.</p>${dessin(partage(q.f, 4, [0]))}`;
  if (q.type === 'nom') return `<p>La forme est coupée en ${q.k} parts égales : une part, c'est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'combien') return `<p>${q.k === 2 ? '2 demis' : '4 quarts'} font le tout : il faut <b>${q.k}</b> ${q.k === 2 ? 'moitiés' : 'quarts'}.</p>`;
  return `<p>Je coupe une moitié en deux parts égales : j'obtiens 2 quarts. Donc <b>2 quarts</b> font une moitié.</p>${dessin(partage(q.f, 4, [0, 1]))}`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
