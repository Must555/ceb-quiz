// P1 · Géométrie · « Se situer : sur, sous, dans, entre, premier, dernier… »
// (référentiel FWB, 1re primaire, bloc 1.1, p. 26 : vocabulaire des positions (à côté de, contre, entre, hors de,
// autour de…) et des rangs (premier… dernier, au début, à la fin, avant, après) ; situer ou placer selon une consigne).
import { choisir, melanger, sansDoublon, entre, choisirType } from '../../outils.js';
import { scene, GROUPES, autour, file, ANIMAUX } from '../../dessins-geo.js';
import { estJuste, dessin, choixDessin } from './commun.js';

export { estJuste };
// Notion sans problème « de calcul » : les questions elles-mêmes sont des situations à résoudre.
export const SANS_PROBLEME = true;

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Sur, sous, dans, hors de, à côté de, contre', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Entre, contre, hors de ; le premier, le dernier', emoji: '1f680' },
  { nom: 'Défi', detail: 'Autour de ; juste avant, juste après', emoji: '1f3c6' },
];

const maj = (s) => s[0].toUpperCase() + s.slice(1);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['ou', 'ou', 'touche'], ['ou', 'touche', 'rang', 'ou'], ['autour', 'voisin', 'rang', 'ou', 'touche']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const groupes = niveau === 0 ? GROUPES.slice(0, 3) : GROUPES;
    if (type === 'ou') {
      const g = choisir(rnd, groupes), p = choisir(rnd, g);
      return { type, p, id: `o-${p}`, enonce: `Où est le cadeau ?${dessin(scene(p))}`, choix: g.map(maj), bonne: maj(p) };
    }
    if (type === 'touche') {
      const g = choisir(rnd, groupes), p = choisir(rnd, g);
      return { type, p, id: `t-${p}`, enonce: `Touche le dessin où le cadeau est <b>${p}</b>.`, choix: melanger(g.map((x) => choixDessin(x, scene(x))), rnd), bonne: p, bonneTexte: `le dessin où le cadeau est ${p}` };
    }
    if (type === 'autour') {
      return { type, id: 'autour', enonce: 'Touche le dessin où les fleurs sont <b>autour du</b> gâteau.', choix: melanger([choixDessin('oui', autour(true)), choixDessin('non', autour(false))], rnd), bonne: 'oui', bonneTexte: 'le dessin où les fleurs font le tour du gâteau' };
    }
    const liste = melanger(Object.keys(ANIMAUX), rnd).slice(0, niveau === 1 ? 4 : 5);
    if (type === 'rang') {
      const dernier = rnd() < 0.5;
      return { type, liste, dernier, id: `r-${liste.join('.')}-${dernier}`, enonce: `Qui est le ${dernier ? 'dernier' : 'premier'} de la file ?${dessin(file(liste))}`, choix: melanger(liste.map((a) => maj(ANIMAUX[a][1])), rnd), bonne: maj(ANIMAUX[dernier ? liste.at(-1) : liste[0]][1]) };
    }
    // Juste avant / juste après un animal (avant = plus près du drapeau).
    const i = entre(rnd, 1, liste.length - 2), avant = rnd() < 0.5;
    const rep = liste[avant ? i - 1 : i + 1];
    return { type, liste, i, avant, id: `v-${liste.join('.')}-${i}-${avant}`, enonce: `Qui est juste ${avant ? 'avant' : 'après'} ${ANIMAUX[liste[i]][1]} dans la file ?${dessin(file(liste))}`, choix: melanger(liste.filter((a) => a !== liste[i]).map((a) => maj(ANIMAUX[a][1])), rnd), bonne: maj(ANIMAUX[rep][1]) };
  });
}

export function explication(q) {
  if (q.type === 'ou' || q.type === 'touche') return `<p>Le cadeau est <b>${q.p}</b>.</p>${dessin(scene(q.p))}`;
  if (q.type === 'autour') return '<p>« Autour », c\'est tout le tour : il y a des fleurs de tous les côtés du gâteau.</p>';
  if (q.type === 'rang') return `<p>La file avance vers le drapeau. Le premier est le plus près du drapeau : ${ANIMAUX[q.liste[0]][1]}. Le dernier est tout au bout : ${ANIMAUX[q.liste.at(-1)][1]}.</p>`;
  return `<p>La file avance vers le drapeau. Juste ${q.avant ? 'avant' : 'après'} ${ANIMAUX[q.liste[q.i]][1]}, ${q.avant ? 'plus près du drapeau' : 'plus loin du drapeau'}, il y a <b>${q.bonne.toLowerCase()}</b>.</p>`;
}

export const bravo = (q) => (q.type === 'ou' || q.type === 'touche' ? `Le cadeau est ${q.p}.` : '');
