// P2 · Géométrie · « Devant, derrière, à droite, à gauche »
// (référentiel FWB, 2e primaire, bloc 1.1, p. 36 : devant, derrière, au-dessus, en dessous, face à face, dos à dos,
// premier, dernier, avant, après, faire demi-tour ; situer selon un point de vue ; se déplacer en suivant au moins trois
// consignes ; bande orientée).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, il } from '../../contextes.js';
import { enfant } from '../../dessins-geo4.js';
import { file, ANIMAUX } from '../../dessins-geo.js';
import { OBJETS2, rangee, etagere, bandeOrientee } from '../../dessins-p2.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // des situations et des déplacements à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Au-dessus, en dessous, à gauche, à droite', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Face à face, dos à dos ; la bande', emoji: '1f680' },
  { nom: 'Défi', detail: 'La droite d\'un autre, trois consignes', emoji: '1f3c6' },
];
const nomO = (n) => OBJETS2[n][1];
const deO = (n) => nomO(n).replace(/^le /, 'du ').replace(/^les /, 'des ').replace(/^la /, 'de la ').replace(/^l'/, 'de l\'');
const CONTRAIRE = [['au-dessus', 'en dessous'], ['devant', 'derrière'], ['à droite', 'à gauche'], ['avancer', 'reculer'], ['face à face', 'dos à dos']];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['etagere', 'rangee', 'contraire', 'file'], ['facedos', 'bande', 'rangee', 'contraire', 'file'], ['autre', 'consignes', 'facedos', 'consignes', 'rangee']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'etagere') { // trois planches : la réponse et un autre objet, jamais l'objet dont on parle
      const l = melanger(Object.keys(OBJETS2), rnd).slice(0, 3), i = entre(rnd, 0, 2), haut = i === 2 || (i === 1 && rnd() < 0.5), r = l[haut ? i - 1 : i + 1];
      return { type, l, i, haut, id: `e-${l.join('.')}-${i}-${haut}`, enonce: `Qu'est-ce qui est juste ${haut ? 'au-dessus' : 'en dessous'} ${deO(l[i])} ?${dessin(etagere(...l))}`, choix: melanger(l.filter((_, k) => k !== i).map(nomO), rnd), bonne: nomO(r) };
    }
    if (type === 'rangee') {
      const l = melanger(Object.keys(OBJETS2), rnd).slice(0, niveau ? 4 : 3), i = entre(rnd, 1, l.length - 2), g = rnd() < 0.5;
      return { type, l, i, g, id: `r-${l.join('.')}-${i}-${g}`, enonce: `Tu regardes l'étagère. Qu'est-ce qui est juste à ${g ? 'gauche' : 'droite'} ${deO(l[i])} ?${dessin(rangee(l))}`, choix: melanger(l.filter((x, k) => k !== i).map(nomO), rnd), bonne: nomO(l[g ? i - 1 : i + 1]) };
    }
    if (type === 'file') {
      // La file avance vers le drapeau : « devant » = plus près du drapeau.
      const l = melanger(Object.keys(ANIMAUX), rnd).slice(0, 4), i = entre(rnd, 1, 2), dev = rnd() < 0.5, nomA = (a) => ANIMAUX[a][1];
      return { type, l, i, dev, id: `fi-${l.join('.')}-${i}-${dev}`, enonce: `Qui est juste ${dev ? 'devant' : 'derrière'} ${nomA(l[i])} ?${dessin(file(l))}`, choix: melanger(l.filter((_, k) => k !== i).map(nomA), rnd), bonne: nomA(l[dev ? i - 1 : i + 1]) };
    }
    if (type === 'contraire') { const [a, b] = choisir(rnd, CONTRAIRE), sens = rnd() < 0.5, [x, y] = sens ? [a, b] : [b, a]; return situation({ id: `c-${x}`, question: `Le contraire ${/^[aeiouéèàâ]/.test(x) ? 'd\'' : 'de '}« ${x} », c'est…`, choix: melanger([y, ...melanger(CONTRAIRE.flat().filter((z) => z !== x && z !== y), rnd).slice(0, 2)], rnd), bonne: y, pourquoi: `« ${x} » et « ${y} » sont des contraires.` }); }
    if (type === 'facedos') {
      const sorte = choisir(rnd, ['face', 'dos', 'file']), [s1, s2] = { face: [1, -1], dos: [-1, 1], file: [1, 1] }[sorte];
      const noms = { face: 'face à face', dos: 'dos à dos', file: 'l\'un derrière l\'autre' };
      return { type, sorte, id: `f-${sorte}`, enonce: `Comment sont placés ces deux enfants ?${dessin(enfant('profil', { sens: s1, pull: '#2f6fe0' }), enfant('profil', { sens: s2, pull: '#e0533f', cheveux: '#d9a441' }))}`, choix: Object.values(noms), bonne: noms[sorte] };
    }
    if (type === 'bande') { const c = entre(rnd, 1, 8), k = entre(rnd, 2, 6), av = rnd() < 0.6 || c - k < 0; return { type, c, k, av, id: `b-${c}-${k}-${av}`, enonce: `Le jeton est sur la case ${c}. Il ${av ? 'avance' : 'recule'} de ${k} cases. Sur quelle case arrive-t-il ?${dessin(bandeOrientee(15, c))}`, saisie: true, bonne: String(av ? c + k : c - k) }; }
    if (type === 'consignes') {
      const c = entre(rnd, 2, 8), pas = [entre(rnd, 2, 5), -entre(rnd, 1, 3), entre(rnd, 1, 4)];
      let x = c; for (const p of pas) { x += p; if (x < 0 || x > 15) return null; }
      const txt = pas.map((p, i) => `${['D\'abord', 'Puis', 'Enfin'][i]}, il ${p > 0 ? 'avance' : 'recule'} de ${Math.abs(p)} case${Math.abs(p) > 1 ? 's' : ''}.`).join(' ');
      return { type, c, pas, id: `k-${c}-${pas.join('.')}`, enonce: `Le jeton est sur la case ${c}. ${txt} Sur quelle case arrive-t-il ?${dessin(bandeOrientee(15, c))}`, saisie: true, bonne: String(x) };
    }
    // autre : la droite de quelqu'un qui me fait face
    const qui = prenom(rnd), main = choisir(rnd, ['droite', 'gauche']), face = rnd() < 0.6;
    return situation({ id: `a-${main}-${face}`, histoire: face ? `${qui} est face à toi. ${il(qui) === 'elle' ? 'Elle' : 'Il'} lève sa main ${main}.` : `${qui} te tourne le dos. ${il(qui) === 'elle' ? 'Elle' : 'Il'} lève sa main ${main}.`, question: 'De quel côté vois-tu cette main ?', choix: ['à ma droite', 'à ma gauche'], bonne: face ? (main === 'droite' ? 'à ma gauche' : 'à ma droite') : `à ma ${main}`, pourquoi: face ? `Quand quelqu'un te fait face, sa droite est à ta gauche, et sa gauche à ta droite.` : `Quand quelqu'un te tourne le dos, il regarde comme toi : sa ${main} est à ta ${main}.` });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'etagere') return `<p>Sur l'étagère, de haut en bas : ${q.l.map(nomO).join(', ')}. Juste ${q.haut ? 'au-dessus' : 'en dessous'} ${deO(q.l[q.i])}, il y a <b>${q.bonne}</b>.</p>`;
  if (q.type === 'file') return `<p>La file avance vers le drapeau : celui qui est <b>devant</b> est plus près du drapeau, celui qui est <b>derrière</b> en est plus loin. Juste ${q.dev ? 'devant' : 'derrière'}, c'est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'rangee') return `<p>Je regarde l'étagère comme sur le dessin, de gauche à droite : ${q.l.map(nomO).join(', ')}. Juste à ${q.g ? 'gauche' : 'droite'} ${deO(q.l[q.i])}, il y a <b>${q.bonne}</b>.</p>`;
  if (q.type === 'facedos') return `<p>${{ face: 'Ils se regardent : ils sont <b>face à face</b>.', dos: 'Ils se tournent le dos : ils sont <b>dos à dos</b>.', file: 'Ils regardent du même côté, l\'un après l\'autre : <b>l\'un derrière l\'autre</b>.' }[q.sorte]}</p>`;
  if (q.type === 'bande') return `<p>Avancer, c'est aller vers les grands nombres ; reculer, vers les petits. ${q.c} ${q.av ? '+' : '−'} ${q.k} = <b>${q.bonne}</b>.</p>`;
  let x = q.c; const l = q.pas.map((p) => { const a = x; x += p; return `${a} ${p > 0 ? '+' : '−'} ${Math.abs(p)} = ${x}`; });
  return `<p>Je fais les consignes dans l'ordre : ${l.join(' ; ')}. Le jeton arrive sur la case <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
