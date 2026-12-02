// P1 · Géométrie · « Avancer et reculer sur une piste »
// (référentiel FWB, 1re primaire, bloc 1.1, p. 26 : sur une bande orientée, situer, placer et déplacer un objet
// d'une quantité donnée ; suivre deux consignes orales consécutives).
import { choisir, sansDoublon, entre, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { bande } from '../../dessins.js';
import { estJuste, dessin } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Avancer sur une piste de 10 cases', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Avancer et reculer jusqu\'à 20', emoji: '1f680' },
  { nom: 'Défi', detail: 'Deux consignes, la case de départ', emoji: '1f3c6' },
];

const pas = (a, b) => Array.from({ length: Math.abs(b - a) }, (_, i) => a + (b > a ? i + 1 : -i - 1));

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['avancer', 'avancer', 'avancer', 'probleme'], ['avancer', 'reculer', 'reculer', 'probleme'], ['deux', 'deux', 'depart', 'probleme']][niveau];
  const max = niveau === 0 ? 10 : 20;
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'avancer' || type === 'reculer') {
      const d = entre(rnd, 1, 6), x = type === 'avancer' ? entre(rnd, 1, max - d) : entre(rnd, d + 1, max); // jamais la case 0
      const arr = type === 'avancer' ? x + d : x - d;
      return { type, x, d, arr, id: `${type}-${x}-${d}`, enonce: `Le pion est sur la case ${x}. Il ${type === 'avancer' ? 'avance' : 'recule'} de ${d}. Sur quelle case arrive-t-il ?${niveau === 0 ? dessin(bande(0, max, { marque: [x] })) : ''}`, saisie: true, bonne: String(arr) };
    }
    if (type === 'deux') {
      const x = entre(rnd, 2, 14), a = entre(rnd, 2, 5), b = entre(rnd, 1, 4), sens = choisir(rnd, ['ar', 'ra']);
      const m = sens === 'ar' ? x + a : x - a, arr = sens === 'ar' ? m - b : m + b;
      if (m < 0 || m > 20 || arr < 0 || arr > 20) return null;
      return { type, x, a, b, sens, m, arr, id: `d-${x}-${a}-${b}-${sens}`, enonce: `Le pion est sur la case ${x}. Il ${sens === 'ar' ? 'avance' : 'recule'} de ${a}, puis il ${sens === 'ar' ? 'recule' : 'avance'} de ${b}. Sur quelle case arrive-t-il ?`, saisie: true, bonne: String(arr) };
    }
    if (type === 'depart') {
      const arr = entre(rnd, 4, 18), d = entre(rnd, 2, 5), avance = rnd() < 0.5, x = avance ? arr - d : arr + d;
      if (x < 0 || x > 20) return null;
      return { type, x, d, avance, arr, id: `dep-${arr}-${d}-${avance}`, enonce: `Le pion ${avance ? 'avance' : 'recule'} de ${d} et arrive sur la case ${arr}. De quelle case est-il parti ?`, saisie: true, bonne: String(x) };
    }
    // Problème : un jeu de l'oie.
    const qui = prenom(rnd), x = entre(rnd, 1, max - 7), d = entre(rnd, 2, 6);
    return probleme({ id: `pb-${x}-${d}`, histoire: `${qui} joue au jeu de l'oie. Son pion est sur la case ${x}. ${il(qui) === 'elle' ? 'Elle' : 'Il'} lance le dé et fait ${d}.`, question: 'Sur quelle case arrive son pion ?', calcul: `${x} + ${d}`, bonne: String(x + d), cherche: `la case ${d} plus loin que la case ${x}.`, etapes: [`J'avance de ${d} : ${pas(x, x + d).join(', ')}.`], phrase: `Le pion arrive sur la case ${x + d}.`, x, d });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'avancer' || q.type === 'reculer') return `<p>Je pars de ${q.x} sans le compter, et ${q.type === 'avancer' ? "j'avance" : 'je recule'} de ${q.d} : ${pas(q.x, q.arr).join(', ')}. Le pion arrive sur la case <b>${q.arr}</b>.</p>${dessin(bande(Math.max(0, Math.min(q.x, q.arr) - 1), Math.min(20, Math.max(q.x, q.arr) + 1), { marque: [q.x, q.arr], sauts: pas(q.x, q.arr).map((v, i, t) => [i ? t[i - 1] : q.x, v].sort((a, b) => a - b)) }))}`;
  if (q.type === 'deux') return `<p>1<sup>re</sup> consigne : ${q.x} → ${q.m} (${pas(q.x, q.m).join(', ')}).</p><p>2<sup>e</sup> consigne : ${q.m} → ${q.arr} (${pas(q.m, q.arr).join(', ')}). Le pion arrive sur la case <b>${q.arr}</b>.</p>`;
  return `<p>Je fais le chemin à l'envers : le pion ${q.avance ? 'a avancé' : 'a reculé'} de ${q.d}, donc ${q.avance ? 'je recule' : "j'avance"} de ${q.d} à partir de ${q.arr} : ${pas(q.arr, q.x).join(', ')}. Il est parti de la case <b>${q.x}</b>.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'depart' ? `Le pion est parti de la case ${q.x}.` : `Le pion arrive sur la case ${q.arr}.`);
