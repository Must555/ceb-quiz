// P1 · Nombres et calculs · « Compter par 2 et par 5 »
// (référentiel FWB, 1re primaire, bloc 3.1, p. 31-32 : compter par 2 et par 5 jusqu'à 20 ;
// dénombrer des collections en comptant par 2 ou par 5).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { objets, mains, bande } from '../../dessins.js';
import { estJuste, propositions, dessin } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Les suites de 2 en 2 et de 5 en 5', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Compter des paires et des mains', emoji: '1f680' },
  { nom: 'Défi', detail: 'À reculons, l\'intrus', emoji: '1f3c6' },
];

const suiteDe = (pas, desc) => {
  const tout = Array.from({ length: 20 / pas + 1 }, (_, i) => i * pas);
  return desc ? tout.reverse() : tout;
};

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['suite', 'suite', 'paires', 'probleme'], ['suite', 'paires', 'mains', 'probleme'], ['suite', 'intrus', 'sauts', 'mains', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'suite') {
      const pas = choisir(rnd, [2, 2, 5]), desc = niveau === 2 && rnd() < 0.6;
      const tout = suiteDe(pas, desc), l = Math.min(4, tout.length);
      const debut = entre(rnd, 0, tout.length - l), v = tout.slice(debut, debut + l);
      const k = niveau === 0 ? l - 1 : entre(rnd, 1, l - 1);
      return { type, pas, desc, v, k, id: `s-${v.join('.')}-${k}`, enonce: `Compte ${desc ? 'à reculons ' : ''}de ${pas} en ${pas}. Quel nombre manque ?${grand(v.map((x, i) => (i === k ? '…' : x)).join(', '))}`, saisie: true, bonne: String(v[k]) };
    }
    if (type === 'paires') {
      const k = niveau === 0 ? entre(rnd, 2, 5) : entre(rnd, 4, 10);
      return { type, k, id: `p-${k}`, enonce: `Combien de carottes ? Compte par 2.${dessin(objets(2 * k, 'carotte', { disposition: 'paires' }))}`, saisie: true, bonne: String(2 * k) };
    }
    if (type === 'mains') {
      const k = entre(rnd, 2, 4);
      return { type, k, id: `m-${k}`, enonce: `Combien de doigts ? Compte par 5.${dessin(mains(5 * k))}`, saisie: true, bonne: String(5 * k) };
    }
    if (type === 'intrus') {
      const pas = choisir(rnd, [2, 5]);
      const tout = suiteDe(pas, false), debut = entre(rnd, 1, tout.length - 4);
      const v = tout.slice(debut, debut + 4);
      const k = entre(rnd, 1, 2), faux = v[k] + choisir(rnd, [-1, 1]);
      const montre = v.map((x, i) => (i === k ? faux : x));
      return { type, pas, v, k, faux, id: `i-${montre.join('.')}`, enonce: `On compte de ${pas} en ${pas}. Quel nombre est une erreur ?${grand(montre.join(', '))}`, choix: montre.map(String), bonne: String(faux) };
    }
    if (type === 'sauts') {
      const pas = choisir(rnd, [2, 5]), k = pas === 2 ? entre(rnd, 3, 10) : entre(rnd, 2, 4);
      return { type, pas, k, id: `sa-${pas}-${k}`, enonce: `La grenouille part de 0 et fait des sauts de ${pas}. Combien de sauts pour arriver à ${grand(`${pas * k} ?`)}`, consigneVoix: `La grenouille part de 0 et fait des sauts de ${pas}. Combien de sauts pour arriver à ${pas * k} ?`, saisie: true, bonne: String(k) };
    }
    // Problèmes : paires (chaussures, yeux) et mains.
    const qui = prenom(rnd);
    const sorte = niveau === 2 ? choisir(rnd, ['chaussures', 'mains', 'chaussettes']) : choisir(rnd, ['chaussures', 'mains']);
    if (sorte === 'chaussures') {
      const k = niveau === 0 ? entre(rnd, 2, 5) : entre(rnd, 4, 10);
      return probleme({ id: `pb-c-${k}`, histoire: `${k} enfants rangent leurs chaussures. Chaque enfant a 2 chaussures.`, question: 'Combien de chaussures y a-t-il ?', calcul: Array(k).fill(2).join(' + '), bonne: String(2 * k), cherche: `les chaussures de ${k} enfants, 2 par enfant.`, etapes: [`Je compte par 2, une fois par enfant : ${Array.from({ length: k }, (_, i) => 2 * (i + 1)).join(', ')}.`], phrase: `Il y a ${2 * k} chaussures.`, k });
    }
    if (sorte === 'mains') {
      const k = entre(rnd, 2, 4);
      return probleme({ id: `pb-m-${k}`, histoire: `Au tableau, la maitresse a dessiné ${k} mains, tous les doigts ouverts.`, question: 'Combien de doigts sont levés ?', calcul: Array(k).fill(5).join(' + '), bonne: String(5 * k), cherche: `les doigts de ${k} mains, 5 par main.`, etapes: [`Je compte par 5 : ${Array.from({ length: k }, (_, i) => 5 * (i + 1)).join(', ')}.`], phrase: `${5 * k} doigts sont levés.`, k, implicites: [5] });
    }
    const k = entre(rnd, 3, 10);
    return probleme({ id: `pb-ch-${k}`, histoire: `${qui} range ${2 * k} chaussettes par paires.`, question: 'Combien de paires fait-on ?', calcul: `${2 * k} : 2`, bonne: String(k), cherche: `combien de fois 2 chaussettes dans ${2 * k}.`, etapes: [`Je compte par 2 jusqu'à ${2 * k} : ${Array.from({ length: k }, (_, i) => 2 * (i + 1)).join(', ')}.`, `J'ai dit ${k} nombres : ${k} paires.`], phrase: `On fait ${k} paires.`, k, implicites: [2] });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'suite') return `<p>De ${q.pas} en ${q.pas}${q.desc ? ', à reculons' : ''} : ${q.v.join(', ')}. Le nombre caché est <b>${q.bonne}</b>.</p>${dessin(bande(Math.min(...q.v), Math.max(...q.v), { marque: q.v, sauts: q.v.slice(1).map((x, i) => [q.v[i], x].sort((a, b) => a - b)) }))}`;
  if (q.type === 'paires') return `<p>Je compte les paires par 2 : ${Array.from({ length: q.k }, (_, i) => 2 * (i + 1)).join(', ')}. Il y en a <b>${2 * q.k}</b>.</p>`;
  if (q.type === 'mains') return `<p>Chaque main a 5 doigts. Je compte par 5 : ${Array.from({ length: q.k }, (_, i) => 5 * (i + 1)).join(', ')}. Il y a <b>${5 * q.k}</b> doigts.</p>`;
  if (q.type === 'intrus') return `<p>De ${q.pas} en ${q.pas}, c'est : ${q.v.join(', ')}. Le nombre <b>${q.faux}</b> n'y est pas : il fallait ${q.v[q.k]}.</p>`;
  return `<p>Je compte les sauts de ${q.pas} : ${Array.from({ length: q.k }, (_, i) => q.pas * (i + 1)).join(', ')}. J'ai fait <b>${q.k}</b> sauts.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'suite' ? `${q.v.join(', ')}.` : q.type === 'intrus' ? `${q.faux} n'est pas dans la suite.` : '');
