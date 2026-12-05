// P4 · Géométrie · « Agrandir et réduire dans un quadrillage »
// (référentiel FWB, 4e primaire, bloc 1.3, p. 66 : réaliser des agrandissements et des réductions de figures ;
// tracer l'image dans un quadrillage agrandi ou réduit).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { grilleMotifs, agrandir, tourner, deplacer } from '../../dessins-geo4.js';
import { dessin, choixDessin, estJuste } from './geo.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: '× 2 : compter les carreaux', emoji: '1f331' },
  { nom: 'Entrainement', detail: '× 3, : 2, le bon agrandissement', emoji: '1f680' },
  { nom: 'Défi', detail: 'Agrandie, réduite ou déformée ?', emoji: '1f3c6' },
];
const rect = (a, b) => { const c = []; for (let x = 0; x < a; x++) for (let y = 0; y < b; y++) c.push([x, y]); return c; };
const FORMES = [
  () => rect(2, 1), () => rect(3, 1), () => rect(2, 3), () => rect(3, 2),
  () => [[0, 0], [0, 1], [0, 2], [1, 2]], () => [[0, 0], [1, 0], [2, 0], [1, 1]], () => [[0, 0], [0, 1], [1, 1], [0, 2], [1, 2], [2, 2]], () => [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], () => [[0, 0], [1, 0], [1, 1], [2, 1]],
];
const taille = (c) => [Math.max(...c.map((p) => p[0])) + 1, Math.max(...c.map((p) => p[1])) + 1];
const cle = (c) => c.map((p) => p.join('')).sort().join('.');
// Une forme de base (tournée au hasard).
function base(rnd) { let f = choisir(rnd, FORMES)(); for (let i = entre(rnd, 0, 3); i > 0; i--) f = tourner(f); return f; }
// Deux figures côte à côte dans un quadrillage (bleue puis orange).
function duo(a, b, c = 16) {
  const [wa, ha] = taille(a), [wb, hb] = taille(b), H = Math.max(ha, hb) + 2;
  return grilleMotifs([[deplacer(a, 1, H - 1 - ha), 'm-bleu'], [deplacer(b, wa + 3, H - 1 - hb), 'm-orange']], { W: wa + wb + 4, H, c });
}
const seule = (a, c = 20) => { const [w, h] = taille(a); return grilleMotifs([[deplacer(a, 1, 1), 'm-bleu']], { W: w + 2, H: h + 2, c }); };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['cote', 'cote', 'nature', 'probleme'], ['facteur', 'bon', 'cote', 'probleme'], ['bon', 'nature', 'facteur', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), f = base(rnd), [w, h] = taille(f);
    if (type === 'cote') {
      const reduire = niveau > 0 && rnd() < 0.4, k = reduire ? 2 : niveau === 0 ? 2 : entre(rnd, 2, 3), fig = reduire ? agrandir(f, 2) : f, [W] = taille(fig);
      if (W < 2 || (reduire && W < 4)) return null;
      return { type, k, reduire, n: W, id: `c-${cle(fig)}-${k}-${reduire}`, enonce: `Cette figure mesure <b>${W} carreaux de large</b>. On ${reduire ? 'divise ses longueurs par 2 (2 fois plus petite)' : `l'agrandit × ${k} (${k} fois plus grande)`}. Combien de carreaux de large mesurera-t-elle ?${dessin(seule(fig))}`, saisie: true, bonne: String(reduire ? W / 2 : W * k) };
    }
    if (type === 'facteur') {
      const k = entre(rnd, 2, 3), reduire = rnd() < 0.3, [a, b] = reduire ? [agrandir(f, 2), f] : [f, agrandir(f, k)];
      if (taille(a)[0] + taille(b)[0] > 14) return null;
      return { type, k: reduire ? 2 : k, reduire, id: `f-${cle(f)}-${reduire ? 'r' : k}`, enonce: `La figure bleue a été ${reduire ? 'réduite' : 'agrandie'} : c'est la figure orange. ${reduire ? 'Par combien a-t-on divisé' : 'Par combien a-t-on multiplié'} les longueurs ?${dessin(duo(a, b))}`, saisie: true, bonne: String(reduire ? 2 : k), ...(() => { const i = taille(a)[0] >= 2 ? 0 : 1; return { dim: i ? 'la hauteur' : 'la largeur', w: taille(a)[i], w2: taille(b)[i] }; })() };
    }
    if (type === 'nature') {
      const s = choisir(rnd, ['agr', 'red', 'def']), k = 2;
      const [a, b] = s === 'agr' ? [f, agrandir(f, k)] : s === 'red' ? [agrandir(f, 2), f] : [f, rnd() < 0.5 ? agrandir(f, 2, 1) : agrandir(f, 1, 2)];
      const choix = ['un agrandissement', 'une réduction', 'ni l\'un ni l\'autre : la forme a changé'];
      return { type, s, id: `n-${cle(a)}-${cle(b)}`, enonce: `La figure orange est-elle un agrandissement ou une réduction de la figure bleue ?${dessin(duo(a, b))}`, choix, bonne: choix[['agr', 'red', 'def'].indexOf(s)] };
    }
    if (type === 'bon') {
      const k = niveau === 2 ? entre(rnd, 2, 3) : 2, bon = agrandir(f, k), faux = [agrandir(f, k, 1), agrandir(f, 1, k), agrandir(f, k, k === 2 ? 3 : 2)];
      const cands = melanger([bon, ...melanger(faux, rnd).slice(0, 2)], rnd);
      if (new Set(cands.map(cle)).size < 3 || cands.some((c) => taille(c)[0] > 9 || taille(c)[1] > 9)) return null;
      const choix = cands.map((c, i) => choixDessin('ABC'[i], `<b>${'ABC'[i]}</b>${seule(c, 13)}`));
      return { type, k, id: `b-${cle(f)}-${k}-${cands.map(cle).join('|')}`, enonce: `Quelle figure est l'agrandissement <b>× ${k}</b> de la figure bleue ?${dessin(seule(f))}`, choix, bonne: 'ABC'[cands.indexOf(bon)], w, h };
    }
    // Problèmes : photo agrandie, dessin réduit.
    const qui = prenom(rnd);
    if (rnd() < 0.6) {
      const k = entre(rnd, 2, 4), n = entre(rnd, 2, 9);
      return probleme({ id: `pb-a-${k}-${n}`, histoire: `${qui} agrandit une photo pour qu'elle soit ${k} fois plus grande. Sur la petite photo, le chat mesure ${n} cm de haut.`, question: 'Combien mesure-t-il sur la grande photo (en cm) ?', calcul: `${n} × ${k}`, bonne: String(n * k), cherche: `toutes les longueurs sont multipliées par ${k}.`, etapes: [`${n} × ${k} = ${n * k}`], phrase: `Sur la grande photo, le chat mesure ${n * k} cm.` });
    }
    const n = 2 * entre(rnd, 3, 12);
    return probleme({ id: `pb-r-${n}`, histoire: `${qui} réduit son dessin pour qu'il soit 2 fois plus petit. Sur le grand dessin, la maison mesure ${n} cm de large.`, question: 'Combien mesure-t-elle sur le petit dessin (en cm) ?', calcul: `${n} : 2`, bonne: String(n / 2), cherche: 'toutes les longueurs sont divisées par 2.', etapes: [`${n} : 2 = ${n / 2}`], phrase: `Sur le petit dessin, la maison mesure ${n / 2} cm.` });
  });
}

export { estJuste };

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'cote') return `<p>${q.reduire ? `Réduire de moitié, c'est diviser toutes les longueurs par 2. ${q.n} : 2 = <b>${q.n / 2}</b> carreaux de large.` : `Agrandir × ${q.k}, c'est multiplier toutes les longueurs par ${q.k}. ${q.n} × ${q.k} = <b>${q.n * q.k}</b> carreaux de large.`}</p>`;
  if (q.type === 'facteur') return `<p>Je compare ${q.dim} : ${q.w} carreaux pour la bleue, ${q.w2} pour l'orange. ${q.reduire ? `${q.w} : ${q.w2} = <b>2</b>` : `${q.w} × ${q.k} = ${q.w2}, donc on a multiplié par ${q.k} : <b>× ${q.k}</b>`}. Tous les autres côtés ont changé de la même façon.</p>`;
  if (q.type === 'nature') return `<p>${q.s === 'agr' ? 'Tous les côtés sont 2 fois plus longs, la forme est la même : c\'est <b>un agrandissement</b>.' : q.s === 'red' ? 'Tous les côtés sont 2 fois plus courts, la forme est la même : c\'est <b>une réduction</b>.' : 'Seule la largeur ou seule la hauteur a été allongée : la figure est déformée. <b>Ni l\'un ni l\'autre</b> : dans un agrandissement, tous les côtés changent de la même façon.'}</p>`;
  return `<p>Dans l'agrandissement × ${q.k}, <b>tous</b> les côtés sont multipliés par ${q.k} : la largeur (${q.w} → ${q.w * q.k}) et la hauteur (${q.h} → ${q.h * q.k}). C'est la figure <b>${q.bonne}</b> ; les autres sont déformées.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
