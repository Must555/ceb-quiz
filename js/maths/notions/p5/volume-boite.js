// P5 · Grandeurs et mesures · « Le volume d'une boite »
// (référentiel FWB, 5e primaire, bloc 2.2, p. 83-84 : volume d'une boite en cm³ par remplissage ; estimer le volume
// d'une boite en cm³ avant de le mesurer ; bloc 2.3, p. 85 : volume d'une boite parallélépipédique ou cubique en cm³).
// La formule L × l × h est réservée à la 6e : on raisonne par couches (cubes de la couche du fond × nombre de couches).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { cubes } from '../../dessins-p4.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Compter par couches', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Boites en cm, combien de couches ?', emoji: '1f680' },
  { nom: 'Défi', detail: 'La couche du fond, estimer', emoji: '1f3c6' },
];
const dessin = (h) => `<span class="dessin">${h}</span>`;
const boite = (L, P, H) => Array.from({ length: P }, () => Array(L).fill(H));
const BOITES = [['une boite d\'allumettes', 20], ['une boite à chaussures', 6000], ['une boite de céréales', 3000], ['un plumier', 800], ['une boite de mouchoirs', 2000], ['une boite de craies', 150]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['dessin', 'dessin', 'dims', 'probleme'], ['dims', 'dessin', 'couches', 'estimer', 'probleme'], ['dims', 'couches', 'fond', 'estimer', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'dessin') {
      const L = entre(rnd, 2, niveau ? 5 : 4), P = entre(rnd, 2, 3), H = entre(rnd, 2, niveau ? 4 : 3);
      return { type, L, P, H, id: `d-${L}-${P}-${H}`, enonce: `Cette boite est pleine de cubes de 1 cm³ (il y en a aussi de cachés). Quel est son volume (en cm³) ?${dessin(cubes(boite(L, P, H)))}`, saisie: true, bonne: String(L * P * H) };
    }
    if (type === 'dims') {
      const L = entre(rnd, 3, niveau === 2 ? 12 : 8), P = entre(rnd, 2, niveau === 2 ? 8 : 5), H = entre(rnd, 2, niveau === 2 ? 10 : 6);
      if (L * P * H > 600) return null;
      return { type, L, P, H, id: `m-${L}-${P}-${H}`, enonce: `Une boite mesure <b>${L} cm</b> de long, <b>${P} cm</b> de large et <b>${H} cm</b> de haut. On la remplit de cubes de 1 cm³. Quel est son volume (en cm³) ?`, saisie: true, bonne: String(L * P * H) };
    }
    if (type === 'couches') {
      const f = entre(rnd, 2, 8) * entre(rnd, 2, 5), n = entre(rnd, 2, 9); // une couche rectangulaire : rangées × cubes par rangée
      return { type, f, n, id: `c-${f}-${n}`, enonce: `Une boite a un volume de <b>${f * n} cm³</b>. La couche du fond contient <b>${f} cubes</b> de 1 cm³. Combien y a-t-il de couches ?`, saisie: true, bonne: String(n) };
    }
    if (type === 'fond') {
      const L = entre(rnd, 3, 9), P = entre(rnd, 2, 6), H = entre(rnd, 2, 8);
      return { type, L, P, H, id: `f-${L}-${P}-${H}`, enonce: `Une boite de <b>${L * P * H} cm³</b> est remplie de cubes de 1 cm³ en <b>${H} couches</b> pareilles. Au fond, il y a ${P} rangées. Combien de cubes y a-t-il dans chaque rangée ?`, saisie: true, bonne: String(L) };
    }
    if (type === 'estimer') {
      const [o, v] = choisir(rnd, BOITES), cands = [v, v * 100, v % 100 === 0 ? v / 100 : v * 10000];
      return { type, o, id: `e-${o}`, enonce: `Quel est le volume le plus plausible pour <b>${o}</b> ?`, choix: melanger(cands.map((x) => `${espacer(x)} cm³`), rnd), bonne: `${espacer(v)} cm³` };
    }
    // Problèmes : ranger des boites dans un carton, couche par couche.
    const qui = prenom(rnd), L = entre(rnd, 3, 8), P = entre(rnd, 2, 5), H = entre(rnd, 2, 5), [obj, cont] = choisir(rnd, [['boites de jus', 'un carton'], ['savons', 'une caisse'], ['boites de thé', 'un colis']]);
    return probleme({ id: `pb-${obj}-${L}-${P}-${H}`, histoire: `${qui} range des ${obj} dans ${cont} : au fond, ${P} rangées de ${L} ; ${il(qui)} fait ${H} couches pareilles.`, question: `Combien de ${obj} y a-t-il en tout ?`, calcul: `${P} × ${L} × ${H}`, bonne: String(L * P * H), cherche: 'le nombre total : les objets d\'une couche, puis le nombre de couches.', etapes: [`${P} × ${L} = ${P * L} dans une couche`, `${P * L} × ${H} = ${L * P * H}`], phrase: `Il y a ${L * P * H} ${obj}.` });
  });
}

export function estJuste(q, r) { return q.choix ? r === q.bonne : lireNombre(String(r ?? '').replace(/cm\s*3$/i, 'cm³')) === lireNombre(q.bonne); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'dessin' || q.type === 'dims') return `<p>La couche du fond : ${q.P} rangées de ${q.L} cubes, ${q.P} × ${q.L} = ${q.P * q.L} cubes. Il y a ${q.H} couches : ${q.P * q.L} × ${q.H} = <b>${q.bonne} cm³</b>.</p>${q.type === 'dims' && q.L <= 8 && q.P <= 4 && q.H <= 5 ? dessin(cubes(boite(q.L, q.P, q.H))) : ''}`;
  if (q.type === 'couches') return `<p>Chaque couche a ${q.f} cubes. Combien de fois ${q.f} dans ${q.f * q.n} ? ${q.f * q.n} : ${q.f} = <b>${q.n} couches</b> (je vérifie : ${q.f} × ${q.n} = ${q.f * q.n}).</p>`;
  if (q.type === 'fond') return `<p>Une couche : ${q.L * q.P * q.H} : ${q.H} = ${q.L * q.P} cubes. Cette couche a ${q.P} rangées : ${q.L * q.P} : ${q.P} = <b>${q.L} cubes</b> par rangée.</p>`;
  return `<p>Je pense à la taille réelle de la boite (1 cm³ est un cube de 1 cm de côté). Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
