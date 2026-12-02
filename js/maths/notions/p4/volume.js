// P4 · Grandeurs et mesures · « Le volume : combien de cubes ? »
// (référentiel FWB, 4e primaire, bloc 2.3, p. 70 : le volume est la place occupée par un solide ; déterminer le volume
// d'une boite parallélépipédique ou cubique en nombre d'étalons non conventionnels).
import { entre, choisir, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { cubes } from '../../dessins-p4.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Compter des petites constructions', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Des boites, couche par couche', emoji: '1f680' },
  { nom: 'Défi', detail: 'Escaliers, cubes cachés, comparer', emoji: '1f3c6' },
];
const dessin = (h) => `<span class="dessin">${h}</span>`;
const boite = (L, P, H) => Array.from({ length: P }, () => Array(L).fill(H));
const total = (h) => h.flat().reduce((a, b) => a + b, 0);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['boite', 'boite', 'tour'], ['boite', 'couches', 'boite', 'probleme'], ['escalier', 'comparer', 'couches', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'boite' || type === 'tour') {
      const L = type === 'tour' ? 1 : entre(rnd, 2, niveau === 0 ? 4 : 5), P = type === 'tour' ? 1 : entre(rnd, 1, niveau === 0 ? 2 : 3), H = type === 'tour' ? entre(rnd, 2, 5) : entre(rnd, 1, niveau === 0 ? 3 : 4);
      return { type, L, P, H, id: `b-${L}-${P}-${H}`, enonce: `Combien de petits cubes forment cette construction ? ${P > 1 && H > 1 ? '(Elle est pleine : il y a aussi des cubes cachés.)' : ''}${dessin(cubes(boite(L, P, H)))}`, saisie: true, bonne: String(L * P * H) };
    }
    if (type === 'couches') {
      const L = entre(rnd, 3, 8), P = entre(rnd, 2, 6), H = entre(rnd, 2, 6);
      if (L * P * H > 200) return null;
      return { type, L, P, H, id: `c-${L}-${P}-${H}`, enonce: `Une boite est remplie de cubes. Au fond, il y a <b>${P} rangées de ${L} cubes</b>. Il y a <b>${H} couches</b> pareilles. Combien de cubes en tout ?`, saisie: true, bonne: String(L * P * H) };
    }
    if (type === 'escalier') {
      const L = entre(rnd, 2, 4), P = entre(rnd, 1, 2), hs = Array.from({ length: L }, (_, i) => L - i);
      const h = Array.from({ length: P }, () => hs);
      return { type, h, id: `e-${L}-${P}`, enonce: `Combien de petits cubes forment cet escalier plein ?${dessin(cubes(h))}`, saisie: true, bonne: String(total(h)) };
    }
    if (type === 'comparer') {
      const a = [entre(rnd, 2, 4), entre(rnd, 1, 2), entre(rnd, 1, 3)], b = [entre(rnd, 2, 4), entre(rnd, 1, 2), entre(rnd, 1, 3)];
      const va = a[0] * a[1] * a[2], vb = b[0] * b[1] * b[2];
      if (a.join() === b.join()) return null;
      const choix = ['La construction A', 'La construction B', 'Elles ont le même volume'];
      return { type, va, vb, id: `co-${a.join('')}-${b.join('')}`, enonce: `Quelle construction a le plus grand volume ? (Elles sont pleines.)<span class="dessin"><span class="fig-ab"><b>A</b>${cubes(boite(...a))}</span><span class="fig-ab"><b>B</b>${cubes(boite(...b))}</span></span>`, choix, bonne: va > vb ? choix[0] : vb > va ? choix[1] : choix[2] };
    }
    const qui = prenom(rnd), L = entre(rnd, 4, 6), P = entre(rnd, 2, 4), H = entre(rnd, 2, 5);
    return probleme({ id: `pb-${L}-${P}-${H}`, histoire: `${qui} range des boites de jus dans un carton : ${P} rangées de ${L} boites au fond, et ${H} couches.`, question: 'Combien de boites de jus contient le carton ?', calcul: `${L} × ${P} × ${H}`, bonne: String(L * P * H), cherche: 'le nombre de boites : une couche, puis toutes les couches.', etapes: [`Une couche : ${L} × ${P} = ${L * P}`, `${H} couches : ${L * P} × ${H} = ${L * P * H}`], phrase: `Le carton contient ${L * P * H} boites de jus.` });
  });
}

export function estJuste(q, r) { return q.choix ? r === q.bonne : lireNombre(r) === Number(q.bonne); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'boite' || q.type === 'tour' || q.type === 'couches') return `<p>Une couche : ${q.P} rangée${q.P > 1 ? 's' : ''} de ${q.L} cube${q.L > 1 ? 's' : ''}, soit ${q.L * q.P}. ${q.H} couche${q.H > 1 ? 's' : ''} : ${q.L * q.P} × ${q.H} = <b>${q.L * q.P * q.H}</b> cubes.</p>`;
  if (q.type === 'escalier') return `<p>Je compte colonne par colonne : ${q.h[0].join(' + ')}${q.h.length > 1 ? `, et autant derrière` : ''}. En tout : <b>${q.bonne}</b> cubes.</p>`;
  return `<p>A : ${q.va} cubes ; B : ${q.vb} cubes. ${q.va === q.vb ? 'Même volume, même si la forme est différente.' : `<b>${q.bonne}</b> a le plus grand volume.`}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.choix ? '' : `${q.bonne} cubes.`);
