// P1 · Nombres et calculs · « Comparer : plus que, moins que, autant ; <, >, = »
// (référentiel FWB, 1re primaire, bloc 3.1, p. 31-32 : vocabulaire de la cardinalité (égal, plus petit, plus grand) ;
// associer les symboles <, > et = ; comparer les nombres de 1 à 20).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { deuxPrenoms, probleme, explicationProbleme } from '../../contextes.js';
import { objets } from '../../dessins.js';
import { estJuste, COLLECTION, qte, dePl } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Plus, moins, autant ; jusqu\'à 10', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Les signes jusqu\'à 20', emoji: '1f680' },
  { nom: 'Défi', detail: 'Vrai ou faux, les pièges', emoji: '1f3c6' },
];

const signe = (a, b) => (a < b ? '<' : a > b ? '>' : '=');
const lu = { '<': 'est plus petit que', '>': 'est plus grand que', '=': 'est égal à' };
const S = ['<', '>', '='];
const SIGNES = (s) => s.replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['tas', 'tas', 'signe', 'probleme'], ['signe', 'signe', 'plus-grand', 'tas', 'probleme'], ['vrai-faux', 'signe', 'plus-petit', 'plus-grand', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const max = niveau === 0 ? 10 : 20;
    if (type === 'tas') {
      const o = choisir(rnd, COLLECTION), a = entre(rnd, 2, niveau === 0 ? 10 : 15);
      const b = rnd() < 0.2 ? a : Math.max(1, a + choisir(rnd, niveau === 0 ? [-3, -2, 2, 3] : [-2, -1, 1, 2]));
      if (b > (niveau === 0 ? 10 : 15)) return null;
      const bonne = a > b ? 'À gauche' : a < b ? 'À droite' : 'Autant des deux côtés';
      return { type, o, a, b, id: `t-${a}-${b}-${o}`, enonce: `Où y a-t-il le plus ${dePl(o)} ?<span class="dessin deux-tas"><span>${objets(a, o)}</span><span>${objets(b, o)}</span></span>`, choix: ['À gauche', 'À droite', 'Autant des deux côtés'], bonne };
    }
    if (type === 'signe') {
      let a = entre(rnd, 0, max), b = rnd() < 0.15 ? a : entre(rnd, 0, max);
      if (niveau === 2 && rnd() < 0.5) { a = entre(rnd, 2, 9); b = 10 + entre(rnd, 0, a - 1); if (rnd() < 0.5) [a, b] = [b, a]; } // piège : un seul chiffre contre une dizaine (9 et 12)
      return { type, a, b, id: `s-${a}-${b}`, enonce: `Quel signe faut-il mettre ?${grand(`${a} … ${b}`)}`, consigneVoix: `Quel signe faut-il mettre entre ${a} et ${b} ?`, choix: S, bonne: signe(a, b) };
    }
    if (type === 'plus-grand' || type === 'plus-petit') {
      const v = new Set();
      while (v.size < (niveau === 2 ? 4 : 3)) v.add(niveau === 2 && v.size === 0 ? entre(rnd, 2, 9) : entre(rnd, 1, 20));
      const t = melanger([...v], rnd), bonne = type === 'plus-grand' ? Math.max(...t) : Math.min(...t);
      return { type, v: t, id: `${type}-${t.join('.')}`, enonce: `Quel est le nombre le plus ${type === 'plus-grand' ? 'grand' : 'petit'} ?`, choix: t.map(String), bonne: String(bonne) };
    }
    if (type === 'vrai-faux') {
      const a = entre(rnd, 1, 20), b = entre(rnd, 1, 20), s = choisir(rnd, S);
      if (s === '=' && a !== b && rnd() < 0.5) return null;
      return { type, a, b, s, id: `v-${a}${s}${b}`, enonce: `Vrai ou faux ?${grand(SIGNES(`${a} ${s} ${b}`))}`, choix: ['Vrai', 'Faux'], bonne: signe(a, b) === s ? 'Vrai' : 'Faux' };
    }
    // Problème : qui en a le plus (ou le moins) ?
    const [x, y] = deuxPrenoms(rnd), o = choisir(rnd, ['etoile', 'livre', 'carotte', 'diamant', 'ballon']);
    const a = entre(rnd, 2, max), b = a + choisir(rnd, [-3, -2, -1, 1, 2, 3]);
    if (b < 1 || b > max) return null;
    const moins = niveau === 2 && rnd() < 0.5, gagnant = (moins ? a < b : a > b) ? x : y;
    return probleme({ id: `pb-${a}-${b}-${moins ? 'm' : 'p'}`, histoire: `${x} a ${qte(a, o)}. ${y} a ${qte(b, o)}.`, question: `Qui en a le ${moins ? 'moins' : 'plus'} ?`, calcul: `${a} ${signe(a, b)} ${b}`, bonne: gagnant, choix: [x, y, 'Autant tous les deux'], cherche: `qui a le ${moins ? 'plus petit' : 'plus grand'} nombre ${dePl(o)}.`, etapes: [SIGNES(`${a} ${signe(a, b)} ${b}`)], phrase: `${gagnant} en a le ${moins ? 'moins' : 'plus'}.`, a, b });
  });
}

const regle = (a, b) => {
  const s = signe(a, b);
  if (s === '=') return `${a} et ${b}, c'est le même nombre : <b>${a} = ${b}</b>.`;
  const raison = (a >= 10) !== (b >= 10) ? `${Math.max(a, b)} a ${Math.max(a, b) >= 20 ? '2 dizaines' : 'une dizaine'}, ${Math.min(a, b)} n'en a pas.` : `Sur la bande, ${Math.max(a, b)} est après ${Math.min(a, b)}.`;
  return `${raison} La bouche du crocodile s'ouvre vers ${Math.max(a, b)} : <b>${SIGNES(`${a} ${s} ${b}`)}</b> (${a} ${lu[s]} ${b}).`;
};

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'tas') return `<p>Je compte : ${q.a} à gauche et ${q.b} à droite. ${q.a === q.b ? 'Il y en a <b>autant</b>.' : `<b>${Math.max(q.a, q.b)}</b> est plus grand que ${Math.min(q.a, q.b)}.`}</p>`;
  if (q.type === 'signe') return `<p>${regle(q.a, q.b)}</p>`;
  if (q.type === 'vrai-faux') return `<p>${regle(q.a, q.b)} Donc « ${SIGNES(`${q.a} ${q.s} ${q.b}`)} » est <b>${q.bonne.toLowerCase()}</b>.</p>`;
  const tri = [...q.v].sort((m, n) => m - n);
  return `<p>Je range du plus petit au plus grand : ${tri.join(', ')}. Le plus ${q.type === 'plus-grand' ? 'grand' : 'petit'} est <b>${q.bonne}</b>.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'signe' ? SIGNES(`${q.a} ${q.bonne} ${q.b}`) : '');
