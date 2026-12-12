// Outils communs aux exercices de 1re primaire (nombres jusqu'à 20, comptine jusqu'à 39).
// Réponses : un nombre tapé sur le pavé, ou une proposition touchée (texte ou dessin { v, html }).
import { lireNombre, melanger } from '../../outils.js';
import { OBJETS } from '../../dessins.js';
import { elider } from '../../contextes.js';

export const LIMITE = 20; // champ des nombres et des calculs en P1 (référentiel, p. 31-33)
export const COMPTINE = 39; // chaine orale

// Unités : si l'élève écrit une unité, elle doit être la bonne (« 8 mètres » est refusé pour 8 cm).
// L'unité attendue vient de q.unite, ou de la phrase réponse du problème (« Il faut 46 m de clôture. »).
const UNITES = { cm: 'cm', centimetre: 'cm', m: 'm', metre: 'm', km: 'km', kilometre: 'km', mm: 'mm', millimetre: 'mm', kg: 'kg', kilo: 'kg', kilogramme: 'kg', g: 'g', gramme: 'g', l: 'l', litre: 'l', cl: 'cl', centilitre: 'cl', s: 's', sec: 's', seconde: 's', min: 'min', minute: 'min', h: 'h', heure: 'h', '€': '€', euro: '€', c: 'c', centime: 'c', an: 'an', jour: 'jour' };
const sansAccent = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const unite = (mot) => (mot ? UNITES[mot] ?? UNITES[mot.replace(/s$/, '')] ?? null : null);
export function uniteAttendue(q) {
  if (q.unite) return unite(sansAccent(q.unite));
  const m = sansAccent(q.phrase).match(new RegExp(`(?:^|\\D)${q.bonne}\\s*([a-z€]+)`));
  return unite(m?.[1]);
}
export function estJuste(q, reponse) {
  if (q.choix) return String(reponse) === String(q.bonne);
  const tapee = unite(sansAccent(reponse).trim().match(/\d\s*([a-z€]+)\.?$/)?.[1]), attendue = tapee ? uniteAttendue(q) : null;
  if (tapee && attendue && tapee !== attendue) {
    const v = lireNombre(reponse), k = { 'm>cm': 100, 'kg>g': 1000, 'l>cl': 100, 'min>s': 60, 'h>min': 60, '€>c': 100 }[`${tapee}>${attendue}`];
    return k !== undefined && v !== null && v * k === Number(q.bonne); // « 1 m » accepté pour 100 cm
  }
  return lireNombre(reponse) === Number(q.bonne);
}

// Propositions : la bonne + des voisins plausibles (uniques, entre min et max), mélangées.
export function propositions(rnd, bonne, candidats, { n = 3, min = 0, max = LIMITE } = {}) {
  const autres = [...new Set(candidats.filter((c) => c !== bonne && c >= min && c <= max))];
  return melanger([bonne, ...melanger(autres, rnd).slice(0, n - 1)], rnd).map(String);
}

// Trouver ce qui manque (a + … = n), avec une stratégie courte :
// avancer (5 pas au plus), reculer depuis n (on enlève a, 5 au plus), sinon passer par 10.
export function completerTexte(a, n) {
  const m = n - a;
  if (m <= 5) return `Je pars de ${a} et j'avance jusqu'à ${n} : ${Array.from({ length: m }, (_, i) => a + 1 + i).join(', ')}. J'ai avancé de <b>${m}</b>.`;
  if (a <= 5) return `L'ordre ne change rien : je cherche ${a} + … = ${n}, c'est comme … + ${a} = ${n}. Je pars de ${n} et je recule de ${a} : ${Array.from({ length: a }, (_, i) => n - 1 - i).join(', ')}. Il manque <b>${m}</b>.`;
  if (a < 10 && n >= 10) return `Je passe par 10 : ${a} + ${10 - a} = 10, puis 10 + ${n - 10} = ${n}. J'ai ajouté ${10 - a} + ${n - 10} = <b>${m}</b>.`;
  if (a === 10) return `Je vois la dizaine : 10 + ${m} = ${n}. Il manque <b>${m}</b>.`;
  if (a >= 10) return `${a} = 10 + ${a - 10} et ${n} = 10 + ${n - 10}. Il manque ${n - 10} − ${a - 10} = <b>${m}</b>.`;
  return `Dans la maison du 10 et ses voisines : ${a} + ${m} = ${n}. Il manque <b>${m}</b>.`;
}

// Dessin centré dans un énoncé ou une explication.
export const dessin = (...h) => `<span class="dessin">${h.join('')}</span>`;
// Choix sous forme de dessins.
export const choixDessin = (v, html) => ({ v: String(v), html });

// Objets des collections et des histoires de P1.
export const COLLECTION = ['pomme', 'ballon', 'etoile', 'fleur', 'oeuf', 'carotte', 'cadeau', 'champignon', 'papillon', 'grenouille', 'livre', 'diamant'];
export const pl = (o, n) => (n === 1 ? OBJETS[o].s : OBJETS[o].p);
// « 3 pommes », « 1 œuf ».
export const qte = (n, o) => `${n} ${pl(o, n)}`;
// Article indéfini pluriel ou « de » + nom : « Combien de pommes ? »
export const dePl = (o) => `${/^[aeiouyhœé]/i.test(OBJETS[o].p) ? "d'" : 'de '}${OBJETS[o].p}`;
export const combienDe = (o) => `Combien ${dePl(o)}`;

// Situation sans calcul (comparer, reconnaitre) : histoire + question, réponse choisie parmi des propositions.
export function situation({ id, histoire = '', question, choix, bonne, pourquoi, ...autres }) {
  [histoire, question, pourquoi] = [histoire, question, pourquoi].map(elider);
  return { type: 'situation', id, enonce: `${histoire ? `<span class="histoire">${histoire}</span> ` : ''}<b>${question}</b>`, choix, bonne, pourquoi, ...autres };
}
