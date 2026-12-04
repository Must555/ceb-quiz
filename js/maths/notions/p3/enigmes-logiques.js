// P3 · Données et logique · « Énigmes logiques (16 cases) »
// (référentiel FWB, 3e primaire, bloc 4.1, p. 62 : résoudre des problèmes de logique déductive en complétant un tableau à
// double entrée limité à seize cases). Mêmes énigmes qu'en 4e (chacune vérifiée : une seule solution), plus un exercice
// de 3e : « une case sûre » (ce qu'un ou trois indices permettent d'affirmer à coup sûr).
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { PRENOMS } from '../../contextes.js';
import { tableau2 } from '../../dessins-geo.js';
import { dessin, estJuste } from '../p4/geo.js';
import * as P4 from '../p4/enigmes-logiques.js';

export { estJuste, SANS_PROBLEME } from '../p4/enigmes-logiques.js';
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Une case sûre, des indices « oui »', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Une case sûre, des indices « oui » et « non »', emoji: '1f680' },
  { nom: 'Défi', detail: 'Presque uniquement des indices « non »', emoji: '1f3c6' },
];
const PHRASE = (th, oui, p, c) => (oui ? th.a : th.na)(p, th.choses[c]);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const g = deja.genres;
  const sure = niveau < 2 && (g ? g.has('sure') && (!g.has('enigme') || rnd() < 0.4) : rnd() < 0.4);
  if (!sure) return P4.creerQuestion(niveau, deja, rnd);
  return sansDoublon(deja, () => {
    choisirType(rnd, ['sure']);
    const t = P4.THEMES.indexOf(choisir(rnd, P4.THEMES)), th = P4.THEMES[t], enf = melanger([...PRENOMS], rnd).slice(0, 4);
    const [c1, c2, c3, c4] = melanger([0, 1, 2, 3], rnd), sorte = choisir(rnd, niveau ? ['ligne', 'colonne'] : ['oui', 'ligne']);
    // indices : [enfant, chose, oui] ; propositions : [texte, sûr ?] — une seule est sûre.
    let indices, vrai, faux, inconnu;
    if (sorte === 'oui') { // « A a c1 » → sûr : B n'a pas c1
      indices = [[0, c1, true]];
      vrai = PHRASE(th, false, enf[1], c1); faux = PHRASE(th, false, enf[0], c1); inconnu = PHRASE(th, true, enf[1], c2);
    } else if (sorte === 'ligne') { // A n'a pas c1, c2, c3 → sûr : A a c4
      indices = [[0, c1, false], [0, c2, false], [0, c3, false]];
      vrai = PHRASE(th, true, enf[0], c4); faux = PHRASE(th, true, enf[0], c1); inconnu = PHRASE(th, true, enf[1], c2);
    } else { // A, B, C n'ont pas c1 → sûr : D a c1
      indices = [[0, c1, false], [1, c1, false], [2, c1, false]];
      vrai = PHRASE(th, true, enf[3], c1); faux = PHRASE(th, true, enf[0], c1); inconnu = PHRASE(th, true, enf[1], c2);
    }
    indices = melanger(indices, rnd);
    const grille = tableau2(enf, th.titres, enf.map((_, e) => th.titres.map((__, c) => { const x = indices.find(([ie, ic]) => ie === e && ic === c); return x ? (x[2] ? '✓' : '✗') : '&nbsp;'; })));
    const lignes = indices.map(([e, c, oui]) => PHRASE(th, oui, enf[e], c));
    return { type: 'sure', sorte, t, enf, c1, c4, id: `s-${t}-${sorte}-${enf.join('')}-${c1}${c2}${c3}`, enonce: `Lis ${lignes.length > 1 ? 'les indices' : 'l\'indice'}. Chaque enfant a une seule réponse, et elles sont toutes différentes.<ul class="indices">${lignes.map((l) => `<li>${l}</li>`).join('')}</ul><b>Qu'est-ce qui est sûr ?</b>${dessin(grille)}`, choix: melanger([vrai, faux, inconnu], rnd), bonne: vrai, faux, inconnu };
  });
}

export function explication(q) {
  if (q.type !== 'sure') return P4.explication(q);
  const th = P4.THEMES[q.t], ch = th.titres[q.c1];
  const pourquoi = q.sorte === 'oui' ? `${PHRASE(th, true, q.enf[0], q.c1).replace(/\.$/, '')}, et les réponses sont toutes différentes : je mets ✗ dans le reste de la colonne « ${ch} ».`
    : q.sorte === 'ligne' ? `La ligne de ${q.enf[0]} a trois ✗ : il ne reste qu'une case, « ${th.titres[q.c4]} ».`
      : `La colonne « ${ch} » a trois ✗ : il ne reste que la case de ${q.enf[3]}.`;
  return `<p>${pourquoi} Donc : <b>${q.bonne}</b></p><p>« ${q.faux} » est faux : ${q.sorte === 'oui' ? 'l\'indice dit le contraire' : 'un indice dit le contraire'}. « ${q.inconnu} » n'est pas sûr : aucun indice ne le dit.</p>`;
}
export const bravo = (q) => (q.type === 'sure' ? 'Bien raisonné : c\'est la seule case sûre.' : P4.bravo(q));
