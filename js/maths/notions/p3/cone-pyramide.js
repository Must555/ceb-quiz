// P3 · Géométrie · « Cône et pyramide ; développement du cube »
// (référentiel FWB, 3e primaire, bloc 1.2, p. 49-51 : identifier cube, parallélépipède rectangle, cylindre, sphère, cône,
// pyramide ; faces, arêtes, sommets ; nombre et forme des faces ; reconnaitre les figures des faces d'un solide ;
// représenter le développement d'un cube et associer un développement correct à un cube).
import { choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { solide } from '../../dessins-geo.js';
import { solide5 } from '../../dessins-p5.js';
import { patron, plier, HEXAMINOS } from '../../dessins-geo4.js';
import { cone } from '../../dessins-p3.js';
import { de } from './commun.js';
import { dessin, situation, estJuste } from '../p4/geo.js';

export { estJuste };
export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Reconnaitre les solides', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Faces, arêtes, sommets', emoji: '1f680' },
  { nom: 'Défi', detail: 'Développements du cube', emoji: '1f3c6' },
];
const SOL = { cone: ['le cône', cone], pyramide: ['la pyramide', () => solide5('pyramide-carree')], cube: ['le cube', () => solide('cube')], pave: ['le pavé', () => solide('pave')], cylindre: ['le cylindre', () => solide('cylindre')], boule: ['la sphère (la boule)', () => solide('boule')] };
const OBJETS = [['un cornet de glace', 'cone'], ['un chapeau de fête pointu', 'cone'], ['le toit pointu d\'une tour de château', 'pyramide'], ['un entonnoir (sans son tube)', 'cone'], ['une tente indienne', 'cone'], ['une bille', 'boule'], ['une brique de lait', 'pave'], ['un rouleau de papier essuie-tout', 'cylindre'], ['un glaçon', 'cube'], ['un dé', 'cube'], ['une boite à chaussures', 'pave'], ['une boite de conserve', 'cylindre'], ['un ballon', 'boule'], ['un cône de chantier', 'cone']];
const COMPTES = [['faces', 'la pyramide à base carrée', 5, '1 carré (la base) et 4 triangles'], ['arêtes', 'la pyramide à base carrée', 8, '4 autour de la base et 4 qui montent au sommet'], ['sommets', 'la pyramide à base carrée', 5, '4 coins de la base et la pointe'], ['faces', 'le cube', 6, 'dessus, dessous, devant, derrière, gauche, droite'], ['arêtes', 'le cube', 12, '4 en haut, 4 en bas, 4 debout'], ['sommets', 'le cube', 8, '4 en haut, 4 en bas']];
const ROULE = [['le cône', 'Oui', 'Sa surface arrondie le fait rouler.'], ['la pyramide', 'Non', 'Toutes ses faces sont plates : elle ne roule pas.'], ['le cylindre', 'Oui', 'Couché, il roule sur sa surface arrondie.'], ['le cube', 'Non', 'Toutes ses faces sont plates.'], ['la sphère', 'Oui', 'Elle roule dans tous les sens.']];
// Développements : 11 bons (le cube se ferme) et des formes de 6 carrés qui ne se ferment pas.
const ok = HEXAMINOS.filter((h) => plier(h)), faux = HEXAMINOS.filter((h) => !plier(h));

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['nom', 'nom', 'objet', 'roule'], ['compter', 'compter', 'nom', 'roule', 'base'], ['patron', 'patron', 'compter', 'base']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'nom') {
      const k = choisir(rnd, niveau ? ['cone', 'pyramide', 'cylindre', 'pave'] : ['cone', 'pyramide', 'cube', 'cylindre', 'boule']), autres = melanger(Object.keys(SOL).filter((x) => x !== k), rnd).slice(0, 2);
      return { type, k, id: `no-${k}`, enonce: `Comment s'appelle ce solide ?${dessin(SOL[k][1]())}`, choix: melanger([k, ...autres], rnd).map((x) => SOL[x][0]), bonne: SOL[k][0] };
    }
    if (type === 'objet') {
      const [o, k] = choisir(rnd, OBJETS), autres = melanger(Object.keys(SOL).filter((x) => x !== k), rnd).slice(0, 2);
      return situation({ id: `ob-${o}`, question: `${o[0].toUpperCase() + o.slice(1)} a la forme de quel solide ?`, choix: melanger([k, ...autres], rnd).map((x) => SOL[x][0]), bonne: SOL[k][0], pourquoi: `${o[0].toUpperCase() + o.slice(1)} : ${SOL[k][0]}.` });
    }
    if (type === 'roule') {
      const [s, r, pq] = choisir(rnd, ROULE);
      return situation({ id: `ro-${s}`, question: `${s[0].toUpperCase() + s.slice(1)} peut-${/^la /.test(s) ? 'elle' : 'il'} rouler ?`, choix: ['Oui', 'Non'], bonne: r, pourquoi: pq });
    }
    if (type === 'compter') {
      const [quoi, s, n, comment] = choisir(rnd, COMPTES);
      return { type, quoi, s, n, comment, id: `cp-${quoi}-${s}`, enonce: `Combien ${de(quoi).replace(/^(d'|de )/, (m) => m)}`.replace(/(d'|de )(.+)$/, '$1<b>$2</b>') + ` a ${s} ?${dessin(s === 'le cube' ? solide5('cube') : solide5('pyramide-carree'))}`, saisie: true, bonne: String(n) };
    }
    if (type === 'base') {
      const [q, r, autres, pq] = choisir(rnd, [['Quelle est la forme de la base du cône ?', 'un disque', ['un carré', 'un triangle'], 'La base du cône est un disque (un rond plein).'], ['Quelle est la forme des faces de côté de la pyramide ?', 'des triangles', ['des carrés', 'des disques'], 'Les faces de côté de la pyramide sont des triangles qui se rejoignent au sommet.'], ['Quelle est la forme de la base de cette pyramide ?', 'un carré', ['un disque', 'un rectangle allongé'], 'Cette pyramide a une base carrée.']]);
      return situation({ id: `ba-${q}`, question: `${q}${dessin(q.includes('cône') ? cone() : solide5('pyramide-carree'))}`, choix: melanger([r, ...autres], rnd), bonne: r, pourquoi: pq });
    }
    const bon = rnd() < 0.5, h = choisir(rnd, bon ? ok : faux);
    return { type, bon, id: `pa-${h.map((p) => p.join('')).join('.')}`, enonce: `Est-ce un développement du cube ? (En pliant, chaque carré doit devenir une face, sans en recouvrir une autre.)${dessin(patron(h))}`, choix: ['Oui', 'Non'], bonne: bon ? 'Oui' : 'Non' };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'nom') return `<p>${{ cone: 'Une base en disque et une pointe : c\'est un <b>cône</b>.', pyramide: 'Une base et des faces en triangles qui se rejoignent au sommet : c\'est une <b>pyramide</b>.', cube: '6 faces carrées pareilles : c\'est un <b>cube</b>.', pave: '6 faces rectangulaires : c\'est un <b>pavé</b>.', cylindre: 'Deux disques et une surface arrondie : c\'est un <b>cylindre</b>.', boule: 'Toute ronde : c\'est une <b>sphère</b> (une boule).' }[q.k]}</p>`;
  if (q.type === 'compter') return `<p>${q.s[0].toUpperCase() + q.s.slice(1)} a <b>${q.n} ${q.quoi}</b> : ${q.comment}.</p>`;
  return q.bon ? '<p><b>Oui</b> : 6 carrés, et en pliant chacun devient une face différente ; le cube se ferme.</p>' : '<p><b>Non</b> : il y a bien 6 carrés, mais en pliant, deux carrés tombent au même endroit : le cube ne se ferme pas.</p>';
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
