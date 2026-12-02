// P1 · Nombres et calculs · « Lire et écrire les nombres jusqu'à 20 (le zéro de 10 et 20) »
// (référentiel FWB, 1re primaire, bloc 3.1, p. 31-32 : associer le nom d'un nombre jusqu'à 39 à son écriture
// chiffrée ; dire, lire, écrire en chiffres les nombres jusqu'à 20 ; la présence du zéro dans 10 et 20).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { enLettres } from '../../lettres.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { pictogramme } from '../../dessins.js';
import { estJuste, propositions, dessin } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'De 0 à 10', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'De 11 à 20', emoji: '1f680' },
  { nom: 'Défi', detail: 'Jusqu\'à 20 en chiffres, jusqu\'à 39 en mots', emoji: '1f3c6' },
];

// Voisins trompeurs d'un nombre : chiffres inversés (12 → 21), un de plus ou de moins, sans la dizaine (16 → 6).
const voisins = (n) => [n + 1, n - 1, n >= 10 && n % 10 ? Number(String(n).split('').reverse().join('')) : n + 10, n >= 10 ? n % 10 || n / 10 : n + 10, n + 10];

const LIEUX = [
  { id: 'bus', histoire: (q, m) => `${q} attend le bus numéro <b>${m}</b>.`, question: 'Quel bus doit-il prendre ?', fille: 'Quel bus doit-elle prendre ?', phrase: (q, n) => `${q} prend le bus ${n}.`, code: '1f686' },
  { id: 'page', histoire: (q, m) => `La maitresse dit : « Ouvrez votre livre à la page <b>${m}</b>. »`, question: 'Quelle page faut-il ouvrir ?', phrase: (q, n) => `Il faut ouvrir le livre à la page ${n}.`, code: '1f4d6' },
  { id: 'maison', histoire: (q, m) => `${q} habite au numéro <b>${m}</b> de la rue. Tu vas jouer chez ${q}.`, question: 'À quel numéro sonnes-tu ?', phrase: (q, n) => `Je sonne au numéro ${n}.`, code: '1f3e0' },
];
const FILLE = /^(Léa|Emma|Chloé|Camille|Manon|Zoé|Juliette|Clara|Alice|Margaux|Lucie)$/;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['dictee', 'dictee', 'mot-nombre', 'probleme'], ['dictee', 'dictee', 'mot-nombre', 'probleme'], ['dictee', 'mot-nombre', 'nombre-mot', 'zero', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const n = [() => entre(rnd, 0, 10), () => entre(rnd, 11, 20), () => (type === 'mot-nombre' ? entre(rnd, 11, 39) : entre(rnd, 10, 20))][niveau]();
    const mot = enLettres(n);
    if (type === 'dictee') {
      return { type, n, id: `d-${n}`, ecoute: mot, consigneVoix: 'Écoute le nombre et écris-le en chiffres.', enonce: `<span class="avec-voix">Écoute le nombre et écris-le en chiffres.${dessin(pictogramme('1f442'))}</span><span class="sans-voix">Écris ce nombre en chiffres :${grand(`« ${mot} »`)}</span>`, saisie: true, bonne: String(n) };
    }
    if (type === 'mot-nombre') {
      return { type, n, id: `mn-${n}`, consigneVoix: 'Quel nombre est écrit en lettres ?', enonce: `Quel nombre est écrit en lettres ?${grand(mot)}`, choix: propositions(rnd, n, voisins(n), { max: 39 }), bonne: String(n) };
    }
    if (type === 'nombre-mot') {
      const autres = voisins(n).filter((x) => x >= 0 && x <= 39 && x !== n);
      const choix = propositions(rnd, n, autres, { max: 39 }).map((x) => enLettres(Number(x)));
      return { type, n, id: `nm-${n}`, consigneVoix: 'Quel mot va avec ce nombre ?', enonce: `Comment s'écrit ce nombre en lettres ?${grand(String(n))}`, choix, bonne: mot };
    }
    if (type === 'zero') {
      const sorte = choisir(rnd, ['unites', 'ecrire', 'dizaines']);
      const d = choisir(rnd, [1, 2]);
      if (sorte === 'unites') return { type, sorte, n: 10 * d, id: `z-u-${d}`, enonce: `Quel est le chiffre des unités dans ${grand(`${10 * d} ?`)}`, consigneVoix: `Quel est le chiffre des unités dans ${10 * d} ?`, choix: ['0', '1', '2', '10'], bonne: '0' };
      if (sorte === 'dizaines') return { type, sorte, n: 10 * d, id: `z-d-${d}`, enonce: `Combien de dizaines dans ${grand(`${10 * d} ?`)}`, consigneVoix: `Combien de dizaines dans ${10 * d} ?`, choix: ['0', '1', '2', '10'], bonne: String(d) };
      return { type, sorte, n: 10 * d, id: `z-e-${d}`, enonce: `Écris en chiffres le nombre qui a <b>${d} dizaine${d > 1 ? 's' : ''} et 0 unité</b>.`, saisie: true, bonne: String(10 * d) };
    }
    // Problème : un numéro dit en mots (bus, page, maison) à retrouver en chiffres.
    const qui = prenom(rnd), lieu = choisir(rnd, LIEUX);
    const m = niveau === 0 ? entre(rnd, 2, 10) : entre(rnd, 11, 20);
    return probleme({ id: `pb-${lieu.id}-${m}`, histoire: `${lieu.histoire(qui, enLettres(m))}${dessin(pictogramme(lieu.code))}`, question: lieu.fille && FILLE.test(qui) ? lieu.fille : lieu.question, calcul: String(m), bonne: String(m), choix: propositions(rnd, m, voisins(m), { max: 39 }), cherche: `le nombre « ${enLettres(m)} » écrit en chiffres.`, etapes: [`« ${enLettres(m)} » s'écrit ${m}.`], phrase: lieu.phrase(qui, m), m, implicites: [m] });
  });
}

const dU = (n) => (n >= 10 ? ` : ${Math.floor(n / 10)} dizaine${n >= 20 ? 's' : ''} et ${n % 10} unité${n % 10 > 1 ? 's' : ''}` : '');

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'dictee') return `<p>« ${q.ecoute} » s'écrit <b>${q.n}</b>${dU(q.n)}.</p>`;
  if (q.type === 'mot-nombre' || q.type === 'nombre-mot') return `<p>« ${enLettres(q.n)} » s'écrit <b>${q.n}</b>${dU(q.n)}.${q.n >= 10 ? ' J\'écris d\'abord les dizaines, à gauche.' : ''}</p>`;
  if (q.sorte === 'ecrire') return `<p>${q.n / 10} dizaine${q.n > 10 ? 's' : ''} et 0 unité, c'est <b>${q.n}</b>. Le 0 dit qu'il n'y a pas d'unité en plus.</p>`;
  return `<p>${q.n}, c'est ${q.n / 10} dizaine${q.n > 10 ? 's' : ''} et 0 unité : le <b>0</b> dit qu'il n'y a rien en plus des dizaines.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'zero' ? `${q.n}, c'est ${q.n / 10} dizaine${q.n > 10 ? 's' : ''} et 0 unité.` : `${q.n} se dit « ${enLettres(q.n)} ».`);

// Fiche papier : la dictée devient « écris en chiffres » avec le mot.
export const texte = (q) => (q.type === 'dictee' ? `Écris en chiffres : <b>${q.ecoute}</b>` : q.enonce);
