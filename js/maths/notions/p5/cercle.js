// P5 · Géométrie · « Le cercle ; tracer au compas »
// (référentiel FWB, 5e primaire, bloc 1.2, p. 79-80 : cercle — centre, rayon, diamètre ; tracés au compas : cercle,
// triangle isocèle, triangle équilatéral).
import { entre, choisir, melanger, sansDoublon, choisirType, fmt, lireNombre } from '../../outils.js';
import { cercle, surCercle } from '../../dessins-p5.js';
import { dessin, situation, estJuste as estJusteGeo } from '../p4/geo.js';

export const SANS_PROBLEME = true; // des situations de traçage à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Rayon ou diamètre ?, le centre', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Diamètre = 2 × rayon, l\'ouverture du compas', emoji: '1f680' },
  { nom: 'Défi', detail: 'Triangles au compas, dedans ou dehors ?', emoji: '1f3c6' },
];
const nb = (dixiemes) => fmt(dixiemes % 10 ? dixiemes : dixiemes / 10, dixiemes % 10 ? 1 : 0), cm = (d) => `${nb(d)} cm`; // longueurs en dixièmes de cm
// Réponse en cm : « 3,5 », « 3,5 cm », « 3.5 ».
export function estJuste(q, r) {
  if (q.choix) return estJusteGeo(q, r);
  return lireNombre(r, 1) === q.v; // en dixièmes de cm
}
const VIE = [
  ['Pour tracer un cercle de 6 cm de rayon, de combien ouvres-tu ton compas ?', ['6 cm', '3 cm', '12 cm'], '6 cm', 'L\'écart entre la pointe et la mine du compas, c\'est le rayon : 6 cm.'],
  ['Pour tracer un cercle de 6 cm de diamètre, de combien ouvres-tu ton compas ?', ['3 cm', '6 cm', '12 cm'], '3 cm', 'J\'ouvre le compas de la longueur du rayon : 6 : 2 = 3 cm.'],
  ['Où pique-t-on la pointe du compas pour tracer un cercle ?', ['au centre', 'sur le cercle', 'n\'importe où'], 'au centre', 'La pointe reste au centre ; la mine tourne et trace le cercle.'],
  ['Tous les points d\'un cercle sont…', ['à la même distance du centre', 'à des distances différentes du centre', 'sur une droite'], 'à la même distance du centre', 'C\'est ce qui fait un cercle : chaque point est à un rayon du centre.'],
  ['Combien de diamètres peut-on tracer dans un cercle ?', ['autant qu\'on veut', '1', '2'], 'autant qu\'on veut', 'Tout segment qui passe par le centre et va d\'un bord à l\'autre est un diamètre : il y en a autant qu\'on veut.'],
];
const TRI = [
  [(l) => `Je trace [AB] de ${l} cm. J'ouvre le compas de ${l} cm et je trace un arc depuis A, puis un arc depuis B. Les arcs se croisent en C. Quel est le nom le plus précis du triangle ABC ?`, 'équilatéral', (l) => `AC = BC = AB = ${l} cm : les 3 côtés ont la même longueur, ABC est <b>équilatéral</b> (c'est aussi un triangle isocèle, mais « équilatéral » est plus précis).`],
  [(l, m) => `Je trace [AB] de ${l} cm. J'ouvre le compas de ${m} cm et je trace un arc depuis A, puis un arc depuis B (même ouverture). Les arcs se croisent en C. Quel est le nom le plus précis du triangle ABC ?`, 'isocèle', (l, m) => `AC = BC = ${m} cm, mais AB = ${l} cm : 2 côtés seulement ont la même longueur, ABC est <b>isocèle</b>.`],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['nom', 'nom', 'centre', 'vie'], ['calcul', 'compas', 'nom', 'vie'], ['triangle', 'ouverture', 'position', 'calcul']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'nom') { // le trait rouge : rayon, diamètre, ou ni l'un ni l'autre
      const sorte = choisir(rnd, ['rayon', 'diametre', 'autre']), a = entre(rnd, 0, 7) * 45 + choisir(rnd, [10, 25, 35]);
      const trait = sorte === 'rayon' ? [[0, 0], surCercle(a)] : sorte === 'diametre' ? [surCercle(a), surCercle(a + 180)] : [surCercle(a), surCercle(a + choisir(rnd, [80, 110, 130]))];
      const noms = { rayon: 'un rayon', diametre: 'un diamètre', autre: 'ni un rayon ni un diamètre' };
      return { type, sorte, id: `n-${sorte}-${a}-${trait[1].join()}`, enonce: `Le trait rouge est…${dessin(cercle({ traits: [[...trait, 'c5-r']] }))}`, choix: Object.values(noms), bonne: noms[sorte] };
    }
    if (type === 'centre') { // trois points marqués : lequel est le centre ?
      const lettres = melanger(['K', 'M', 'P'], rnd), dec = [[0, 0], [choisir(rnd, [0.45, -0.45]), choisir(rnd, [0.3, -0.35])], [choisir(rnd, [-0.55, 0.6]), choisir(rnd, [-0.5, 0.45])]];
      if (Math.hypot(dec[1][0] - dec[2][0], dec[1][1] - dec[2][1]) < 0.4) return null;
      return { type, id: `c-${lettres.join('')}-${dec.flat().join()}`, enonce: `Lequel de ces trois points est le <b>centre</b> du cercle ?${dessin(cercle({ centre: false, points: dec.map((p, i) => [p, lettres[i]]) }))}`, choix: [...lettres].sort(), bonne: lettres[0] };
    }
    if (type === 'vie') { const [question, choix, bonne, pourquoi] = choisir(rnd, VIE); return situation({ id: `v-${question}`, question, choix: melanger(choix, rnd), bonne, pourquoi }); }
    if (type === 'calcul') { // diamètre ↔ rayon (longueurs en dixièmes de cm)
      const versD = rnd() < 0.5, r = niveau === 2 ? entre(rnd, 3, 24) * 5 : entre(rnd, 2, 15) * 10;
      return { type, versD, r, id: `k-${versD}-${r}`, enonce: versD ? `Le rayon d'un cercle mesure <b>${cm(r)}</b>. Combien mesure son diamètre ? (en cm)` : `Le diamètre d'un cercle mesure <b>${cm(2 * r)}</b>. Combien mesure son rayon ? (en cm)`, saisie: true, v: versD ? 2 * r : r, bonne: nb(versD ? 2 * r : r) };
    }
    if (type === 'compas') { // ouverture du compas pour un diamètre donné
      const d = entre(rnd, 2, 14) * 10;
      return { type, d, id: `o-${d}`, enonce: `Je veux tracer un cercle de <b>${cm(d)} de diamètre</b>. De combien dois-je ouvrir mon compas ? (en cm)`, saisie: true, v: d / 2, bonne: nb(d / 2) };
    }
    if (type === 'ouverture') { // situation : quelle ouverture pour un triangle équilatéral / isocèle ?
      const l = entre(rnd, 4, 8), equi = rnd() < 0.5, m = l + entre(rnd, 1, 3);
      return equi
        ? situation({ id: `u-e-${l}`, question: `Je veux tracer au compas un triangle <b>équilatéral</b> ABC à partir du segment [AB] de ${l} cm. De combien j'ouvre le compas ?`, choix: [`${l} cm`, `${2 * l} cm`, `${l / 2} cm`.replace('.', ',')], bonne: `${l} cm`, pourquoi: `Les 3 côtés doivent mesurer ${l} cm : j'ouvre le compas de la longueur AB, ${l} cm.` })
        : situation({ id: `u-i-${l}-${m}`, question: `Je veux tracer au compas un triangle <b>isocèle</b> ABC à partir du segment [AB] de ${l} cm, avec AC = BC = ${m} cm. De combien j'ouvre le compas pour les deux arcs ?`, choix: [`${m} cm`, `${l} cm`, `${l + m} cm`], bonne: `${m} cm`, pourquoi: `Les deux arcs donnent AC et BC : j'ouvre le compas de ${m} cm et je garde la même ouverture.` });
    }
    if (type === 'triangle') {
      const [f, bonne, p] = choisir(rnd, TRI), l = entre(rnd, 4, 7), m = l + entre(rnd, 1, 2);
      return situation({ id: `t-${bonne}-${l}-${m}`, question: f(l, m), choix: ['équilatéral', 'isocèle', 'rectangle'], bonne, pourquoi: p(l, m).replace(/<\/?b>/g, '') });
    }
    // position d'un point : dedans, sur le cercle, dehors
    const r = entre(rnd, 3, 8), d = choisir(rnd, [r - entre(rnd, 1, 2), r, r + entre(rnd, 1, 3)]), bonne = d < r ? 'à l\'intérieur du cercle' : d === r ? 'sur le cercle' : 'à l\'extérieur du cercle';
    return situation({ id: `p-${r}-${d}`, question: `Un cercle a un rayon de ${r} cm. Le point P est à ${d} cm de son centre. Où est le point P ?`, choix: ['à l\'intérieur du cercle', 'sur le cercle', 'à l\'extérieur du cercle'], bonne, pourquoi: d < r ? `${d} cm, c'est moins que le rayon (${r} cm) : P est à l'intérieur.` : d === r ? `${d} cm, c'est exactement le rayon : P est sur le cercle.` : `${d} cm, c'est plus que le rayon (${r} cm) : P est à l'extérieur.` });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'nom') return `<p>${{ rayon: 'Le trait va du centre jusqu\'au cercle : c\'est <b>un rayon</b>.', diametre: 'Le trait traverse le cercle en passant par le centre : c\'est <b>un diamètre</b>.', autre: 'Le trait relie deux points du cercle sans passer par le centre : ce n\'est <b>ni un rayon ni un diamètre</b>.' }[q.sorte]}</p>`;
  if (q.type === 'centre') return `<p>Le centre est le point qui est à la même distance de tous les points du cercle : c'est le point <b>${q.bonne}</b>, au milieu.</p>`;
  if (q.type === 'calcul') return q.versD ? `<p>Diamètre = 2 × rayon = 2 × ${cm(q.r)} = <b>${cm(q.v)}</b>.</p>` : `<p>Rayon = diamètre : 2 = ${cm(2 * q.r)} : 2 = <b>${cm(q.v)}</b>.</p>`;
  return `<p>J'ouvre le compas de la longueur du <b>rayon</b>, pas du diamètre : ${cm(q.d)} : 2 = <b>${cm(q.v)}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
