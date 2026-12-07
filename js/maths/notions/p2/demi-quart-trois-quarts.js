// P2 · Grandeurs et mesures · « Demi, quart, trois quarts »
// (référentiel FWB, 2e primaire, bloc 2.4, p. 42 : un demi, la moitié, un quart, deux quarts, trois quarts ;
// fractionner des objets en demis et en quarts ; recomposer l'unité).
import { choisir, melanger, sansDoublon, entre, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { partage } from '../../dessins-mesures.js';
import { objets } from '../../dessins.js';
import { estJuste, dessin, choixDessin } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Parts égales, un demi, un quart', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Trois quarts, refaire le tout', emoji: '1f680' },
  { nom: 'Défi', detail: '2 quarts = 1 demi, la moitié de 8 pommes', emoji: '1f3c6' },
];
const FORMES = ['disque', 'rectangle', 'carre'];
const NOMS = { 1: 'un quart', 2: 'deux quarts', 3: 'trois quarts', 4: 'le tout' };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['egales', 'nom', 'ou', 'nom'], ['quarts', 'combien', 'egales', 'ou', 'probleme'], ['demi', 'quarts', 'collection', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), f = choisir(rnd, FORMES);
    if (type === 'egales') { const k = choisir(rnd, [2, 4]), egales = rnd() < 0.5; return { type, f, k, egales, id: `e-${f}-${k}-${egales}`, enonce: `Les ${k} parts sont-elles égales ?${dessin(partage(f, k, [], { egales }))}`, choix: ['Oui', 'Non'], bonne: egales ? 'Oui' : 'Non' }; }
    if (type === 'nom') { const k = choisir(rnd, [2, 4]); return { type, f, k, id: `n-${f}-${k}`, enonce: `La part coloriée, c'est…${dessin(partage(f, k, [0]))}`, choix: ['un demi', 'un quart'], bonne: k === 2 ? 'un demi' : 'un quart' }; }
    if (type === 'ou') { const moitie = rnd() < 0.5, options = moitie ? [['oui', partage(f, 2, [0])], ['inegal', partage(f, 2, [0], { egales: false })], ['quart', partage(f, 4, [0])]] : [['oui', partage(f, 4, [0])], ['moitie', partage(f, 2, [0])], ['inegal', partage(f, 4, [0], { egales: false })]]; return { type, f, moitie, id: `o-${f}-${moitie}`, enonce: `Où vois-tu ${moitie ? 'un demi' : 'un quart'} colorié ?`, choix: melanger(options.map(([v, h]) => choixDessin(v, h)), rnd), bonne: 'oui', bonneTexte: `le dessin coupé en ${moitie ? '2' : '4'} parts égales, avec une part coloriée` }; }
    if (type === 'quarts') { const k = entre(rnd, 1, 3); return { type, f, k, id: `q-${f}-${k}`, enonce: `Quelle part est coloriée ?${dessin(partage(f, 4, Array.from({ length: k }, (_, i) => i)))}`, choix: ['un quart', 'deux quarts', 'trois quarts'], bonne: NOMS[k] }; }
    if (type === 'combien') { const k = choisir(rnd, [2, 4]); return { type, f, k, id: `c-${f}-${k}`, enonce: `Combien de ${k === 2 ? 'demis' : 'quarts'} faut-il pour faire le tout ?${dessin(partage(f, k, Array.from({ length: k }, (_, i) => i)))}`, saisie: true, bonne: String(k) }; }
    if (type === 'demi') { const q = choisir(rnd, ['2q', '3q', '4q']); return q === '2q' ? { type, q, f, id: `d-${f}-2`, enonce: `Combien de quarts font un demi ?${dessin(partage(f, 4, [0, 1]))}`, saisie: true, bonne: '2' } : q === '3q' ? { type, q, f, id: `d-${f}-3`, enonce: `Trois quarts, c'est le tout moins…`, choix: ['un quart', 'un demi', 'trois quarts'], bonne: 'un quart' } : { type, q, f, id: `d-${f}-4`, enonce: `Qu'est-ce qui est le plus grand : un demi ou un quart ?${dessin(partage(f, 2, [0]), partage(f, 4, [0]))}`, choix: ['un demi', 'un quart'], bonne: 'un demi' }; }
    if (type === 'collection') { const n = choisir(rnd, [4, 8, 12, 16, 20]), quoi = n <= 12 && rnd() < 0.5 ? 'quart' : 'moitie'; return { type, n, quoi, id: `k-${n}-${quoi}`, enonce: `Combien de pommes y a-t-il dans ${quoi === 'quart' ? 'un quart' : 'la moitié'} de ces ${n} pommes ? (${quoi === 'quart' ? '4' : '2'} parts égales)${dessin(objets(n, 'pomme'))}`, saisie: true, bonne: String(quoi === 'quart' ? n / 4 : n / 2) }; }
    // Problèmes : ce qui reste d'une pizza en quarts
    const qui = prenom(rnd), o = choisir(rnd, ['la pizza', 'la tarte', 'la galette']), mange = entre(rnd, 1, 3);
    return probleme({ id: `pb-${o}-${mange}`, histoire: `${o[0].toUpperCase() + o.slice(1)} est coupée en 4 parts égales. ${qui} en mange ${['', 'un quart', 'deux quarts', 'trois quarts'][mange]}. (En couleur : ce qui reste.)${dessin(partage('disque', 4, Array.from({ length: 4 - mange }, (_, i) => i + mange)))}`, question: 'Combien de quarts reste-t-il ?', calcul: `4 − ${mange}`, bonne: String(4 - mange), cherche: `ce qui reste des 4 quarts quand on en enlève ${mange}.`, etapes: [`4 − ${mange} = ${4 - mange}`], phrase: `Il reste ${4 - mange === 1 ? 'un quart' : 4 - mange === 2 ? 'deux quarts, c\'est-à-dire un demi' : 'trois quarts'}.`, implicites: [mange] });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'egales') return `<p>${q.egales ? `Oui : les ${q.k} parts sont pareilles.` : `Non : les parts ne sont pas toutes pareilles. Ce ne sont pas des ${q.k === 2 ? 'demis' : 'quarts'}.`}</p>`;
  if (q.type === 'nom') return `<p>La forme est coupée en ${q.k} parts égales : une part, c'est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'ou') return `<p>${q.moitie ? 'Un demi : 2 parts égales, une part coloriée.' : 'Un quart : 4 parts égales, une part coloriée.'}</p>${dessin(partage(q.f, q.moitie ? 2 : 4, [0]))}`;
  if (q.type === 'quarts') return `<p>4 parts égales : ce sont des quarts. ${q.k} part${q.k > 1 ? 's sont coloriées' : ' est coloriée'} : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'combien') return `<p>${q.k === 2 ? '2 demis' : '4 quarts'} font le tout : <b>${q.k}</b>.</p>`;
  if (q.type === 'demi') return q.q === '2q' ? `<p>Je coupe un demi en deux parts égales : 2 quarts. Donc <b>2 quarts</b> font un demi.</p>` : q.q === '3q' ? `<p>4 quarts font le tout ; 3 quarts, c'est le tout moins <b>un quart</b>.</p>` : `<p>En coupant en 4, les parts sont plus petites qu'en coupant en 2 : <b>un demi</b> est plus grand qu'un quart.</p>`;
  return `<p>Je partage les ${q.n} pommes en ${q.quoi === 'quart' ? '4' : '2'} parts égales. ${q.quoi === 'quart' ? `Le quart, c'est la moitié de la moitié : la moitié de ${q.n}, c'est ${q.n / 2} ; la moitié de ${q.n / 2}, c'est ${q.n / 4}.` : `La moitié de ${q.n}, c'est ${q.n / 2}.`} Une part, c'est <b>${q.bonne}</b> pomme${Number(q.bonne) > 1 ? 's' : ''}.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
