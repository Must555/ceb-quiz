// P4 · Grandeurs et mesures · « L'aire : cm² et m² »
// (référentiel FWB, 4e primaire, blocs 2.1-2.2, p. 67-69 : aire, comparer et classer des surfaces selon leur aire ;
// mesurer une aire en cm² par recouvrement ; cm², m² ; estimer une aire).
import { entre, choisir, sansDoublon, choisirType } from '../../outils.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { quadrillage, figureCarreaux } from '../../dessins-p4.js';
import { carre } from './grandeurs.js';
import { lireNombre } from '../../outils.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Compter les carreaux', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Demi-carreaux, comparer', emoji: '1f680' },
  { nom: 'Défi', detail: 'cm² ou m², même aire', emoji: '1f3c6' },
];

const dessin = (h) => `<span class="dessin">${h}</span>`;
const SURFACES = [["d'une page de cahier", 'cm²'], ["d'un timbre", 'cm²'], ["d'une carte à jouer", 'cm²'], ['du sol de la classe', 'm²'], ["d'un terrain de football", 'm²'], ["d'un mur de la chambre", 'm²'], ["de la couverture d'un livre", 'cm²'], ['du jardin', 'm²']];

// Figure avec n carreaux entiers + 2·d demi-carreaux collés au bord (à l'extérieur).
function figure(n, d, rnd) {
  const c = figureCarreaux(n, rnd), pris = new Set(c.map((p) => p.join(',')));
  const demis = [];
  for (let e = 0; e < 200 && demis.length < 2 * d; e++) {
    const [x, y] = c[Math.floor(rnd() * c.length)];
    const [dx, dy, coin] = choisir(rnd, [[1, 0, 3], [-1, 0, 1], [0, -1, 2], [0, 1, 0]]);
    const k = `${x + dx},${y + dy}`;
    if (x + dx < 0 || x + dx >= 10 || y + dy < 0 || y + dy >= 6 || pris.has(k)) continue;
    pris.add(k); demis.push([x + dx, y + dy, coin]);
  }
  if (demis.length !== 2 * d) return null;
  // Pas de carreau blanc enfermé dans la figure (l'enfant risquerait de le compter).
  const vu = new Set(), pile = ['-1,-1'];
  while (pile.length) {
    const k = pile.pop(); if (vu.has(k) || pris.has(k)) continue; vu.add(k);
    const [x, y] = k.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + dx >= -1 && x + dx <= 10 && y + dy >= -1 && y + dy <= 6) pile.push(`${x + dx},${y + dy}`);
  }
  for (let x = 0; x < 10; x++) for (let y = 0; y < 6; y++) if (!pris.has(`${x},${y}`) && !vu.has(`${x},${y}`)) return null;
  return { c, demis };
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['compter', 'compter', 'compter', 'probleme'], ['demis', 'comparer', 'compter', 'probleme'], ['unite', 'meme', 'demis', 'comparer', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'compter' || type === 'demis') {
      const n = entre(rnd, niveau === 0 ? 4 : 6, niveau === 0 ? 12 : 18), d = type === 'demis' ? entre(rnd, 1, 2) : 0;
      const f = figure(n, d, rnd);
      if (!f) return null;
      return { type, n, d, id: `${type}-${f.c.map((p) => p.join('')).sort().join('.')}-${f.demis.length}`, enonce: `Chaque carreau mesure 1 cm². Quelle est l'aire de cette figure (en cm²) ?${dessin(quadrillage(f.c, f.demis))}`, saisie: true, bonne: String(n + d) };
    }
    if (type === 'comparer' || type === 'meme') {
      const a = entre(rnd, 6, 14), b = type === 'meme' ? (rnd() < 0.5 ? a : a + choisir(rnd, [-1, 1])) : a + choisir(rnd, [-3, -2, 2, 3]);
      const fa = figure(a, 0, rnd), fb = figure(b, 0, rnd);
      if (!fa || !fb) return null;
      const choix = ['La figure A', 'La figure B', 'Elles ont la même aire'];
      return { type, a, b, id: `${type}-${a}-${b}-${fa.c.length}${fb.c.map((p) => p.join('')).join('')}`, enonce: `Quelle figure a la plus grande aire ?<span class="dessin"><span class="fig-ab"><b>A</b>${quadrillage(fa.c, [], { W: 10, H: 6 })}</span><span class="fig-ab"><b>B</b>${quadrillage(fb.c, [], { W: 10, H: 6 })}</span></span>`, choix, bonne: a > b ? choix[0] : b > a ? choix[1] : choix[2] };
    }
    if (type === 'unite') {
      const [s, u] = choisir(rnd, SURFACES);
      return { type, s, u, id: `u-${s}`, enonce: `Pour mesurer l'aire <b>${s}</b>, quelle unité choisis-tu ?`, choix: ['cm²', 'm²'], bonne: u };
    }
    // Problème : des tapis de gym de 1 m² posés en rangées.
    const qui = prenom(rnd), r = entre(rnd, 2, 5), k = entre(rnd, 3, 8);
    return probleme({ id: `pb-${r}-${k}`, histoire: `Pour le cours de gym, ${qui} aide à poser ${r} rangées de ${k} tapis. Chaque tapis mesure 1 m².`, question: 'Quelle est l\'aire du sol couvert par les tapis, en m² ?', calcul: `${r} × ${k}`, bonne: String(r * k), cherche: `le nombre de tapis de 1 m² : ${r} rangées de ${k}.`, etapes: [`${r} × ${k} = ${r * k}`], phrase: `Les tapis couvrent ${r * k} m².`, implicites: [1] });
  });
}

export function estJuste(q, r) { return q.choix ? r === q.bonne : lireNombre(carre(r)) === Number(q.bonne); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'compter') return `<p>Je compte les carreaux de 1 cm² : il y en a <b>${q.n}</b>. L'aire est ${q.n} cm².</p>`;
  if (q.type === 'demis') return `<p>${q.n} carreaux entiers et ${2 * q.d} demi-carreaux. 2 demi-carreaux font 1 carreau : ${2 * q.d} demis = ${q.d} carreau${q.d > 1 ? 'x' : ''}. Aire : ${q.n} + ${q.d} = <b>${q.n + q.d} cm²</b>.</p>`;
  if (q.type === 'unite') return `<p>${q.u === 'm²' ? 'C\'est une grande surface : on la mesure en m² (des carrés de 1 m de côté).' : 'C\'est une petite surface : on la mesure en cm² (des carrés de 1 cm de côté).'}</p>`;
  return `<p>Je compte les carreaux : A en a ${q.a}, B en a ${q.b}. ${q.a === q.b ? 'Elles ont la <b>même aire</b>, même si leur forme est différente.' : `<b>${q.bonne}</b> a la plus grande aire.`}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.choix ? '' : `L'aire est ${q.bonne} cm².`);
