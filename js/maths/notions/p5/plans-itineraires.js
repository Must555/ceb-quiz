// P5 · Géométrie · « Plans et itinéraires »
// (référentiel FWB, 5e primaire, bloc 1.1, p. 79 : situer selon son point de vue ou celui d'une autre personne ;
// expliquer un déplacement avec des points de repère ; tracer sur un plan à quadrillage codé un itinéraire respectant
// au moins quatre points de repère ; situer et placer un objet dans un quadrillage codé).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { PRENOMS, il } from '../../contextes.js';
import { plan, nomCase, lireCase, LIEUX, LETTRES } from '../../dessins-geo4.js';
import { dessin, situation, estJuste, pl, maj } from '../p4/geo.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Les cases, un itinéraire avec repères', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Quatre repères, tourner à droite ou à gauche', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le point de vue d\'une autre personne', emoji: '1f3c6' },
];
const W = 6, H = 6;
const DIRS = { droite: [1, 0], gauche: [-1, 0], haut: [0, 1], bas: [0, -1] };
const ORDRE = ['haut', 'droite', 'bas', 'gauche']; // dans le sens des aiguilles d'une montre
const vers = (d) => `vers ${d === 'haut' || d === 'bas' ? 'le' : 'la'} ${d}`;
const jusqua = (lieu) => `jusqu'${LIEUX[lieu][0].replace(/^le /, 'au ').replace(/^(la |l')/, 'à $1')}`;
const dedans = (c, l) => c >= 0 && c < W && l >= 1 && l <= H;
function quartier(rnd, n, interdites = []) {
  const noms = melanger(Object.keys(LIEUX), rnd).slice(0, n), pris = new Set(interdites), lieux = {};
  for (const nom of noms) { let k; do k = nomCase(entre(rnd, 0, W - 1), entre(rnd, 1, H)); while (pris.has(k)); pris.add(k); lieux[k] = nom; }
  return lieux;
}
// k déplacements qui changent toujours de sens (horizontal puis vertical…), dans le plan.
function itineraire(rnd, k) {
  for (let e = 0; e < 100; e++) {
    let c = entre(rnd, 0, W - 1), l = entre(rnd, 1, H); const depart = nomCase(c, l), moves = [], cases = [depart];
    let ok = true;
    for (let i = 0; i < k && ok; i++) {
      const d = choisir(rnd, Object.keys(DIRS).filter((x) => !moves.length || (DIRS[x][0] === 0) !== (DIRS[moves.at(-1)[0]][0] === 0)));
      const n = entre(rnd, 1, 3), [dx, dy] = DIRS[d];
      for (let j = 0; j < n; j++) { c += dx; l += dy; if (!dedans(c, l)) { ok = false; break; } cases.push(nomCase(c, l)); }
      moves.push([d, n]);
    }
    if (ok && new Set(cases).size === cases.length) return { depart, moves, arrivee: nomCase(c, l), cases };
  }
  return null;
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['case', 'reperes', 'reperes', 'face'], ['reperes', 'tourner', 'case', 'face', 'lieu'], ['tourner', 'reperes', 'face', 'lieu', 'tourner']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'case') {
      const lieux = quartier(rnd, 6), cles = Object.keys(lieux), k = choisir(rnd, cles);
      return { type, lieux, k, id: `c-${cles.sort().join('')}-${k}`, enonce: `Dans quelle case est <b>${LIEUX[lieux[k]][0]}</b> ? (D'abord la lettre, puis le chiffre : par exemple B3.)${dessin(plan(lieux))}`, saisie: true, case: true, bonne: k };
    }
    if (type === 'reperes' || type === 'lieu') { // un itinéraire décrit par ses points de repère (départ + 3 lieux traversés)
      const n = niveau === 0 ? 3 : 4, it = itineraire(rnd, n);
      if (!it) return null;
      const fins = []; let pos = 0;
      for (const [, k] of it.moves) { pos += k; fins.push(it.cases[pos]); }
      const noms = melanger(Object.keys(LIEUX), rnd).slice(0, n), lieux = { ...quartier(rnd, 2, it.cases) };
      fins.slice(0, -1).forEach((k, i) => { lieux[k] = noms[i]; });
      if (new Set(Object.values(lieux)).size < Object.keys(lieux).length) return null;
      const etapes = it.moves.map(([d, k], i) => (i < n - 1 ? `${vers(d)} ${jusqua(noms[i])}` : `de ${pl(k, 'case')} ${vers(d)}`)).join(', puis ');
      if (type === 'reperes') return { type, ...it, noms, id: `r-${it.depart}-${it.moves.flat().join('')}`, enonce: `Le robot est en <b>${it.depart}</b>. Il avance ${etapes}. <b>Dans quelle case arrive-t-il ?</b>${dessin(plan(lieux, { robot: it.depart }))}`, saisie: true, case: true, bonne: it.arrivee };
      const but = choisir(rnd, Object.keys(LIEUX).filter((x) => !Object.values(lieux).includes(x))), qui = choisir(rnd, PRENOMS);
      lieux[it.arrivee] = but;
      const autres = melanger(Object.values(lieux).filter((v) => v !== but), rnd).slice(0, 2);
      return situation({ id: `l-${it.depart}-${it.moves.flat().join('')}-${but}`, histoire: `${qui} part de la case ${it.depart}. ${maj(il(qui))} va ${etapes}.`, question: `Où arrive-t-${il(qui)} ?${dessin(plan(lieux, { robot: it.depart }))}`, choix: melanger([but, ...autres].map((x) => maj(LIEUX[x][0])), rnd), bonne: maj(LIEUX[but][0]), pourquoi: `Je suis les repères dans l'ordre, puis le dernier déplacement : ${qui} arrive en ${it.arrivee}, ${LIEUX[but][0]}.` });
    }
    if (type === 'tourner') { // le robot regarde dans une direction ; il tourne à SA droite ou à SA gauche
      const regard = choisir(rnd, ORDRE), cote = choisir(rnd, ['droite', 'gauche']), n = entre(rnd, 1, 3);
      const nouv = ORDRE[(ORDRE.indexOf(regard) + (cote === 'droite' ? 1 : 3)) % 4], [dx, dy] = DIRS[nouv];
      const c = entre(rnd, 0, W - 1), l = entre(rnd, 1, H), c2 = c + dx * n, l2 = l + dy * n;
      if (!dedans(c2, l2)) return null;
      const depart = nomCase(c, l), arrivee = nomCase(c2, l2), lieux = quartier(rnd, 3, [depart, arrivee]);
      return { type, regard, cote, nouv, n, depart, arrivee, id: `t-${depart}-${regard}-${cote}-${n}`, enonce: `Le robot est en <b>${depart}</b> et il regarde <b>${vers(regard)}</b> du plan. Il tourne <b>à sa ${cote}</b>, puis il avance de ${pl(n, 'case')}. <b>Dans quelle case arrive-t-il ?</b>${dessin(plan(lieux, { robot: depart }))}`, saisie: true, case: true, bonne: arrivee };
    }
    // face : la droite et la gauche d'une autre personne
    const qui = choisir(rnd, PRENOMS), sorte = niveau === 0 ? 'face' : choisir(rnd, ['face', 'dos', 'objet']);
    if (sorte === 'objet') { // un objet à la droite de l'autre personne, qui me fait face
      const cote = choisir(rnd, ['droite', 'gauche']), obj = choisir(rnd, ['la fenêtre', 'le tableau', 'la porte', 'l\'armoire']);
      return situation({ id: `o-${qui}-${cote}-${obj}`, histoire: `${qui} est assis${il(qui) === 'elle' ? 'e' : ''} en face de toi. ${maj(obj)} est à sa ${cote}.`, question: `Pour toi, ${obj} est de quel côté ?`, choix: ['à ma gauche', 'à ma droite'], bonne: `à ma ${cote === 'droite' ? 'gauche' : 'droite'}`, pourquoi: `Quand une personne est face à moi, sa ${cote} est de mon côté ${cote === 'droite' ? 'gauche' : 'droit'}.` });
    }
    const face = sorte === 'face', main = choisir(rnd, ['droite', 'gauche']), pour = face ? (main === 'droite' ? 'gauche' : 'droite') : main;
    return situation({ id: `d-${qui}-${face}-${main}`, histoire: `${qui} ${face ? 'est en face de toi' : 'est devant toi et te tourne le dos'}. ${maj(il(qui))} lève la main ${main}.`, question: 'Pour toi, cette main est de quel côté ?', choix: ['à ma gauche', 'à ma droite'], bonne: `à ma ${pour}`, pourquoi: face ? `Face à face, sa main ${main} est de mon côté ${pour === 'droite' ? 'droit' : 'gauche'}.` : `Quand une personne me tourne le dos, elle regarde dans le même sens que moi : sa ${main} est aussi ma ${main}.` });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'case') { const [c, l] = lireCase(q.k); return `<p>${maj(LIEUX[q.lieux[q.k]][0])} est dans la colonne ${LETTRES[c]} et dans la ligne ${l} : <b>${q.k}</b>.</p>`; }
  if (q.type === 'tourner') return `<p>Le robot regarde ${vers(q.regard)}. S'il tourne à sa ${q.cote}, il regarde ${vers(q.nouv)} du plan (je me mets à sa place). Il avance de ${pl(q.n, 'case')} ${vers(q.nouv)} : il arrive en <b>${q.arrivee}</b>.</p>`;
  return `<p>Je suis les repères dans l'ordre, puis le dernier déplacement. Le robot passe par ${q.cases.slice(1).join(', ')} et arrive en <b>${q.arrivee}</b>.</p>${dessin(plan({}, { robot: q.depart, chemin: q.cases }))}`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : q.choix ? '' : `C'est bien ${q.bonne}.`);
