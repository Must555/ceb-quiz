// P6 · Géométrie · « Tracer à la latte, à l'équerre et au compas »
// (référentiel FWB, 6e primaire, bloc 1.2 : tracer des perpendiculaires, des parallèles, des triangles isocèles et
// équilatéraux, des quadrilatères, un cercle, un hexagone régulier inscrit dans un cercle ; tracer une figure composée
// en suivant des consignes). À l'écran, on ne trace pas : on choisit l'instrument, l'ordre des étapes, l'ouverture du
// compas, on reconnait la figure obtenue et on trouve l'étape fausse d'un programme.
import { choisir, melanger, entre } from '../../outils.js';
import { situation } from '../p4/geo.js';
import { lecon } from './geo6.js';

export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le bon instrument, l\'ouverture du compas', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'L\'ordre des étapes, la figure obtenue', emoji: '1f680' },
  { nom: 'Défi', detail: 'Trouver l\'étape fausse', emoji: '1f3c6' },
];
const INSTR = [
  ['tracer un angle droit', 'l\'équerre'], ['vérifier qu\'un angle est droit', 'l\'équerre'], ['tracer une perpendiculaire à une droite', 'l\'équerre'],
  ['tracer un cercle', 'le compas'], ['reporter plusieurs fois la même longueur sur un cercle', 'le compas'], ['tracer un arc de cercle', 'le compas'],
  ['tracer un segment de 7 cm', 'la latte'], ['mesurer la longueur d\'un segment', 'la latte'], ['relier deux points par un trait droit', 'la latte'],
];
const POURQUOI_I = { 'l\'équerre': 'L\'équerre a un coin bien droit : elle sert pour les angles droits et les perpendiculaires.', 'le compas': 'Le compas trace les cercles et les arcs, et reporte une même longueur.', 'la latte': 'La latte trace les traits droits et mesure les longueurs.' };
// Programmes de construction (étapes dans l'ordre).
const PROG = {
  'un hexagone régulier': ['Tracer un cercle de 3 cm de rayon.', 'Garder la même ouverture et marquer 6 points sur le cercle.', 'Relier les 6 points à la latte.'],
  'un carré': ['Tracer un segment [AB] de 4 cm.', 'Tracer une perpendiculaire en A et une perpendiculaire en B.', 'Mesurer 4 cm sur chaque perpendiculaire : ce sont les points D et C.', 'Relier D et C.'],
  'une parallèle à d': ['Tracer la droite d.', 'Tracer une droite p perpendiculaire à d.', 'Tracer une droite perpendiculaire à p.'],
  'un losange': ['Tracer un segment [AC] et marquer son milieu O.', 'Tracer en O un segment [BD] perpendiculaire à [AC], dont O est aussi le milieu.', 'Relier A, B, C et D.'],
  'un triangle équilatéral': ['Tracer un segment [AB].', 'Ouvrir le compas de la longueur AB.', 'Tracer un arc depuis A et un arc depuis B.', 'Relier le point C, où les arcs se croisent, à A et à B.'],
  'un cercle de 8 cm de diamètre': ['Calculer le rayon : la moitié de 8 cm, c\'est 4 cm.', 'Ouvrir le compas de 4 cm.', 'Piquer la pointe au centre et tourner.'],
};
// Programme → figure obtenue.
const FIG = [
  ['Je trace deux segments perpendiculaires de longueurs différentes, qui se coupent en leur milieu. Je relie leurs 4 bouts.', 'un losange', ['un carré', 'un rectangle'], 'Des diagonales perpendiculaires, qui se coupent en leur milieu, donnent un losange. Elles ont des longueurs différentes : ce n\'est pas un carré.'],
  ['Je trace deux segments perpendiculaires de même longueur, qui se coupent en leur milieu. Je relie leurs 4 bouts.', 'un carré', ['un losange', 'un rectangle'], 'Des diagonales perpendiculaires, de même longueur, qui se coupent en leur milieu : c\'est un carré.'],
  ['Je trace [AB] de 5 cm. J\'ouvre le compas de 5 cm. Je trace un arc depuis A et un arc depuis B. Je relie le point où ils se croisent à A et à B.', 'un triangle équilatéral', ['un triangle isocèle, mais pas équilatéral', 'un triangle rectangle'], 'Les 3 côtés mesurent 5 cm : le triangle est équilatéral.'],
  ['Je trace [AB] de 4 cm. J\'ouvre le compas de 6 cm. Je trace un arc depuis A et un arc depuis B. Je relie le point où ils se croisent à A et à B.', 'un triangle isocèle, mais pas équilatéral', ['un triangle équilatéral', 'un triangle rectangle'], 'Deux côtés mesurent 6 cm, et le troisième 4 cm : le triangle est isocèle, mais pas équilatéral.'],
  ['Je trace une droite d. Je trace une droite p perpendiculaire à d. Puis je trace une droite perpendiculaire à p.', 'une parallèle à d', ['une perpendiculaire à d', 'un cercle'], 'Une perpendiculaire à une perpendiculaire est parallèle à la première droite.'],
  ['Je trace un cercle. Sans changer l\'ouverture, je marque 6 points sur le cercle. Je les relie à la latte.', 'un hexagone régulier', ['un octogone régulier', 'un pentagone régulier'], 'Avec l\'ouverture du rayon, on marque 6 points : on obtient un hexagone régulier.'],
  ['Je trace [AB] de 5 cm. Je trace une perpendiculaire en A et une en B. Je mesure 3 cm sur chacune : D et C. Je relie D et C.', 'un rectangle', ['un carré', 'un losange'], '4 angles droits, des côtés de 5 cm et de 3 cm : c\'est un rectangle.'],
  ['Je trace [AB] de 4 cm. Je trace une perpendiculaire en A et une en B. Je mesure 4 cm sur chacune : D et C. Je relie D et C.', 'un carré', ['un rectangle', 'un losange'], '4 angles droits et 4 côtés de 4 cm : c\'est un carré.'],
];
// Programmes avec une étape fausse : [figure voulue, étapes, numéro de l'étape fausse, pourquoi].
const ERR = [
  (r) => ['un hexagone régulier dans un cercle de 3 cm de rayon', ['Je trace un cercle de 3 cm de rayon.', `J'ouvre le compas de ${r} cm et je marque les points sur le cercle.`, 'Je relie les points à la latte.'], 2, `Pour l'hexagone, il faut garder l'ouverture du rayon : 3 cm, et pas ${r} cm.`],
  (r) => ['un carré de 5 cm de côté', ['Je trace [AB] de 5 cm.', 'Je trace une perpendiculaire en A et une en B.', `Je mesure ${r} cm sur chaque perpendiculaire : D et C.`, 'Je relie D et C.'], 3, `Les côtés d'un carré sont tous égaux : il faut mesurer 5 cm, et pas ${r} cm. Sinon, on obtient un rectangle.`],
  () => ['une parallèle à la droite d', ['Je trace une droite p perpendiculaire à d.', 'Je trace une droite perpendiculaire à d.'], 2, 'Il faut tracer la perpendiculaire à p, et pas à d. Une perpendiculaire à d n\'est pas parallèle à d.'],
  () => ['un cercle de 8 cm de diamètre', ['J\'ouvre le compas de 8 cm.', 'Je pique la pointe au centre et je tourne.'], 1, 'Le compas s\'ouvre du rayon : la moitié de 8 cm, c\'est 4 cm.'],
  (r) => ['un triangle équilatéral de 6 cm de côté', ['Je trace [AB] de 6 cm.', `J'ouvre le compas de ${r} cm.`, 'Je trace un arc depuis A et un arc depuis B.', 'Je relie le point C à A et à B.'], 2, `Pour un triangle équilatéral, l'ouverture est la longueur AB : 6 cm, et pas ${r} cm.`],
  () => ['un losange', ['Je trace [AC] et je marque son milieu O.', 'Je trace un segment [BD] qui coupe [AC] en O, sans angle droit.', 'Je relie A, B, C et D.'], 2, 'Les diagonales d\'un losange sont perpendiculaires : il faut l\'équerre en O.'],
];
const ROM = ['★', '●', '▲', '■']; // pas de lettres : les étapes parlent déjà des points A, B, C, D
const propres = {
  instrument: (niveau, rnd) => {
    const [a, b] = choisir(rnd, INSTR);
    return situation({ id: `i-${a}`, question: `Quel instrument faut-il pour ${a} ?`, choix: ['la latte', 'l\'équerre', 'le compas'], bonne: b, pourquoi: POURQUOI_I[b] });
  },
  ouverture: (niveau, rnd) => {
    const k = choisir(rnd, niveau === 0 ? [0, 1, 2] : niveau === 1 ? [0, 1, 2, 3] : [2, 3, 4]);
    if (k === 0) { const d = 2 * entre(rnd, 2, 6); return { type: 'ouverture', k, d, id: `o0-${d}`, enonce: `Je veux tracer un cercle de ${d} cm de <b>diamètre</b>. De combien de centimètres j'ouvre le compas ?`, saisie: true, bonne: d / 2 }; }
    if (k === 1) { const r = entre(rnd, 2, 7); return { type: 'ouverture', k, r, id: `o1-${r}`, enonce: `Je veux tracer un triangle équilatéral de ${r} cm de côté. J'ai tracé [AB]. De combien de centimètres j'ouvre le compas pour trouver C ?`, saisie: true, bonne: r }; }
    if (k === 2) { const r = entre(rnd, 2, 6); return { type: 'ouverture', k, r, id: `o2-${r}`, enonce: `Je trace un hexagone régulier dans un cercle de ${r} cm de rayon. Combien de centimètres mesure chaque côté de l'hexagone ?`, saisie: true, bonne: r }; }
    if (k === 3) { const r = entre(rnd, 2, 6); return { type: 'ouverture', k, r, id: `o3-${r}`, enonce: `Je veux un hexagone régulier de ${r} cm de côté. De combien de centimètres j'ouvre le compas pour tracer le cercle ?`, saisie: true, bonne: r }; }
    const r = entre(rnd, 2, 6);
    return { type: 'ouverture', k, r, id: `o4-${r}`, enonce: `Je trace un hexagone régulier dans un cercle de ${r} cm de rayon. Quel est le périmètre de l'hexagone, en cm ?`, saisie: true, bonne: 6 * r };
  },
  figure: (niveau, rnd) => { const [d, bonne, faux, pourquoi] = choisir(rnd, FIG); return situation({ id: `f-${d}`, question: `${d} ${/^Je trace une droite d\./.test(d) ? 'Que représente la dernière droite tracée, par rapport à d ?' : 'Quel est le nom le plus précis de la figure que j\'ai tracée ?'}`, choix: melanger([bonne, ...faux], rnd), bonne, pourquoi }); },
  ordre: (niveau, rnd) => {
    const nom = choisir(rnd, Object.keys(PROG)), et = PROG[nom], n = et.length, perm = melanger([...Array(n).keys()], rnd);
    if (perm.every((x, i) => x === i)) perm.reverse();
    // perm[i] = étape montrée sous la lettre i ; bonne suite = lettres dans l'ordre des étapes.
    const lettre = (e) => ROM[perm.indexOf(e)], bonne = [...Array(n).keys()].map(lettre).join(' – ');
    const faux = new Set();
    while (faux.size < 2) { const p = melanger([...Array(n).keys()], rnd).map(lettre).join(' – '); if (p !== bonne) faux.add(p); }
    return situation({
      id: `r-${nom}-${perm.join('')}`,
      question: `Pour tracer ${nom}, dans quel ordre faut-il faire ces étapes ?<ul class="p6-etapes">${perm.map((e, i) => `<li><b>${ROM[i]}</b> ${et[e]}</li>`).join('')}</ul>`,
      choix: melanger([bonne, ...faux], rnd), bonne,
      pourquoi: `Le bon ordre : ${et.map((x, i) => `${i + 1}. ${x}`).join(' ')}`,
    });
  },
  erreur: (niveau, rnd) => {
    const f = choisir(rnd, ERR), r = choisir(rnd, [2, 4]), [fig, et, faux, pourquoi] = f(r);
    return situation({ id: `e-${fig}-${r}`, question: `Hugo veut tracer ${fig}. Voici son programme. Quelle étape est fausse ?<ol class="p6-etapes">${et.map((x) => `<li>${x}</li>`).join('')}</ol>`, choix: et.map((_, i) => `l'étape ${i + 1}`), bonne: `l'étape ${faux}`, pourquoi });
  },
};
export const { creerQuestion, estJuste, explication, bravo, texte } = lecon({
  propres,
  plan: [['instrument', 'ouverture', 'figure', 'instrument'], ['ordre', 'ouverture', 'figure', 'instrument', 'ordre'], ['erreur', 'ordre', 'figure', 'ouverture', 'erreur']],
  explication: (q) => {
    if (q.k === 0) return `<p>Le compas s'ouvre de la longueur du <b>rayon</b>. Le rayon est la moitié du diamètre : ${q.d} : 2 = <b>${q.bonne} cm</b>.</p>`;
    if (q.k === 1) return `<p>Les 3 côtés d'un triangle équilatéral sont égaux. J'ouvre donc le compas de la longueur AB : <b>${q.bonne} cm</b>.</p>`;
    if (q.k === 2 || q.k === 3) return `<p>Dans l'hexagone régulier tracé dans un cercle, chaque côté est égal au rayon : <b>${q.bonne} cm</b>.</p>`;
    return `<p>Chaque côté est égal au rayon : ${q.r} cm. L'hexagone a 6 côtés : 6 × ${q.r} = <b>${q.bonne} cm</b>.</p>`;
  },
});
