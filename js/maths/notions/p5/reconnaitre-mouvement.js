// P5 · Géométrie · « Mouvements, symétrie ; agrandir × 2, réduire de moitié »
// (référentiel FWB, 5e primaire, bloc 1.3, p. 81-82 : identifier glisser, pivoter, retourner ; désigner l'image d'un
// motif par un mouvement donné — glissement, demi-tour, retournement ; tracer dans un quadrillage l'image d'une figure
// selon un axe de symétrie ; agrandissement double et réduction moitié dans un même quadrillage).
// Les motifs (5 carrés) n'ont aucune symétrie : glissé, retourné ou tourné d'un demi-tour, ils ne se ressemblent jamais.
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { MOTIFS, tourner, retourner, deplacer, grilleMotifs, plan, nomCase, agrandir } from '../../dessins-geo4.js';
import { dessin, choixDessin, situation, estJuste, pl } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Glissé, retourné ou demi-tour ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'L\'image par symétrie, × 2 et moitié', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le symétrique d\'une case, la bonne figure', emoji: '1f3c6' },
];
const MOUV = { glisser: 'il a glissé', retourner: 'il a été retourné', demitour: 'il a fait un demi-tour' };
const cle = (c) => [...c].map((p) => p.join('')).sort().join('.');
const taille = (c) => [Math.max(...c.map((p) => p[0])) + 1, Math.max(...c.map((p) => p[1])) + 1];
function motif(rnd) { let m = MOTIFS[choisir(rnd, Object.keys(MOTIFS))]; for (let i = entre(rnd, 0, 3); i > 0; i--) m = tourner(m); return rnd() < 0.5 ? retourner(m) : m; }
const seule = (a, c = 18) => { const [w, h] = taille(a); return grilleMotifs([[deplacer(a, 1, 1), 'm-bleu']], { W: w + 2, H: h + 2, c }); };
const VIE = [
  ['une photo qu\'on remet la tête en bas, sans la retourner', 'demi-tour', 'La photo tourne jusqu\'à avoir la tête en bas : c\'est un demi-tour.'],
  ['la grande aiguille d\'une horloge, de midi à midi et demi', 'demi-tour', 'L\'aiguille passe de 12 à 6 en tournant : elle fait un demi-tour.'],
  ['ton reflet dans un miroir', 'retournement', 'Dans le miroir, ta main droite devient une main gauche : c\'est un retournement.'],
  ['l\'empreinte d\'un tampon encreur', 'retournement', 'Le dessin du tampon est imprimé comme dans un miroir : c\'est un retournement.'],
  ['un tiroir qu\'on ouvre', 'glissement', 'Le tiroir avance tout droit sans tourner : c\'est un glissement.'],
  ['une valise sur un tapis roulant', 'glissement', 'La valise avance sans tourner ni se retourner : c\'est un glissement.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['quel', 'quel', 'vie', 'cote'], ['image', 'cote', 'quel', 'case'], ['case', 'bon', 'image', 'cote']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'quel') {
      const m = motif(rnd), k = choisir(rnd, ['glisser', 'retourner', 'demitour']);
      const im = k === 'glisser' ? m : k === 'demitour' ? tourner(tourner(m)) : rnd() < 0.5 ? retourner(m) : tourner(tourner(retourner(m)));
      const [w1, h1] = taille(m), [w2, h2] = taille(im), y1 = entre(rnd, 0, 6 - h1), y2 = entre(rnd, 0, 6 - h2), x2 = entre(rnd, w1 + 2, 13 - w2);
      if (x2 < w1 + 2) return null;
      return { type, k, id: `q-${k}-${cle(m)}-${cle(im)}-${y1}-${x2}-${y2}`, enonce: `Le motif bleu est devenu le motif orange. Quel mouvement a-t-il fait ?${dessin(grilleMotifs([[deplacer(m, 1, y1), 'm-bleu'], [deplacer(im, x2, y2), 'm-orange']], { W: 14, H: 6, c: 20 }))}`, choix: Object.values(MOUV), bonne: MOUV[k] };
    }
    if (type === 'vie') {
      const [o, k, pq] = choisir(rnd, VIE);
      return situation({ id: `v-${o}`, question: `Pour ${o}, quel est le mouvement ?`, choix: ['glissement', 'retournement', 'demi-tour'], bonne: k, pourquoi: pq });
    }
    if (type === 'image') { // symétrique par rapport à l'axe : la bonne image parmi trois
      const m = motif(rnd), [w, h] = taille(m), axe = 6, d = entre(rnd, 0, 2), x = axe - d - w, y = entre(rnd, 0, 5 - h);
      const M = deplacer(m, x, y), image = M.map(([a, b]) => [2 * axe - a - 1, b]);
      const glisse = deplacer(M, 2 * d + w, 0), decale = deplacer(image, choisir(rnd, [1, 2]), 0), demi = deplacer(tourner(tourner(m)), axe + d, y);
      const faux = melanger([glisse, decale, demi], rnd).slice(0, 2), k = entre(rnd, 0, 2), cands = [...faux]; cands.splice(k, 0, image);
      if (cands.some((c) => c.some(([a]) => a > 11) || c.some(([, b]) => b > 5)) || new Set(cands.map(cle)).size < 3) return null;
      const choix = cands.map((c, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${grilleMotifs([[M, 'm-bleu'], [c, 'm-orange']], { W: 12, H: 6, c: 17, axe })}`));
      return { type, id: `i-${cle(M)}-${cands.map(cle).join('|')}`, enonce: `Quelle est l'image (en orange) du motif bleu par la <b>symétrie</b> d'axe rouge ?${dessin(grilleMotifs([[M, 'm-bleu']], { W: 12, H: 6, c: 20, axe }))}`, choix, bonne: 'ABC'[k] };
    }
    if (type === 'case') { // le symétrique d'une case (axe vertical entre deux colonnes)
      const axe = entre(rnd, 2, 6), c = entre(rnd, Math.max(0, 2 * axe - 8), axe - 1), l = entre(rnd, 1, 5), ci = 2 * axe - c - 1;
      if (ci > 7) return null;
      return { type, axe, c, l, id: `c-${axe}-${c}-${l}`, enonce: `Dans quelle case arrive l'image de la case jaune par la symétrie d'axe rouge ? (Écris la lettre, puis le chiffre.)${dessin(plan({}, { W: 8, H: 5, axe, colorie: [nomCase(c, l)] }))}`, saisie: true, case: true, bonne: nomCase(ci, l) };
    }
    if (type === 'cote') { // la nouvelle mesure après × 2 ou moitié
      const reduire = niveau > 0 && rnd() < 0.5, a = reduire ? 2 * entre(rnd, 2, 6) : entre(rnd, 2, 6), b = reduire ? 2 * entre(rnd, 1, 4) : entre(rnd, 1, 4);
      if (a === b) return null;
      const dim = choisir(rnd, ['la longueur', 'la largeur']), v = dim === 'la longueur' ? Math.max(a, b) : Math.min(a, b);
      return { type, reduire, a, b, dim, v, id: `k-${reduire}-${a}-${b}-${dim}`, enonce: `Un rectangle mesure ${Math.max(a, b)} carreaux sur ${Math.min(a, b)}. On ${reduire ? '<b>le réduit de moitié</b>' : '<b>l\'agrandit deux fois (× 2)</b>'}. Combien de carreaux mesure maintenant ${dim} ?`, saisie: true, bonne: reduire ? v / 2 : 2 * v };
    }
    // la bonne figure : × 2 ou moitié
    const f = motif(rnd), reduire = rnd() < 0.5, grand = agrandir(f, 2);
    const [depart, bon] = reduire ? [grand, f] : [f, grand];
    const faux = reduire ? [agrandir(f, 2, 1), agrandir(f, 1, 2)] : [agrandir(f, 2, 1), agrandir(f, 1, 2), agrandir(f, 3)];
    const cands = melanger([bon, ...melanger(faux, rnd).slice(0, 2)], rnd);
    if (new Set(cands.map(cle)).size < 3 || cands.some((c) => taille(c)[0] > 9 || taille(c)[1] > 9)) return null;
    return { type: 'bon', reduire, id: `b-${reduire}-${cle(f)}-${cands.map(cle).join('|')}`, enonce: `Quelle figure est ${reduire ? '<b>la réduction de moitié</b>' : '<b>l\'agrandissement deux fois (× 2)</b>'} de la figure bleue ?${dessin(seule(depart, reduire ? 14 : 18))}`, choix: cands.map((c, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${seule(c, 11)}`)), bonne: 'ABC'[cands.indexOf(bon)] };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'quel') return `<p>${{ glisser: 'Le motif orange est tourné dans le même sens que le bleu : il a seulement <b>glissé</b>.', retourner: 'Le motif orange est le bleu vu dans un miroir : il a été <b>retourné</b>.', demitour: 'Le motif orange est le bleu mis la tête en bas, sans miroir : il a fait <b>un demi-tour</b>.' }[q.k]}</p>`;
  if (q.type === 'image') return `<p>Chaque carré va de l'autre côté de l'axe, à la même distance (je compte les carreaux depuis l'axe). C'est l'image <b>${q.bonne}</b>.</p>`;
  if (q.type === 'case') { const d = q.axe - q.c; return `<p>La case jaune est à ${pl(d, 'colonne')} à gauche de l'axe. Son image est à ${pl(d, 'colonne')} à droite de l'axe, sur la même ligne : <b>${q.bonne}</b>.</p>`; }
  if (q.type === 'cote') return `<p>${q.reduire ? `Réduire de moitié, c'est diviser chaque longueur par 2 : ${q.v} : 2 = <b>${q.bonne}</b>` : `Agrandir deux fois, c'est multiplier chaque longueur par 2 : ${q.v} × 2 = <b>${q.bonne}</b>`} carreaux.</p>`;
  return `<p>${q.reduire ? 'Chaque longueur est divisée par 2' : 'Chaque longueur est multipliée par 2'}, dans les deux sens, et la forme reste la même : c'est la figure <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : q.type === 'case' ? `C'est bien ${q.bonne}.` : '');
