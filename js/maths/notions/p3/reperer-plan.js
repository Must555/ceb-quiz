// P3 · Géométrie · « Se repérer sur un plan ; quadrillage codé »
// (référentiel FWB, 3e primaire, bloc 1.1, p. 48-49 : situer selon son point de vue ou celui d'autrui ; tracer un
// déplacement ; situer et placer dans un quadrillage codé ; repérer sur un plan quadrillé les points de repère d'un
// déplacement et y indiquer l'itinéraire suivi). Mêmes exercices que la leçon de 4e (même plan codé : lettre, puis
// chiffre, ligne 1 en bas), sans « de face, de dos, de profil » (attendu de 4e) et avec des itinéraires plus courts.
import * as P4 from '../p4/reperer-plan-code.js';

export const { estJuste, explication, bravo } = P4;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le nom des cases, ce qu\'il y a dans une case', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Un ou deux déplacements, décrire un chemin', emoji: '1f680' },
  { nom: 'Défi', detail: 'Itinéraires avec des repères, ma droite et ta droite', emoji: '1f3c6' },
];
const NIV4 = [0, 1, 1]; // niveau de 4e utilisé pour chaque niveau de 3e
export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  for (let i = 0; i < 50; i++) {
    // Décrire un itinéraire (« chemin » de 4e : choisir la description qui mène de la maison au parc), dès l'Entrainement.
    const genres = deja.genres;
    if (niveau > 0 && (genres ? genres.has('chemin') && (genres.size === 1 || rnd() < 0.25) : rnd() < 0.25)) {
      deja.genres = new Set(['chemin']); // on demande ce type au module de 4e (niveau Défi, le seul qui l'a)
      try { return P4.creerQuestion(2, deja, rnd); } finally { if (genres) deja.genres = genres; else delete deja.genres; }
    }
    const q = P4.creerQuestion(NIV4[niveau] ?? 0, deja, rnd);
    const g = q.genre ?? q.type;
    // Pas de « de face, de dos, de profil » (4e) ; itinéraires à 3 repères (« repere ») seulement au Défi.
    if (g !== 'vue' && (g !== 'repere' || niveau === 2) && (g !== 'itin' || niveau > 0 || q.enonce.split('puis').length === 1)) return q;
  }
  return P4.creerQuestion(0, deja, rnd);
}
