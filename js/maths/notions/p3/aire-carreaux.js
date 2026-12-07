// P3 · Grandeurs et mesures · « L'aire en carreaux ; même périmètre, autres rectangles »
// (référentiel FWB, 3e primaire, blocs 2.2-2.3, p. 53-55 : l'aire est l'étendue de la surface ; déterminer une aire à
// l'aide d'un quadrillage (cases ou cm) ; mesurer l'aire d'un carré ou d'un rectangle avec un étalon ; problèmes de
// variation des dimensions d'un rectangle à périmètre constant).
import { entre, choisir, sansDoublon, choisirType, lireNombre, melanger } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { quadrillage, figureCarreaux } from '../../dessins-p4.js';
import { rectCarreaux } from '../../dessins-p2.js';
import { dessin, choixDessin, situation } from './commun.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Compter les carreaux', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le rectangle, comparer deux aires', emoji: '1f680' },
  { nom: 'Défi', detail: 'Aire ou périmètre ? Même périmètre', emoji: '1f3c6' },
];
const SIT = [['On pose de la moquette sur tout le sol de la chambre.', 'l\'aire'], ['On met une clôture autour du jardin.', 'le périmètre'], ['On peint tout le mur.', 'l\'aire'], ['On colle un ruban tout autour d\'un cadre.', 'le périmètre'], ['On couvre la table d\'une nappe.', 'l\'aire'], ['On court le long du bord du terrain.', 'le périmètre'], ['On recouvre un cahier de papier.', 'l\'aire']];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['compter', 'compter', 'rectangle', 'probleme'], ['rectangle', 'comparer', 'compter', 'probleme'], ['aireperi', 'fil', 'comparer', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'compter') {
      const n = entre(rnd, niveau ? 8 : 5, niveau ? 16 : 10), cases = figureCarreaux(n, rnd, 8, 5);
      return { type, n, id: `cp-${cases.map((c) => c.join('.')).sort().join('-')}`, enonce: `Combien de carreaux recouvre la figure bleue ?${dessin(quadrillage(cases, [], { W: 8, H: 5 }))}`, saisie: true, bonne: String(n) };
    }
    if (type === 'rectangle') {
      const L = entre(rnd, 3, 7), l = entre(rnd, 2, Math.min(4, L));
      return { type, L, l, id: `re-${L}-${l}`, enonce: `Combien de carrés de 1 cm recouvrent ce rectangle ?${dessin(rectCarreaux(L, l, 30))}`, saisie: true, bonne: String(L * l) };
    }
    if (type === 'comparer') {
      const a = entre(rnd, 6, 12), b = rnd() < 0.25 ? a : a + choisir(rnd, [-2, -1, 1, 2]);
      if (b < 5) return null;
      const A = figureCarreaux(a, rnd, 6, 4), B = figureCarreaux(b, rnd, 6, 4);
      return { type, a, b, id: `co-${a}-${b}-${A.join('')}`, enonce: `Quelle figure a la plus grande aire ?${dessin(`<span class="ex-cote">${[[A, 'A'], [B, 'B']].map(([f, n]) => `<span class="ex-lot"><b>${n}</b>${quadrillage(f, [], { W: 6, H: 4 })}</span>`).join('')}</span>`)}`, choix: ['A', 'B', 'Elles ont la même aire'], bonne: a > b ? 'A' : b > a ? 'B' : 'Elles ont la même aire' };
    }
    if (type === 'aireperi') {
      const [phrase, rep] = choisir(rnd, SIT);
      return situation({ id: `ap-${phrase}`, histoire: phrase, question: 'Mesure-t-on l\'aire ou le périmètre ?', choix: ['l\'aire', 'le périmètre'], bonne: rep, pourquoi: rep === 'l\'aire' ? 'On recouvre toute la surface : c\'est l\'aire.' : 'On suit seulement le bord, le contour : c\'est le périmètre.' });
    }
    if (type === 'fil') {
      const p = choisir(rnd, [12, 16, 20]), dims = []; for (let L = p / 2 - 1; L >= p / 4; L--) dims.push([L, p / 2 - L]);
      const choix = melanger(dims.slice(0, 3), rnd), best = choix.reduce((x, y) => (y[0] * y[1] > x[0] * x[1] ? y : x));
      return { type, p, choix: choix.map(([L, l]) => choixDessin(`${L} sur ${l}`, `<span class="ex-lot"><b>${L} sur ${l}</b>${rectCarreaux(L, l, 16)}</span>`)), bonne: `${best[0]} sur ${best[1]}`, dims: choix, id: `fi-${p}-${choix.map((d) => d.join('x')).join('-')}`, enonce: `Avec un fil de <b>${p} cm</b>, on forme ces rectangles (même périmètre : ${p} cm). <b>Lequel a la plus grande aire ?</b>` };
    }
    const qui = prenom(rnd), L = entre(rnd, 4, 7), l = entre(rnd, 2, L - 1);
    if (niveau < 2) return probleme({ id: `pb-c-${L}-${l}`, histoire: `${qui} pose des carrelages carrés sur un sol rectangulaire : ${L} carrelages sur la longueur et ${l} sur la largeur.`, question: 'Combien de carrelages pose-t-' + il(qui) + ' ?', calcul: `${l} × ${L}`, bonne: String(L * l), cherche: 'le nombre de carrelages : des rangées pareilles.', etapes: [`${l} rangées de ${L} carrelages`, `${l} × ${L} = ${L * l}`], phrase: `${qui} pose ${L * l} carrelages.` });
    const k = entre(rnd, 2, 4);
    return probleme({ id: `pb-p-${L}-${l}-${k}`, histoire: `Un sol est couvert de ${l} rangées de ${L} carreaux. ${qui} ajoute ${k} rangées de ${L} carreaux.`, question: 'Combien de carreaux y a-t-il maintenant ?', calcul: `${l + k} × ${L}`, implicites: [l + k], bonne: String(L * (l + k)), cherche: 'le nombre de carreaux : des rangées pareilles.', etapes: [`${l} + ${k} = ${l + k} rangées`, `${l + k} × ${L} = ${L * (l + k)}`], phrase: `Il y a ${L * (l + k)} carreaux.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  const v = lireNombre(String(r ?? '').trim().replace(/\s*(carreaux|carrés|carrelages|cm²|cm2|unités)\.?$/i, ''));
  return v !== null && v === Number(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'compter') return `<p>Je compte les carreaux bleus un par un, sans en oublier : <b>${q.n}</b> carreaux. C'est l'aire de la figure.</p>`;
  if (q.type === 'rectangle') return `<p>${q.l} rangées de ${q.L} carrés, donc ${q.l} × ${q.L} = <b>${q.L * q.l}</b> carrés de 1 cm.</p>`;
  if (q.type === 'comparer') return `<p>A recouvre ${q.a} carreaux, B en recouvre ${q.b}. ${q.a === q.b ? 'Formes différentes, mais <b>même aire</b>.' : `La plus grande aire : <b>${q.bonne}</b>.`}</p>`;
  return `<p>Les aires : ${q.dims.map(([L, l]) => `${L} × ${l} = ${L * l}`).join(' ; ')} carreaux. Même périmètre, mais pas la même aire. La plus grande aire est celle du <b>${q.bonne}</b> (la forme la plus proche du carré).</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
