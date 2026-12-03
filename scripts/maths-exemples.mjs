// Dessins des « Exemples expliqués » (Mission Maths) : clé « annee/id » → un dessin (HTML ou SVG) par exemple, dans
// l'ordre des exemples (null = pas de dessin). Les dessins viennent des mêmes fonctions que les exercices.
// Les chemins d'images (absolus sur le disque au moment de la génération) sont rendus relatifs par maths.mjs.
import { grilleNC } from '../js/maths/dessins-p2.js';
import { diagramme } from '../js/maths/dessins-geo4.js';

const BASE = new URL('../assets/emoji/', import.meta.url).href;
const img = (code) => `<img src="${BASE}${code}.webp" alt="" width="34" height="34">`;
const groupe = (titre, codes) => `<span class="ensemble"><b>${titre}</b><span>${codes.map(img).join('')}</span></span>`;

export default {
  'p2/ensembles-arbre-tableau-diagramme': [
    `<span class="ensembles">${groupe('Groupe 1', ['1f34e', '1f353', '1f345'])}${groupe('Groupe 2', ['1f34c', '1f34b'])}</span>`,
    diagramme([['chat', 6], ['chien', 4], ['lapin', 2]]),
  ],
  'p2/reperer-dans-quadrillage': [
    // La maison en 2e colonne, 1re ligne ; l'étoile 2 cases à droite et 1 case au-dessus : 4e colonne, 2e ligne.
    grilleNC(5, 3, [[2, 1, '1f3e0'], [4, 2, '2b50']], { marque: [[3, 1], [4, 1]] }),
    grilleNC(5, 3, [], { marque: [[1, 2], [2, 2], [3, 2], [4, 2], [5, 2]] }),
  ],
};
