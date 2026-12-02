// P1 · Grandeurs et mesures · « Mesurer avec un étalon (mains, crayons…) »
// (référentiel FWB, 1re primaire, bloc 2.2, p. 29 : mesurer une longueur à l'aide d'un étalon non conventionnel
// (corporel, familier, commun à la classe) et exprimer un résultat approximatif).
import { entre, choisir, sansDoublon, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { mesure, ETALONS, NOMS_COULEURS } from '../../dessins-mesures.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Compter les étalons', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Un peu plus de…, comparer deux mesures', emoji: '1f680' },
  { nom: 'Défi', detail: 'Changer d\'étalon, mesure mal faite', emoji: '1f3c6' },
];

const MAX = { trombone: 8, gomme: 6, crayon: 3 };
const nom = (e, n) => (n === 1 ? ETALONS[e].s : ETALONS[e].p);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['combien', 'combien', 'combien', 'probleme'], ['combien', 'environ', 'comparer', 'probleme'], ['changer', 'bien-mesure', 'environ', 'comparer', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const e = choisir(rnd, ['trombone', 'gomme', 'crayon']), t = ETALONS[e].t;
    if (type === 'combien') {
      const n = entre(rnd, 2, MAX[e]);
      return { type, e, n, id: `c-${e}-${n}`, enonce: `Combien de ${ETALONS[e].p} mesure ce ruban ?${dessin(mesure(e, n * t, n))}`, saisie: true, bonne: String(n) };
    }
    if (type === 'environ') {
      const n = entre(rnd, 2, MAX[e] - 1), plus = rnd() < 0.5;
      const l = plus ? n * t + Math.round(t * 0.4) : n * t - Math.round(t * 0.4);
      const choix = [`Un peu plus de ${n} ${nom(e, n)}`, `Un peu moins de ${n} ${nom(e, n)}`, `Exactement ${n} ${nom(e, n)}`];
      return { type, e, n, plus, id: `e-${e}-${n}-${plus}`, enonce: `Combien mesure ce ruban ?${dessin(mesure(e, l, n))}`, choix, bonne: choix[plus ? 0 : 1] };
    }
    if (type === 'comparer') {
      const a = entre(rnd, 2, 9), b = a + choisir(rnd, [-3, -2, -1, 1, 2, 3]), [ca, cb] = choisir(rnd, [[0, 1], [1, 0], [2, 3]]);
      if (b < 2) return null;
      const A = `Le ruban ${NOMS_COULEURS[ca]}`, B = `Le ruban ${NOMS_COULEURS[cb]}`;
      return situation({ id: `co-${a}-${b}-${ca}`, histoire: `${A} mesure ${a} gommes. ${B} mesure ${b} gommes.`, question: 'Quel ruban est le plus long ?', choix: [A, B], bonne: a > b ? A : B, pourquoi: `Les deux rubans sont mesurés avec le même étalon : ${Math.max(a, b)} gommes, c'est plus que ${Math.min(a, b)} gommes.`, a, b });
    }
    if (type === 'changer') {
      const [petit, grand] = choisir(rnd, [['trombone', 'crayon'], ['gomme', 'crayon'], ['trombone', 'gomme']]);
      const n = petit === 'trombone' ? entre(rnd, 6, 9) : entre(rnd, 4, 6); // un cahier : environ 9 trombones, 6 gommes
      const choix = [`Plus de ${n} ${ETALONS[grand].p}`, `Moins de ${n} ${ETALONS[grand].p}`, `${n} ${ETALONS[grand].p}`];
      return situation({ id: `ch-${n}-${petit}-${grand}`, histoire: `Le cahier mesure ${n} ${ETALONS[petit].p}. Un${ETALONS[grand].f ? 'e' : ''} ${ETALONS[grand].s} est plus long${ETALONS[grand].f ? 'ue' : ''} qu'un${ETALONS[petit].f ? 'e' : ''} ${ETALONS[petit].s}.`, question: `Avec des ${ETALONS[grand].p}, combien mesure le cahier ?`, choix, bonne: choix[1], pourquoi: `L'étalon est plus grand : il en faut <b>moins</b>. Le cahier mesure moins de ${n} ${ETALONS[grand].p}.` });
    }
    if (type === 'bien-mesure') {
      const n = entre(rnd, 3, Math.min(6, MAX[e])), bien = rnd() < 0.5;
      const qui = prenom(rnd);
      return situation({ id: `bm-${e}-${n}-${bien}`, histoire: `${qui} mesure ce ruban avec des ${ETALONS[e].p}.${dessin(mesure(e, bien ? n * t : n * t + (n - 1) * Math.round(t * 0.3) + 6, n, { trou: bien ? 0 : Math.round(t * 0.3) }))}`, question: `${qui} a-t-${il(qui)} bien mesuré ?`, choix: ['Oui', 'Non'], bonne: bien ? 'Oui' : 'Non', pourquoi: bien ? `Les ${ETALONS[e].p} sont posé${ETALONS[e].f ? 'e' : ''}s bout à bout, sans trou, du début à la fin : c'est bien mesuré.` : `Il y a des trous entre les ${ETALONS[e].p} : la mesure est fausse. Il faut les poser <b>bout à bout</b>.` });
    }
    // Problème : il manque combien d'étalons (≤ 10).
    const qui = prenom(rnd), b = entre(rnd, 4, 10), a = entre(rnd, 2, b - 1);
    return probleme({ id: `pb-${b}-${a}`, histoire: `Pour décorer la classe, il faut un ruban de ${b} crayons de long. Le ruban de ${qui} mesure ${a} crayons.`, question: 'Combien de crayons manque-t-il ?', calcul: `${b} − ${a}`, bonne: String(b - a), cherche: `ce qu'il faut ajouter à ${a} crayons pour arriver à ${b} crayons.`, etapes: [`${a} + ${b - a} = ${b}`, `${b} − ${a} = ${b - a}`], phrase: `Il manque ${b - a} crayon${b - a > 1 ? 's' : ''}.`, a, b });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'combien') return `<p>Je compte les ${ETALONS[q.e].p} posé${ETALONS[q.e].f ? 'e' : ''}s bout à bout : ${Array.from({ length: q.n }, (_, i) => i + 1).join(', ')}. Le ruban mesure <b>${q.n} ${nom(q.e, q.n)}</b>.</p>`;
  return `<p>Je compte ${q.n} ${nom(q.e, q.n)}. ${q.plus ? 'Le ruban dépasse encore un peu' : `Le ruban s'arrête un peu avant la fin ${ETALONS[q.e].f ? 'de la dernière' : 'du dernier'}`} : <b>${q.bonne.toLowerCase()}</b>.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : q.type === 'combien' ? `Le ruban mesure ${q.n} ${nom(q.e, q.n)}.` : '');
