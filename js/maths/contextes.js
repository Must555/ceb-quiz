// Contextes des problèmes de Mission Maths : prénoms (règle du projet : uniquement des prénoms français),
// et mise en forme commune d'un problème et de sa correction.
import { choisir } from './outils.js';

export const PRENOMS = ['Léa', 'Lucas', 'Emma', 'Hugo', 'Chloé', 'Louis', 'Camille', 'Jules', 'Manon', 'Arthur',
  'Zoé', 'Gabriel', 'Juliette', 'Nathan', 'Clara', 'Théo', 'Alice', 'Victor', 'Margaux', 'Paul', 'Lucie', 'Maxime'];

const FILLES = new Set(['Léa', 'Emma', 'Chloé', 'Camille', 'Manon', 'Zoé', 'Juliette', 'Clara', 'Alice', 'Margaux', 'Lucie']);
// Pronom sujet d'un prénom de la liste : « Léa a-t-elle… », « Hugo a-t-il… ».
export const il = (p) => (FILLES.has(p) ? 'elle' : 'il');

export const prenom = (rnd) => choisir(rnd, PRENOMS);
export function deuxPrenoms(rnd) {
  const a = prenom(rnd);
  let b;
  do { b = prenom(rnd); } while (b === a);
  return [a, b];
}

// Problème : énoncé (texte) + question ; calcul (texte évaluable, ex. « 8 × 7 ») ; réponse (texte) ; phrase réponse.
//   cherche : ce que l'on cherche ; etapes : lignes de calcul ; phrase : réponse rédigée.
// Élision devant un prénom : « de Alice » → « d'Alice », « que Emma » → « qu'Emma », « de Hugo » → « d'Hugo ».
export const elider = (s) => (typeof s === 'string' ? s.replace(/\b([Dd]e|[Qq]ue) (?=[AEIOUÉH][a-zéèëï])/g, (m, mot) => `${mot.slice(0, -1)}'`).replace(/\b([Qq]u)e (?=(une?|il|elle)\b)/g, "$1'") : s);

export function probleme({ id, histoire, question, calcul, bonne, k = 0, cherche, etapes, phrase, choix, ...autres }) {
  [histoire, question, cherche, phrase] = [histoire, question, cherche, phrase].map(elider);
  etapes = etapes?.map(elider);
  if (choix && typeof bonne === 'string' && choix.includes(bonne)) { choix = choix.map(elider); bonne = elider(bonne); }
  return {
    type: 'probleme', id, calcul, k, cherche, etapes, phrase, ...autres,
    enonce: `<span class="histoire">${histoire}</span> <b>${question}</b>`,
    ...(choix ? { choix } : { saisie: true }), bonne,
  };
}

export function explicationProbleme(q) {
  return `<p><b>Je cherche :</b> ${q.cherche}</p><ol class="etapes-calc">${q.etapes.map((x) => `<li>${x}</li>`).join('')}</ol><p><b>Réponse :</b> ${q.phrase}</p>`;
}
