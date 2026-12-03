// P2 · Nombres et calculs · « Pair et impair »
// (référentiel FWB, 2e primaire, bloc 3.1, p. 43 : utiliser les mots « pair » et « impair »).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom } from '../../contextes.js';
import { objets } from '../../dessins.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // des situations « par deux » à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Faire des paires, le dernier chiffre', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Jusqu\'à 100, l\'intrus', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le nombre pair qui suit, par deux', emoji: '1f3c6' },
];
const pi = (n) => (n % 2 ? 'impair' : 'pair');
const OBJ = ['pomme', 'fleur', 'etoile', 'ballon', 'champignon'];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['jetons', 'nombre', 'jetons', 'pardeux'], ['nombre', 'intrus', 'jetons', 'pardeux'], ['intrus', 'suivant', 'nombre', 'pardeux']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'jetons') { const n = entre(rnd, 5, niveau ? 20 : 14), o = choisir(rnd, OBJ); return { type, n, id: `j-${n}-${o}`, enonce: `Ce nombre d'objets est-il pair ou impair ? (Ils sont rangés deux par deux.)${dessin(objets(n, o, { disposition: 'paires' }))}`, choix: ['pair', 'impair'], bonne: pi(n) }; }
    if (type === 'nombre') { const n = niveau === 0 ? entre(rnd, 10, 30) : entre(rnd, 21, 100); return { type, n, id: `n-${n}`, enonce: `Ce nombre est-il pair ou impair ?${grand(String(n))}`, choix: ['pair', 'impair'], bonne: pi(n) }; }
    if (type === 'intrus') { // 3 nombres de la même sorte et 1 intrus
      const paire = rnd() < 0.5, l = new Set();
      while (l.size < 3) { const x = entre(rnd, 10, 99); if ((x % 2 === 0) === paire) l.add(x); }
      let intrus; do intrus = entre(rnd, 10, 99); while ((intrus % 2 === 0) === paire);
      const choix = melanger([...l, intrus], rnd).map(String);
      return { type, paire, intrus, id: `i-${[...choix].sort().join('.')}`, enonce: `Quel nombre n'est pas comme les autres ? (Pense à pair et impair.)`, choix, bonne: String(intrus) };
    }
    if (type === 'suivant') { const n = entre(rnd, 11, 97), quoi = choisir(rnd, ['pair', 'impair']), r = n % 2 === (quoi === 'pair' ? 1 : 0) ? n + 1 : n + 2; return { type, n, quoi, id: `s-${n}-${quoi}`, enonce: `Quel est le premier nombre <b>${quoi}</b> après <b>${n}</b> ?`, saisie: true, bonne: String(r) }; }
    // par deux : reste-t-il quelqu'un seul ?
    const n = entre(rnd, 11, 29), qui = prenom(rnd), sorte = choisir(rnd, ['eleves', 'chaussettes', 'bancs']);
    const histoire = { eleves: `Il y a ${n} élèves dans la classe de ${qui}. Ils se mettent par deux pour aller à la piscine.`, chaussettes: `${qui} a ${n} chaussettes dans son tiroir et les range par paires.`, bancs: `${n} enfants s'assoient deux par deux sur des bancs de 2 places.` }[sorte];
    const question = { eleves: 'Un élève reste-t-il tout seul, sans compagnon ?', chaussettes: 'Reste-t-il une chaussette toute seule ?', bancs: 'Un enfant se retrouve-t-il seul sur un banc ?' }[sorte];
    return situation({ id: `p-${sorte}-${n}`, histoire, question, choix: ['Oui', 'Non'], bonne: n % 2 ? 'Oui' : 'Non', pourquoi: `${n} est ${pi(n)} (il finit par ${n % 10}) : ${n % 2 ? `${(n - 1) / 2} paires et ${sorte === 'chaussettes' ? '1 toute seule' : '1 tout seul'}` : `${n / 2} paires, ${sorte === 'chaussettes' ? 'aucune ne reste seule' : 'personne ne reste seul'}`}.`, n });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'jetons') return `<p>${q.n % 2 ? `Il reste un objet tout seul : ${q.n} est <b>impair</b>.` : `Tous les objets ont un compagnon : ${q.n} est <b>pair</b>.`}</p>`;
  if (q.type === 'nombre') return `<p>${q.n} finit par ${q.n % 10}. ${q.n % 2 ? 'Les nombres qui finissent par 1, 3, 5, 7 ou 9 sont impairs' : 'Les nombres qui finissent par 0, 2, 4, 6 ou 8 sont pairs'} : <b>${pi(q.n)}</b>.</p>`;
  if (q.type === 'intrus') return `<p>Les autres nombres sont ${q.paire ? 'pairs' : 'impairs'} ; <b>${q.intrus}</b> est ${q.paire ? 'impair' : 'pair'} (il finit par ${q.intrus % 10}).</p>`;
  return `<p>Après ${q.n} : ${q.n + 1} est ${pi(q.n + 1)}${q.bonne === String(q.n + 1) ? '' : `, ${q.n + 2} est ${pi(q.n + 2)}`}. Le nombre ${q.quoi} qui suit est <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
