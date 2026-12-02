// P1 · Nombres et calculs · « Reconnaitre les quantités d'un coup d'œil (paquets de 2, 5, 10) »
// (référentiel FWB, 1re primaire, bloc 3.1, p. 31 : reconnaitre les nombres de 1 à 20 grâce à des schèmes
// structurés (repères 2, 5, 10), à des collections équivalentes, sans compter un par un).
import { entre, choisir, melanger, sansDoublon } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { cadres, de, mains, objets } from '../../dessins.js';
import { estJuste, propositions, dessin, choixDessin } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Dés, doigts et cadres jusqu\'à 5', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Jusqu\'à 10, en 2 secondes', emoji: '1f680' },
  { nom: 'Défi', detail: 'Jusqu\'à 20, la même quantité', emoji: '1f3c6' },
];

const NOMS = { de: 'le dé', doigts: 'les doigts', cadre: 'le cadre de 10', paires: 'les paires' };
const dessiner = (forme, n) => (forme === 'de' ? de(n) : forme === 'doigts' ? mains(n) : forme === 'paires' ? objets(n, 'etoile', { disposition: 'paires' }) : cadres(n));

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['combien', 'combien', 'combien', 'probleme'], ['combien', 'combien', 'combien', 'probleme'], ['cadres20', 'meme', 'paires', 'combien', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisir(rnd, types);
    if (type === 'combien') {
      const forme = choisir(rnd, ['de', 'doigts', 'cadre']);
      const n = forme === 'de' ? entre(rnd, niveau === 0 ? 1 : 3, 6) : niveau === 0 ? entre(rnd, 1, 5) : entre(rnd, 6, 10);
      const flash = niveau > 0;
      const d = dessiner(forme, n);
      return { type, forme, n, flash, id: `${forme}-${n}-${flash ? 'f' : ''}`, enonce: `${flash ? 'Regarde bien, ça disparait ! ' : ''}Combien ${forme === 'doigts' ? 'de doigts' : 'de points'} ?${dessin(flash ? `<span class="flash">${d}</span>` : d)}`, choix: propositions(rnd, n, [n - 1, n + 1, n - 2, n + 2], { min: 1, max: forme === 'de' ? 6 : 10 }), bonne: String(n) };
    }
    if (type === 'cadres20') {
      const n = entre(rnd, 11, 20);
      return { type, n, id: `c20-${n}`, enonce: `Combien de points ?${dessin(cadres(n, 0, { nb: 2 }))}`, choix: propositions(rnd, n, [n - 1, n + 1, n - 10 > 0 ? n - 10 : n + 2, n + 10 <= 20 ? n + 10 : n - 2], { min: 1 }), bonne: String(n) };
    }
    if (type === 'paires') {
      const n = 2 * entre(rnd, 3, 8);
      return { type, n, id: `p-${n}`, enonce: `Combien d'étoiles ? Compte les paires : 2, 4, 6…${dessin(objets(n, 'etoile', { disposition: 'paires' }))}`, consigneVoix: 'Combien d\'étoiles ? Compte les paires : 2, 4, 6.', choix: propositions(rnd, n, [n - 2, n + 2, n - 1, n + 1, n / 2], { min: 1 }), bonne: String(n) };
    }
    if (type === 'meme') {
      // Trouver le dessin qui montre n, parmi 3 dessins de quantités différentes.
      const n = entre(rnd, 4, 10);
      const valeurs = melanger([n, ...melanger([n - 2, n - 1, n + 1, n + 2].filter((x) => x >= 1 && x <= 10), rnd).slice(0, 2)], rnd);
      const formes = (x) => ['doigts', 'cadre', 'paires', ...(x <= 6 ? ['de'] : [])].filter((f) => f !== 'paires' || x % 2 === 0);
      const choix = valeurs.map((x) => { const f = choisir(rnd, formes(x)); return choixDessin(x, dessiner(f, x)); });
      return { type, n, id: `m-${valeurs.join('.')}`, enonce: `Où vois-tu <b>${n}</b> ?`, choix, bonne: String(n), bonneTexte: `le dessin qui montre ${n}` };
    }
    // Problèmes : deux dés (Entrainement, Défi) ; des doigts montrés (Découverte).
    const qui = prenom(rnd);
    if (niveau === 0) {
      const n = entre(rnd, 6, 9);
      return probleme({ id: `pb-m-${n}`, histoire: `${qui} montre ses doigts.${dessin(mains(n))}`, question: `Combien de doigts ${qui} montre-t-${il(qui)} ?`, calcul: `5 + ${n - 5}`, bonne: String(n), choix: propositions(rnd, n, [n - 1, n + 1, n - 5]), cherche: 'le nombre de doigts levés.', etapes: [`Une main entière, c'est 5. Je continue : ${Array.from({ length: n - 5 }, (_, i) => 6 + i).join(', ')}.`], phrase: `${qui} montre ${n} doigts.`, n, implicites: [5, n - 5] });
    }
    const a = entre(rnd, 2, 6), b = entre(rnd, 2, 6);
    return probleme({ id: `pb-d-${a}-${b}`, histoire: `${qui} lance deux dés.${dessin(de(a), de(b))}`, question: 'Combien de points en tout ?', calcul: `${a} + ${b}`, bonne: String(a + b), choix: propositions(rnd, a + b, [a + b - 1, a + b + 1, a + b - 2, a + b + 2], { min: 2 }), cherche: 'tous les points des deux dés.', etapes: [`Je reconnais ${Math.max(a, b)} sans compter, puis je continue : ${Array.from({ length: Math.min(a, b) }, (_, i) => Math.max(a, b) + 1 + i).join(', ')}.`, `${Math.max(a, b)} + ${Math.min(a, b)} = ${a + b}`], phrase: `Il y a ${a + b} points en tout.`, a, b, implicites: [a, b] });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  const n = q.n;
  if (q.type === 'combien' && q.forme === 'de') return `<p>Sur le dé, je reconnais la face du <b>${n}</b> sans compter.</p>${dessin(de(n))}`;
  if (q.type === 'combien' && q.forme === 'doigts') return n > 5 ? `<p>Une main entière, c'est 5. Puis ${Array.from({ length: n - 5 }, (_, i) => 6 + i).join(', ')} : il y a <b>${n}</b> doigts.</p>${dessin(mains(n))}` : `<p>Il y a <b>${n}</b> doigt${n > 1 ? 's' : ''} levé${n > 1 ? 's' : ''}.</p>${dessin(mains(n))}`;
  if (q.type === 'combien' || q.type === 'cadres20') {
    const d = n >= 10 ? `Un cadre plein, c'est 10.${n > 10 ? ` Puis ${n - 10} de plus : ${n}.` : ''}` : n > 5 ? `Une rangée pleine, c'est 5. Puis ${n - 5} de plus : ${n}.` : `Je vois ${n} point${n > 1 ? 's' : ''}.`;
    return `<p>${d} Il y a <b>${n}</b> points.</p>${dessin(cadres(n, 0, { nb: n > 10 ? 2 : 1 }))}`;
  }
  if (q.type === 'paires') return `<p>Je compte les paires par 2 : ${Array.from({ length: n / 2 }, (_, i) => 2 * (i + 1)).join(', ')}. Il y a <b>${n}</b> étoiles.</p>`;
  return `<p>Le bon dessin montre <b>${n}</b>.</p>${dessin(...q.choix.filter((c) => c.v === String(n)).map((c) => c.html))}`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'meme' ? `Ce dessin montre bien ${q.n}.` : `Il y en a ${q.n}.`);

// Fiche papier : pas de dessin qui disparait.
export const texte = (q) => q.enonce.replace('Regarde bien, ça disparait ! ', '').replace('<span class="flash">', '<span>');
