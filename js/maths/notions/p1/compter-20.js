// P1 · Nombres et calculs · « Compter jusqu'à 20 (et la comptine jusqu'à 39) »
// (référentiel FWB, 1re primaire, bloc 3.1, p. 31-32 : dire les nombres dans l'ordre jusqu'à 39 ;
// dénombrer des collections jusqu'à 20 ; juste avant, juste après).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { objets, bande, OBJETS } from '../../dessins.js';
import { estJuste, dessin, COLLECTION, qte, combienDe, pl } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Compter jusqu\'à 10', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Jusqu\'à 20, la comptine jusqu\'à 30', emoji: '1f680' },
  { nom: 'Défi', detail: 'Objets en vrac, la comptine jusqu\'à 39', emoji: '1f3c6' },
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['compter', 'compter', 'apres', 'avant', 'probleme'], ['compter', 'apres', 'avant', 'suite', 'probleme'], ['compter', 'suite', 'apres', 'verifier', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const o = choisir(rnd, COLLECTION);
    if (type === 'compter') {
      const n = [() => entre(rnd, 3, 10), () => entre(rnd, 8, 20), () => entre(rnd, 11, 20)][niveau]();
      const disposition = niveau === 0 ? 'rangs' : 'vrac';
      return { type, id: `c-${n}-${o}`, n, o, enonce: `${combienDe(o)} y a-t-il ?${dessin(objets(n, o, { disposition, rnd }))}`, saisie: true, bonne: String(n) };
    }
    if (type === 'apres' || type === 'avant') {
      const max = [10, 30, 39][niveau];
      // Défi : les passages de dizaine (19 → 20, 29 → 30 ; 30 → 29, 20 → 19).
      const n = niveau === 2 && rnd() < 0.6 ? choisir(rnd, type === 'apres' ? [9, 19, 29] : [10, 20, 30]) : type === 'apres' ? entre(rnd, 1, max - 1) : entre(rnd, 2, max);
      const bonne = type === 'apres' ? n + 1 : n - 1;
      const aide = niveau === 0 ? dessin(bande(Math.max(0, Math.min(n, bonne) - 3), Math.min(max, Math.max(n, bonne) + (type === 'apres' ? 0 : 1)), { cache: [bonne], marque: [n] })) : '';
      return { type, id: `${type}-${n}`, n, max, enonce: `Quel nombre vient juste ${type === 'apres' ? 'après' : 'avant'} ${grand(`${n} ?`)}${aide}`, consigneVoix: `Quel nombre vient juste ${type === 'apres' ? 'après' : 'avant'} ${n} ?`, saisie: true, bonne: String(bonne) };
    }
    if (type === 'suite') {
      const desc = niveau === 2 && rnd() < 0.5;
      const max = niveau === 1 ? 30 : 39;
      const debut = desc ? entre(rnd, 4, max) : entre(rnd, 1, max - 3);
      const v = [0, 1, 2, 3].map((i) => (desc ? debut - i : debut + i));
      const k = entre(rnd, 1, 3);
      return { type, id: `s-${v.join('.')}-${k}`, v, k, desc, enonce: `Quel nombre manque ?${grand(v.map((x, i) => (i === k ? '…' : x)).join(', '))}`, saisie: true, bonne: String(v[k]) };
    }
    if (type === 'verifier') {
      const n = entre(rnd, 11, 20), dit = n + choisir(rnd, [-1, 0, 0, 1]);
      if (dit > 20) return null;
      return { type, id: `v-${n}-${dit}-${o}`, n, dit, o, enonce: `Y a-t-il ${qte(dit, o)} ?${dessin(objets(n, o, { disposition: 'vrac', rnd }))}`, choix: ['Oui', 'Non'], bonne: n === dit ? 'Oui' : 'Non' };
    }
    // Problème : un objet de plus ou de moins (juste après, juste avant).
    // Des objets qu'un enfant peut avoir (pas de grenouilles ni de papillons).
    const o2 = choisir(rnd, ['pomme', 'ballon', 'etoile', 'livre', 'cadeau', 'carotte', 'fleur', 'oeuf']);
    const qui = prenom(rnd), n = niveau === 0 ? entre(rnd, 3, 9) : entre(rnd, 9, 19);
    const gagne = niveau === 0 || rnd() < 0.5;
    const bonne = gagne ? n + 1 : n - 1;
    const histoire = gagne
      ? `${qui} a ${qte(n, o2)}. On lui en donne encore 1.${niveau < 2 ? dessin(objets(n + 1, o2, { plus: 1 })) : ''}`
      : `${qui} a ${qte(n, o2)}. ${il(qui) === 'elle' ? 'Elle' : 'Il'} en donne 1 à son frère.${niveau < 2 ? dessin(objets(n, o2, { barres: 1 })) : ''}`;
    return probleme({ id: `pb-${gagne ? 'g' : 'p'}-${n}-${o2}`, histoire, question: `${combienDe(o2)} ${qui} a-t-${il(qui)} maintenant ?`, calcul: `${n} ${gagne ? '+' : '−'} 1`, bonne: String(bonne), cherche: `${combienDe(o2).toLowerCase()} ${qui} a maintenant, avec ${OBJETS[o2].f ? 'une' : 'un'} de ${gagne ? 'plus' : 'moins'}.`, etapes: [gagne ? `Juste après ${n}, c'est ${bonne}.` : `Juste avant ${n}, c'est ${bonne}.`], phrase: `${qui} a maintenant ${qte(bonne, o2)}.`, n, gagne, o: o2 });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'compter') return `<p>Je touche chaque ${pl(q.o, 1)} une seule fois en disant un nombre : 1, 2, 3… Le dernier nombre que je dis est <b>${q.n}</b>.</p>${dessin(objets(q.n, q.o))}<p>Astuce : une rangée pleine, c'est 5.</p>`;
  if (q.type === 'apres' || q.type === 'avant') {
    const b = Number(q.bonne);
    return `<p>Je dis la comptine : ${[Math.min(q.n, b) - 1, Math.min(q.n, b), Math.max(q.n, b), Math.max(q.n, b) + 1].filter((x) => x >= 1 && x <= q.max).join(', ')}. Juste ${q.type === 'apres' ? 'après' : 'avant'} ${q.n}, c'est <b>${b}</b>.</p>`;
  }
  if (q.type === 'suite') return `<p>Les nombres ${q.desc ? 'reculent' : 'avancent'} de 1 : ${q.v.join(', ')}. Le nombre caché est <b>${q.bonne}</b>.</p>`;
  return `<p>Je compte en touchant chaque ${pl(q.o, 1)} une seule fois : il y en a <b>${q.n}</b>. ${q.n === q.dit ? 'Oui' : 'Non'}, ${q.n === q.dit ? `il y en a bien ${q.dit}` : `il n'y en a pas ${q.dit}`}.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'compter' ? `Il y en a ${q.n}.` : q.type === 'apres' ? `Juste après ${q.n}, c'est ${q.bonne}.` : q.type === 'avant' ? `Juste avant ${q.n}, c'est ${q.bonne}.` : '');
