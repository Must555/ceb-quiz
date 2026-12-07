// P4 · Géométrie · « Se repérer sur un plan codé : itinéraire ; de face, de dos, de profil »
// (référentiel FWB, 4e primaire, bloc 1.1, p. 64-65 : situer et placer dans un quadrillage codé ; tracer un itinéraire
// avec des repères ; positions relatives selon le point de vue : de face, de dos, de profil, droite et gauche).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { PRENOMS, il } from '../../contextes.js';
import { plan, enfant, nomCase, lireCase, LIEUX, LETTRES } from '../../dessins-geo4.js';
import { dessin, situation, estJuste, pl, maj } from './geo.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le nom des cases, un déplacement', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Itinéraires, de face, de dos, de profil', emoji: '1f680' },
  { nom: 'Défi', detail: 'Trois déplacements, choisir le bon chemin', emoji: '1f3c6' },
];
const W = 6, H = 6;
const DIRS = { droite: [1, 0], gauche: [-1, 0], haut: [0, 1], bas: [0, -1] };
const vers = (d) => `vers ${d === 'haut' || d === 'bas' ? 'le' : 'la'} ${d}`;
const depl = ([d, n]) => `${pl(n, 'case')} ${vers(d)}`;
const jusqua = (lieu) => `jusqu'${LIEUX[lieu][0].replace(/^le /, 'au ').replace(/^(la |l')/, 'à $1')}`;
const dedans = (c, l) => c >= 0 && c < W && l >= 1 && l <= H;

// Lieux tirés au hasard sur le plan (cases toutes différentes, en dehors des cases interdites).
function quartier(rnd, n, interdites = []) {
  const noms = melanger(Object.keys(LIEUX), rnd).slice(0, n), pris = new Set(interdites), lieux = {};
  for (const nom of noms) { let k; do k = nomCase(entre(rnd, 0, W - 1), entre(rnd, 1, H)); while (pris.has(k)); pris.add(k); lieux[k] = nom; }
  return lieux;
}
// Itinéraire de k déplacements (jamais deux fois de suite dans la même direction ni demi-tour), qui reste dans le plan.
function itineraire(rnd, k) {
  for (let e = 0; e < 100; e++) {
    let c = entre(rnd, 0, W - 1), l = entre(rnd, 1, H); const depart = nomCase(c, l), moves = [], cases = [depart];
    let ok = true;
    for (let i = 0; i < k && ok; i++) {
      const d = choisir(rnd, Object.keys(DIRS).filter((x) => !moves.length || (DIRS[x][0] === 0) !== (DIRS[moves.at(-1)[0]][0] === 0)));
      const n = entre(rnd, 1, 4), [dx, dy] = DIRS[d];
      for (let j = 0; j < n; j++) { c += dx; l += dy; if (!dedans(c, l)) { ok = false; break; } cases.push(nomCase(c, l)); }
      moves.push([d, n]);
    }
    if (ok) return { depart, moves, arrivee: nomCase(c, l), cases };
  }
  return null;
}
const suivre = (depart, moves) => { let [c, l] = lireCase(depart); for (const [d, n] of moves) { c += DIRS[d][0] * n; l += DIRS[d][1] * n; } return dedans(c, l) ? nomCase(c, l) : null; };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['case', 'quoi', 'itin', 'case', 'vue'], ['itin', 'case', 'droite', 'vue', 'lieu', 'repere'], ['itin', 'chemin', 'repere', 'lieu', 'droite']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'case' || type === 'quoi') {
      const lieux = quartier(rnd, 6), cles = Object.keys(lieux), k = choisir(rnd, cles), [c, l] = lireCase(k);
      if (type === 'case') return { type, lieux, k, id: `c-${cles.sort().join('')}-${k}`, enonce: `Dans quelle case est <b>${LIEUX[lieux[k]][0]}</b> ? (Écris la lettre, puis le chiffre : par exemple B3.)${dessin(plan(lieux))}`, consigneVoix: `Dans quelle case est ${LIEUX[lieux[k]][0]} ? Écris la lettre, puis le chiffre.`, saisie: true, case: true, bonne: k };
      // Piège : la case où lettre et chiffre sont inversés (C4 → D3).
      const inv = l - 1 < W && c + 1 <= H ? nomCase(l - 1, c + 1) : null;
      const autres = melanger(cles.filter((x) => x !== k), rnd).sort((a, b) => (b === inv) - (a === inv)).slice(0, 2);
      return { type, lieux, k, id: `q-${cles.sort().join('')}-${k}`, enonce: `Qu'y a-t-il dans la case <b>${k}</b> ?${dessin(plan(lieux))}`, choix: melanger([k, ...autres].map((x) => maj(LIEUX[lieux[x]][0])), rnd), bonne: maj(LIEUX[lieux[k]][0]) };
    }
    if (type === 'itin' || type === 'lieu') {
      const it = itineraire(rnd, niveau === 0 ? 1 : niveau === 1 ? 2 : 3);
      if (!it) return null;
      const phrase = it.moves.map((m, i) => `${i ? 'puis ' : ''}de ${depl(m)}`).join(', ');
      if (type === 'itin') {
        const lieux = quartier(rnd, 4, it.cases);
        return { type, ...it, id: `i-${it.depart}-${it.moves.flat().join('')}`, enonce: `Le robot est en <b>${it.depart}</b>. Il avance ${phrase}. <b>Dans quelle case arrive-t-il ?</b>${dessin(plan(lieux, { robot: it.depart }))}`, saisie: true, case: true, bonne: it.arrivee };
      }
      // Problème de tous les jours : où arrive-t-on ? (un lieu sur l'arrivée, les autres ailleurs)
      const lieux = quartier(rnd, 5, it.cases), but = choisir(rnd, Object.keys(LIEUX).filter((x) => !Object.values(lieux).includes(x)));
      lieux[it.arrivee] = but;
      const qui = choisir(rnd, PRENOMS), autres = melanger(Object.entries(lieux).filter(([k]) => k !== it.arrivee), rnd).slice(0, 2).map(([, v]) => v);
      return situation({ id: `l-${it.depart}-${it.moves.flat().join('')}-${but}`, histoire: `${qui} part de la case ${it.depart} (là où est le robot). ${maj(il(qui))} se déplace ${phrase}.`, question: `Où arrive-t-${il(qui)} ?${dessin(plan(lieux, { robot: it.depart }))}`, choix: melanger([but, ...autres].map((x) => maj(LIEUX[x][0])), rnd), bonne: maj(LIEUX[but][0]), pourquoi: `${qui} part de ${it.depart}. Je compte les cases franchies : ${it.cases.slice(1).join(', ')}. ${maj(il(qui))} arrive en ${it.arrivee} : ${LIEUX[but][0]}.`, sorte: 'lieu', cases: it.cases });
    }
    if (type === 'repere') { // itinéraire décrit avec des repères (lieux) : « jusqu'à la piscine, puis jusqu'à la gare »
      const it = itineraire(rnd, 3);
      if (!it) return null;
      const n1 = it.moves[0][1], n2 = it.moves[1][1], k1 = it.cases[n1], k2 = it.cases[n1 + n2];
      const [l1, l2] = melanger(Object.keys(LIEUX), rnd), lieux = { ...quartier(rnd, 3, it.cases), [k1]: l1, [k2]: l2 };
      if (new Set(Object.values(lieux)).size < Object.keys(lieux).length) return null;
      const [d3, n3] = it.moves[2];
      return { type, ...it, id: `r-${it.depart}-${it.moves.flat().join('')}`, enonce: `Le robot est en <b>${it.depart}</b>. Il avance ${vers(it.moves[0][0])} ${jusqua(l1)}, puis ${vers(it.moves[1][0])} ${jusqua(l2)}, puis encore de ${pl(n3, 'case')} ${vers(d3)}. <b>Dans quelle case arrive-t-il ?</b>${dessin(plan(lieux, { robot: it.depart }))}`, saisie: true, case: true, bonne: it.arrivee, reperes: [l1, l2, k1, k2] };
    }
    if (type === 'chemin') {
      const c1 = entre(rnd, 0, W - 1), l1 = entre(rnd, 1, H), c2 = entre(rnd, 0, W - 1), l2 = entre(rnd, 1, H);
      if (c1 === c2 || l1 === l2) return null;
      const a = nomCase(c1, l1), b = nomCase(c2, l2), [x, y] = [c2 - c1, l2 - l1];
      const hx = x > 0 ? 'droite' : 'gauche', hy = y > 0 ? 'haut' : 'bas', bon = [[hx, Math.abs(x)], [hy, Math.abs(y)]];
      const faux = [[[hx === 'droite' ? 'gauche' : 'droite', Math.abs(x)], [hy, Math.abs(y)]], [[hx, Math.abs(x)], [hy === 'haut' ? 'bas' : 'haut', Math.abs(y)]], [[hx, Math.abs(x) + 1], [hy, Math.abs(y) + 1]], [[hx, Math.abs(y)], [hy, Math.abs(x)]]].filter((m) => m.every(([, n]) => n > 0) && suivre(a, m) !== b);
      const lieux = { [a]: 'maison', [b]: 'parc', ...quartier(rnd, 3, [a, b]) }, qui = choisir(rnd, PRENOMS);
      if (Object.values(lieux).filter((x) => x === 'maison' || x === 'parc').length > 2) return null;
      const txt = (m) => `${maj(depl(m[0]))}, puis ${depl(m[1])}`;
      const fx = melanger(faux, rnd).slice(0, 2).map(txt);
      if (fx.length < 2 || new Set(fx).size < 2) return null;
      return situation({ id: `ch-${a}-${b}`, histoire: `${qui} habite la maison. ${maj(il(qui))} veut aller au parc.`, question: `Quel itinéraire ${il(qui) === 'elle' ? 'la' : 'le'} mène au parc ?${dessin(plan(lieux))}`, choix: melanger([txt(bon), ...fx], rnd), bonne: txt(bon), pourquoi: `La maison est en ${a}, le parc en ${b}. De la colonne ${LETTRES[c1]} à la colonne ${LETTRES[c2]}, il y a ${pl(Math.abs(x), 'case')} ${vers(hx)}. De la ligne ${l1} à la ligne ${l2}, il y a ${pl(Math.abs(y), 'case')} ${vers(hy)}.`, sorte: 'chemin', a, b });
    }
    if (type === 'vue') {
      const v = choisir(rnd, ['face', 'dos', 'profil']), ch = choisir(rnd, ['#6b4423', '#e0b040', '#222', '#c0532a']), pu = choisir(rnd, ['#2f6fe0', '#2e8b57', '#e0533f', '#8a4fd8']), sens = choisir(rnd, [1, -1]);
      return { type, v, id: `v-${v}-${ch}-${pu}-${v === 'profil' ? sens : ''}`, enonce: `Comment voit-on cet enfant ?${dessin(enfant(v, { cheveux: ch, pull: pu, sens }))}`, choix: ['de face', 'de dos', 'de profil'], bonne: `de ${v}` };
    }
    // droite / gauche selon le point de vue
    const qui = choisir(rnd, PRENOMS), face = rnd() < 0.6, main = choisir(rnd, ['droite', 'gauche']);
    const pour = face ? (main === 'droite' ? 'gauche' : 'droite') : main;
    return situation({ id: `d-${qui}-${face}-${main}`, histoire: `${qui} ${face ? 'est en face de toi' : 'est devant toi et te tourne le dos'}. ${maj(il(qui))} lève la main ${main}.`, question: 'Pour toi, cette main est de quel côté ?', choix: ['à ma gauche', 'à ma droite'], bonne: `à ma ${pour}`, pourquoi: face ? `${qui} te fait face : sa droite est de ton côté gauche, et sa gauche de ton côté droit. Sa main ${main} est donc à ta ${pour}.` : `${qui} regarde dans la même direction que toi : sa main ${main} est aussi à ta ${pour}.`, sorte: 'droite' });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'case') { const [c, l] = lireCase(q.k); return `<p>${maj(LIEUX[q.lieux[q.k]][0])} est dans la colonne ${LETTRES[c]} et dans la ligne ${l}. D'abord la lettre, puis le chiffre : <b>${q.k}</b>.</p>`; }
  if (q.type === 'quoi') { const [c, l] = lireCase(q.k); return `<p>Je cherche la colonne ${LETTRES[c]} (en bas), puis je monte jusqu'à la ligne ${l}. Dans la case ${q.k}, il y a <b>${LIEUX[q.lieux[q.k]][0]}</b>.</p>`; }
  if (q.type === 'repere') return `<p>Je suis les repères : ${jusqua(q.reperes[0])} (${q.reperes[2]}), puis ${jusqua(q.reperes[1])} (${q.reperes[3]}), puis encore ${pl(q.moves[2][1], 'case')} ${vers(q.moves[2][0])}. Le robot arrive en <b>${q.arrivee}</b>.</p>${dessin(plan({}, { robot: q.depart, chemin: q.cases }))}`;
  if (q.type === 'itin') return `<p>Je ne compte pas la case de départ, seulement les cases franchies : ${q.depart} → ${q.cases.slice(1).join(', ')}. Le robot arrive en <b>${q.arrivee}</b>.</p>${dessin(plan({}, { robot: q.depart, chemin: q.cases }))}`;
  return `<p>${q.v === 'face' ? 'On voit son visage : il est <b>de face</b>.' : q.v === 'dos' ? 'On voit l\'arrière de sa tête, ses cheveux : il est <b>de dos</b>.' : 'On le voit de côté, avec un seul œil et le nez qui dépasse : il est <b>de profil</b>.'}</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : q.choix ? '' : `C'est bien ${q.bonne}.`);
