// P1 · Nombres et calculs · « Décomposer et recomposer les nombres jusqu'à 20 »
// (référentiel FWB, 1re primaire, bloc 3.1, p. 32 : décomposer et recomposer les nombres de 1 à 20 en deux termes
// non ordonnés, en plusieurs termes (addition réitérée), en « nombre de paquets de… », en lien avec la numération).
import { entre, choisir, melanger, sansDoublon, grand } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { cadres, objets } from '../../dessins.js';
import { estJuste, dessin, qte, combienDe } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Couper un nombre jusqu\'à 10 en deux', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Jusqu\'à 20, la dizaine, les paquets', emoji: '1f680' },
  { nom: 'Défi', detail: 'Plusieurs morceaux, l\'intrus', emoji: '1f3c6' },
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['completer', 'completer', 'quelle', 'probleme'], ['completer', 'dizaine', 'paquets', 'quelle', 'probleme'], ['plusieurs', 'intrus', 'paquets', 'completer', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisir(rnd, types);
    if (type === 'completer') {
      const n = niveau === 0 ? entre(rnd, 3, 10) : entre(rnd, 8, 20), a = entre(rnd, 1, n - 1);
      const gauche = rnd() < 0.5;
      const aide = niveau === 0 ? dessin(cadres(a, n - a, { nb: 1, bVides: true })) : '';
      return { type, n, a, id: `c-${n}-${a}-${gauche ? 'g' : 'd'}`, enonce: `Quel nombre manque ?${grand(gauche ? `${n} = ${a} + …` : `${n} = … + ${a}`)}${aide}`, saisie: true, bonne: String(n - a) };
    }
    if (type === 'quelle') {
      const n = niveau === 0 ? entre(rnd, 4, 10) : entre(rnd, 11, 20);
      const a = entre(rnd, 1, n - 1), bonne = `${a} + ${n - a}`;
      const fausses = [];
      for (let e = 0; e < 30 && fausses.length < 2; e++) { const x = entre(rnd, 1, n - 1), y = n - x + choisir(rnd, [-2, -1, 1, 2]); const t = `${x} + ${y}`; if (y > 0 && !fausses.includes(t) && x + y !== n) fausses.push(t); }
      if (fausses.length < 2) return null;
      return { type, n, id: `q-${n}-${a}`, enonce: `Quelle addition fait ${grand(`${n} ?`)}`, choix: melanger([bonne, ...fausses], rnd), bonne };
    }
    if (type === 'dizaine') {
      const n = entre(rnd, 11, 19), sens = choisir(rnd, ['u', 'd', 'n']);
      if (sens === 'n') return { type, n, sens, id: `d-${n}-n`, enonce: `Quel nombre manque ?${grand(`… = 10 + ${n - 10}`)}`, saisie: true, bonne: String(n) };
      return { type, n, sens, id: `d-${n}-${sens}`, enonce: `Quel nombre manque ?${grand(sens === 'u' ? `${n} = 10 + …` : `${n} = … + ${n - 10}`)}`, saisie: true, bonne: String(sens === 'u' ? n - 10 : 10) };
    }
    if (type === 'paquets') {
      const t = choisir(rnd, [2, 5, 10]), k = t === 2 ? entre(rnd, 2, 10) : t === 5 ? entre(rnd, 2, 4) : 2;
      if (niveau === 1 && t === 10) return null;
      return { type, t, k, id: `p-${t}-${k}`, enonce: `${grand(`${t * k} = … paquets de ${t}`)}${dessin(objets(t * k, 'fleur', { disposition: t === 2 ? 'paires' : 'rangs' }))}`, consigneVoix: `${t * k}, c'est combien de paquets de ${t} ?`, saisie: true, bonne: String(k) };
    }
    if (type === 'plusieurs') {
      const n = entre(rnd, 8, 20), a = entre(rnd, 1, 6), b = entre(rnd, 1, 6);
      if (n - a - b < 1) return null;
      return { type, n, a, b, id: `pl-${n}-${a}-${b}`, enonce: `Quel nombre manque ?${grand(`${n} = ${a} + ${b} + …`)}`, saisie: true, bonne: String(n - a - b) };
    }
    if (type === 'intrus') {
      const n = entre(rnd, 8, 20);
      const bonnes = new Set();
      while (bonnes.size < 3) { const a = entre(rnd, 1, n - 1); bonnes.add(rnd() < 0.3 && n - a > 2 ? `${a} + ${n - a - 2} + 2` : `${a} + ${n - a}`); }
      const x = entre(rnd, 1, n - 2), faux = `${x} + ${n - x + choisir(rnd, [-1, 1])}`;
      if ([...bonnes].includes(faux)) return null;
      return { type, n, id: `in-${n}-${faux}`, enonce: `Quel calcul ne fait pas ${grand(`${n} ?`)}`, choix: melanger([...bonnes, faux], rnd), bonne: faux };
    }
    // Problème : deux vases, deux boites (« combien dans l'autre ? »).
    const qui = prenom(rnd), n = niveau === 0 ? entre(rnd, 4, 10) : entre(rnd, 11, 20), a = entre(rnd, 1, n - 1);
    const o = choisir(rnd, ['fleur', 'oeuf', 'livre']);
    const lieux = { fleur: ['deux vases', 'le premier vase', "l'autre vase"], oeuf: ['deux paniers', 'le premier panier', "l'autre panier"], livre: ['deux étagères', 'la première étagère', "l'autre étagère"] }[o];
        return probleme({ id: `pb-${o}-${n}-${a}`, histoire: `${qui} a ${qte(n, o)} dans ${lieux[0]}. Il y en a ${a} dans ${lieux[1]}.${niveau === 0 ? dessin(objets(a, o), objets(n - a, o)) : ''}`, question: `${combienDe(o)} y a-t-il dans ${lieux[2]} ?`, calcul: `${n} − ${a}`, bonne: String(n - a), cherche: `le morceau qui manque : ${n} = ${a} + …`, etapes: [`Je compte à partir de ${a} jusqu'à ${n} : ${Array.from({ length: n - a }, (_, i) => a + 1 + i).join(', ')}.`, `${n} = ${a} + ${n - a}`], phrase: `Il y a ${qte(n - a, o)} dans ${lieux[2]}.`, n, a });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'completer') return `<p>J'ai ${q.a}, il me faut ${q.n}. Je compte à partir de ${q.a} : ${Array.from({ length: q.n - q.a }, (_, i) => q.a + 1 + i).join(', ')}. J'ai dit <b>${q.n - q.a}</b> nombre${q.n - q.a > 1 ? 's' : ''}.</p><p>${q.n} = ${q.a} + ${q.n - q.a}</p>${q.n <= 10 ? dessin(cadres(q.a, q.n - q.a, { nb: 1 })) : ''}`;
  if (q.type === 'quelle') return `<p>Je calcule chaque addition : seule <b>${q.bonne}</b> fait ${q.n}.</p>`;
  if (q.type === 'dizaine') return `<p>${q.n}, c'est 1 dizaine et ${q.n - 10} unités : <b>${q.n} = 10 + ${q.n - 10}</b>.</p>`;
  if (q.type === 'paquets') return `<p>Je compte par ${q.t} : ${Array.from({ length: q.k }, (_, i) => q.t * (i + 1)).join(', ')}. J'ai fait <b>${q.k}</b> paquets de ${q.t}.</p>`;
  if (q.type === 'plusieurs') return `<p>${q.a} + ${q.b} = ${q.a + q.b}. Pour aller jusqu'à ${q.n}, il manque <b>${q.n - q.a - q.b}</b> : ${q.n} = ${q.a} + ${q.b} + ${q.n - q.a - q.b}.</p>`;
  return `<p>${q.bonne} = ${q.bonne.split(' + ').reduce((s, x) => s + Number(x), 0)}, pas ${q.n}. Les autres calculs font bien ${q.n}.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'completer' ? `${q.n} = ${q.a} + ${q.n - q.a}.` : q.type === 'paquets' ? `${q.t * q.k} = ${q.k} paquets de ${q.t}.` : '');
