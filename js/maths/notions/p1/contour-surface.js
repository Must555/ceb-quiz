// P1 · Grandeurs et mesures · « Contour et surface »
// (référentiel FWB, 1re primaire, bloc 2.3, p. 29 : montrer le contour d'une figure et montrer sa surface).
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { figure, NOMS_FORMES } from '../../dessins-mesures.js';
import { estJuste, dessin, choixDessin, situation } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le tour ou l\'intérieur ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Dans la vie de tous les jours', emoji: '1f680' },
  { nom: 'Défi', detail: 'Tout le contour ? Toute la surface ?', emoji: '1f3c6' },
];

const FORMES = Object.keys(NOMS_FORMES);
// Situations de tous les jours : [phrase, 'contour' | 'surface'].
const SITUATIONS = [
  ['Papa pose une clôture tout autour du jardin.', 'contour'], ['Maman met un ruban tout autour du cadeau.', 'contour'],
  ['Les enfants courent tout autour de la cour.', 'contour'], ['On colle un galon tout le long du bord de la nappe.', 'contour'],
  ['La fourmi marche sur le bord de la feuille et revient à son départ.', 'contour'], ['On met un cadre tout autour du dessin.', 'contour'],
  ['On peint tout le mur de la classe.', 'surface'], ['On couvre le livre avec du papier.', 'surface'], ['On sème de l\'herbe sur tout le terrain.', 'surface'],
  ['On pose une nappe sur toute la table.', 'surface'], ['On colorie tout l\'intérieur du dessin.', 'surface'], ['On pose du carrelage sur tout le sol de la cuisine.', 'surface'],
];
const MOTS = { contour: 'Le contour', surface: 'La surface' };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['ou', 'ou', 'quoi', 'situation'], ['situation', 'situation', 'ou', 'quoi'], ['complet', 'situation', 'ou', 'complet']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const f = choisir(rnd, FORMES);
    if (type === 'ou') {
      const cherche = choisir(rnd, ['contour', 'surface']);
      const modes = niveau === 2 ? [cherche, cherche === 'contour' ? 'bord-partiel' : 'interieur-partiel', cherche === 'contour' ? 'surface' : 'contour'] : ['contour', 'surface', 'rien'];
      return { type, f, cherche, id: `o-${f}-${cherche}-${niveau === 2}`, enonce: `Où ${cherche === 'contour' ? 'le contour' : 'la surface'} ${niveau === 2 ? (cherche === 'surface' ? 'entière ' : 'entier ') : ''}est-${cherche === 'contour' ? 'il' : 'elle'} colorié${cherche === 'surface' ? 'e' : ''} ?`, choix: melanger(modes.map((m) => choixDessin(m, figure(f, m))), rnd), bonne: cherche, bonneTexte: `le dessin où ${cherche === 'contour' ? 'tout le tour est colorié' : 'tout l\'intérieur est colorié'}` };
    }
    if (type === 'quoi') {
      const m = choisir(rnd, ['contour', 'surface']);
      return { type, f, m, id: `q-${f}-${m}`, enonce: `Qu'est-ce qui est colorié ?${dessin(figure(f, m))}`, choix: ['Le contour', 'La surface'], bonne: MOTS[m] };
    }
    if (type === 'complet') {
      const m = choisir(rnd, ['contour', 'bord-partiel', 'surface', 'interieur-partiel']);
      const quoi = m === 'contour' || m === 'bord-partiel' ? 'contour' : 'surface';
      const oui = m === 'contour' || m === 'surface';
      return { type, f, m, id: `c-${f}-${m}`, enonce: `${quoi === 'contour' ? 'Tout le contour' : 'Toute la surface'} est-${quoi === 'contour' ? 'il' : 'elle'} colorié${quoi === 'surface' ? 'e' : ''} ?${dessin(figure(f, m))}`, choix: ['Oui', 'Non'], bonne: oui ? 'Oui' : 'Non', quoi };
    }
    const [phrase, rep] = choisir(rnd, SITUATIONS);
    return situation({ id: `s-${phrase}`, histoire: phrase, question: 'Est-ce le contour ou la surface ?', choix: ['Le contour', 'La surface'], bonne: MOTS[rep], pourquoi: rep === 'contour' ? 'On fait le <b>tour</b>, on suit le bord : c\'est le contour.' : 'On couvre <b>tout l\'intérieur</b> : c\'est la surface.' });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'ou') return `<p>${q.cherche === 'contour' ? 'Le contour, c\'est <b>tout le tour</b> de la figure.' : 'La surface, c\'est <b>tout l\'intérieur</b> de la figure.'}</p>${dessin(figure(q.f, q.cherche))}`;
  if (q.type === 'quoi') return `<p>${q.m === 'contour' ? 'Seul le bord est colorié : c\'est le <b>contour</b>.' : 'Tout l\'intérieur est colorié : c\'est la <b>surface</b>.'}</p>`;
  const plein = q.quoi === 'contour' ? 'contour' : 'surface';
  return `<p>${q.bonne === 'Oui' ? `Oui, ${q.quoi === 'contour' ? 'tout le tour est colorié' : 'tout l\'intérieur est colorié'}.` : `Non : ${q.quoi === 'contour' ? 'il manque un morceau du tour' : 'une partie de l\'intérieur n\'est pas coloriée'}. ${q.quoi === 'contour' ? 'Tout le contour' : 'Toute la surface'}, c'est ceci :`}</p>${q.bonne === 'Non' ? dessin(figure(q.f, plein)) : ''}`;
}

export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
