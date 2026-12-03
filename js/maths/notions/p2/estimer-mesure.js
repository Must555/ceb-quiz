// P2 · Grandeurs et mesures · « Estimer une mesure »
// (référentiel FWB, 2e primaire, bloc 2.2, p. 41 : choisir parmi plusieurs estimations la plus plausible (m, cm, kg,
// secondes) et justifier ; estimer puis mesurer ; établir une collection d'objets de référence).
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, il } from '../../contextes.js';
import { estJuste, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // chaque question est une petite situation à juger
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'La mesure possible (cm, m)', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Aussi kg et secondes ; l\'objet de référence', emoji: '1f680' },
  { nom: 'Défi', detail: 'Trop grand, trop petit ou possible ?', emoji: '1f3c6' },
];
// [objet, mesure possible, deux mesures impossibles, référence pour l'explication]
const LONG = [
  ['un crayon', '15 cm', ['2 cm', '3 m'], 'plus petit qu\'une latte de 30 cm, plus grand qu\'un doigt'],
  ['une porte', '2 m', ['20 cm', '20 m'], 'un peu plus grande qu\'un adulte'],
  ['une main d\'enfant', '12 cm', ['1 cm', '1 m'], 'un peu moins de la moitié d\'une latte de 30 cm'],
  ['la longueur d\'une voiture', '4 m', ['4 cm', '40 m'], 'à peu près quatre grands pas d\'adulte'],
  ['un cahier', '30 cm', ['3 cm', '30 m'], 'à peu près une latte de 30 cm'],
  ['la hauteur d\'une table', '1 m', ['10 cm', '10 m'], 'un peu moins haut qu\'un enfant de 7 ans'],
  ['une cuillère à soupe', '20 cm', ['2 cm', '2 m'], 'un peu moins qu\'une latte de 30 cm'],
  ['la longueur d\'une classe', '8 m', ['8 cm', '80 m'], 'plusieurs grands pas d\'adulte'],
  ['une gomme', '4 cm', ['1 cm', '4 m'], 'la largeur de quatre doigts'],
  ['la hauteur d\'un arbre de la cour', '10 m', ['10 cm', '90 m'], 'bien plus haut qu\'une maison d\'un étage'],
  ['un lit', '2 m', ['2 cm', '20 m'], 'un peu plus grand qu\'un adulte couché'],
  ['une fourchette', '20 cm', ['2 cm', '2 m'], 'un peu moins qu\'une latte de 30 cm'],
];
const MASSE = [
  ['un chat', '4 kg', ['40 kg', '90 kg'], 'bien plus léger qu\'un enfant de 7 ans (environ 25 kg)'],
  ['un enfant de 7 ans', '25 kg', ['2 kg', '90 kg'], 'environ 25 paquets de sucre de 1 kg'],
  ['un sac de pommes de terre', '5 kg', ['50 kg', '90 kg'], 'environ 5 paquets de sucre'],
  ['une pastèque', '3 kg', ['30 kg', '90 kg'], 'environ 3 paquets de sucre'],
  ['un adulte', '70 kg', ['7 kg', '1 kg'], 'bien plus lourd qu\'un enfant de 25 kg'],
  ['un cartable rempli', '3 kg', ['30 kg', '80 kg'], 'environ 3 paquets de sucre'],
  ['un chien moyen', '15 kg', ['1 kg', '90 kg'], 'plus léger qu\'un enfant de 7 ans'],
  ['un melon', '1 kg', ['10 kg', '50 kg'], 'à peu près un paquet de sucre'],
];
const DUREE = [
  ['lacer ses chaussures', '20 secondes', ['20 heures', '2 heures'], 'c\'est très court'],
  ['taper 10 fois dans les mains', '5 secondes', ['5 heures', '50 minutes'], 'c\'est très court'],
  ['remplir un verre d\'eau', '5 secondes', ['5 heures', '50 minutes'], 'c\'est très court'],
  ['enfiler un pull', '10 secondes', ['10 heures', '90 minutes'], 'c\'est très court'],
  ['se brosser les dents', '2 minutes', ['2 heures', '2 secondes'], 'quelques minutes'],
  ['manger une tartine', '5 minutes', ['5 secondes', '5 heures'], 'quelques minutes'],
  ['dormir toute une nuit', '10 heures', ['10 secondes', '10 minutes'], 'très long : plusieurs heures'],
  ['regarder un dessin animé', '20 minutes', ['20 secondes', '20 heures'], 'quelques minutes'],
];
const REF = [
  ['Quel objet mesure environ 1 cm de large ?', ['un doigt', 'une porte', 'une table'], 'un doigt', 'Un doigt fait à peu près 1 cm de large.'],
  ['Quel objet mesure environ 30 cm ?', ['une latte', 'une fourmi', 'un autobus'], 'une latte', 'Une latte d\'école mesure souvent 30 cm.'],
  ['Quel objet mesure environ 2 m de haut ?', ['une porte', 'un livre', 'une gomme'], 'une porte', 'Une porte fait à peu près 2 m de haut.'],
  ['Quel objet pèse environ 1 kg ?', ['un paquet de sucre', 'une feuille', 'une vache'], 'un paquet de sucre', 'Un paquet de sucre pèse à peu près 1 kg.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['long', 'long', 'reference'], ['long', 'masse', 'duree', 'reference'], ['juger', 'masse', 'duree', 'juger', 'long']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'reference') { const [question, choix, bonne, pourquoi] = choisir(rnd, REF); return situation({ id: `r-${question}`, question, choix: melanger(choix, rnd), bonne, pourquoi }); }
    if (type === 'long' || type === 'masse' || type === 'duree') {
      const [o, bonne, faux, ref] = choisir(rnd, { long: LONG, masse: MASSE, duree: DUREE }[type]);
      const q = type === 'duree' ? `Combien de temps faut-il pour ${o}, à peu près ?` : type === 'masse' ? `Combien pèse ${o}, à peu près ?` : o.startsWith('la ') ? `Quelle est ${o}, à peu près ?` : `Combien mesure ${o}, à peu près ?`;
      return situation({ id: `${type}-${o}`, question: q, choix: melanger([bonne, ...faux], rnd), bonne, pourquoi: `${bonne} : ${ref}. Les autres mesures ne sont pas possibles pour cet objet.` });
    }
    // juger une estimation : trop petite, trop grande ou possible (les faux sont [plus petit, plus grand])
    const liste = [...LONG, MASSE[1], MASSE[4]], [o, bonne, [petit, gros], ref] = choisir(rnd, liste), qui = prenom(rnd), k = choisir(rnd, ['possible', 'trop petite', 'trop grande']);
    const dit = { possible: bonne, 'trop petite': petit, 'trop grande': gros }[k];
    return situation({ id: `j-${o}-${dit}`, histoire: `${qui} estime : « ${o[0].toUpperCase() + o.slice(1)}, c'est environ ${dit}. »`, question: 'Son estimation est…', choix: ['possible', 'trop petite', 'trop grande'], bonne: k, pourquoi: `Une bonne estimation est environ ${bonne} (${ref}). ${k === 'possible' ? `${il(qui) === 'elle' ? 'Elle' : 'Il'} a bien estimé.` : `${dit}, c'est beaucoup ${k === 'trop petite' ? 'trop peu' : 'trop'}.`}` });
  });
}

export function explication(q) { return `<p>${q.pourquoi}</p>`; }
export const bravo = (q) => q.pourquoi;
