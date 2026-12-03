// P2 · Nombres et calculs · « Les nombres jusqu'à 100 : lire, dire, écrire »
// (référentiel FWB, 2e primaire, bloc 3.1, p. 43-44 : quantité, position, numéro ; associer le nom d'un nombre
// jusqu'à 100 à son écriture chiffrée ; dire, lire, écrire les nombres jusqu'à 100). Nombres dits à la belge.
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { barres, pictogramme } from '../../dessins.js';
import { estJuste, propositions, dessin, situation, nom } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Jusqu\'à 69 : écrire, lire, compter les cubes', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Jusqu\'à 100, dictée', emoji: '1f680' },
  { nom: 'Défi', detail: 'Septante, quatre-vingts, nonante ; quantité ou numéro ?', emoji: '1f3c6' },
];
const tirer = (rnd, niveau) => (niveau === 0 ? entre(rnd, 20, 69) : niveau === 1 ? entre(rnd, 20, 100) : choisir(rnd, [entre(rnd, 70, 99), entre(rnd, 70, 99), entre(rnd, 21, 100)]));
// Leurres de lecture : chiffres inversés, une dizaine de plus ou de moins, « soixante-dix » à la française écarté.
const voisins = (n) => [Number(`${n % 10}${Math.floor(n / 10)}`), n + 10, n - 10, n + 1, n - 1, n % 10 === 0 ? n + 1 : n - (n % 10)];
const ROLES = [
  ['Il y a 24 élèves dans la classe.', '24', 'une quantité', 'Le 24 dit combien il y a d\'élèves : c\'est une quantité.'],
  ['Le bus 71 s\'arrête devant l\'école.', '71', 'un numéro', 'Le bus 71 ne transporte pas 71 personnes : 71 est son numéro, son nom.'],
  ['Lucas est arrivé 3e à la course.', '3', 'une position', 'Le 3 dit la place de Lucas dans la course : c\'est une position.'],
  ['Emma habite au numéro 58 de la rue.', '58', 'un numéro', 'Le 58 sert à trouver la maison : c\'est un numéro.'],
  ['J\'ai lu 45 pages de mon livre.', '45', 'une quantité', 'Le 45 dit combien de pages j\'ai lues : c\'est une quantité.'],
  ['Le chien de Hugo est le 2e de la file.', '2', 'une position', 'Le 2 dit la place du chien dans la file : c\'est une position.'],
  ['Mon maillot de foot porte le 10.', '10', 'un numéro', 'Le 10 du maillot sert à reconnaitre le joueur : c\'est un numéro.'],
  ['Dans la boite, il y a 36 crayons.', '36', 'une quantité', 'Le 36 dit combien il y a de crayons : c\'est une quantité.'],
  ['Juliette est la 1re de la file pour le toboggan.', '1', 'une position', 'Le 1 dit la place de Juliette : elle est la première. C\'est une position.'],
  ['Pour appeler les pompiers, on fait le 112.', '112', 'un numéro', 'On ne compte rien avec 112 : c\'est un numéro de téléphone.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['ecrire', 'lire', 'barres', 'probleme'], ['dictee', 'ecrire', 'lire', 'barres', 'probleme'], ['dictee', 'lire', 'ecrire', 'role', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), n = tirer(rnd, niveau), d = Math.floor(n / 10), u = n % 10;
    if (type === 'dictee') return { type, n, id: `d-${n}`, ecoute: nom(n), consigneVoix: 'Écoute le nombre et écris-le en chiffres.', enonce: `<span class="avec-voix">Écoute le nombre et écris-le en chiffres.${dessin(pictogramme('1f442'))}</span><span class="sans-voix">Écris ce nombre en chiffres :${grand(`« ${nom(n)} »`)}</span>`, saisie: true, bonne: String(n) };
    if (type === 'ecrire') return { type, n, id: `e-${n}`, enonce: `Écris en chiffres :${grand(`« ${nom(n)} »`)}`, saisie: true, bonne: String(n) };
    if (type === 'lire') {
      const choix = propositions(rnd, n, voisins(n), { min: 1 }).map((x) => nom(Number(x)));
      return { type, n, id: `l-${n}`, enonce: `Comment se dit ce nombre ?${grand(String(n))}`, consigneVoix: `Comment se dit ce nombre ? ${[...String(n)].join(' ')}`, choix, bonne: nom(n) };
    }
    if (type === 'barres') { if (n === 100 || d > 9) return null; return { type, n, id: `b-${n}`, enonce: `Combien de cubes ? (Une barre vaut 10.)${dessin(barres(d, u))}`, saisie: true, bonne: String(n) }; }
    if (type === 'role') { const [phrase, x, bonne, pourquoi] = choisir(rnd, ROLES); return situation({ id: `r-${phrase}`, histoire: phrase, question: `Ici, le nombre ${x} est…`, choix: ['une quantité', 'une position', 'un numéro'], bonne, pourquoi }); }
    // Problèmes : des dizaines d'objets rangés par 10.
    const qui = prenom(rnd), sorte = choisir(rnd, ['billes', 'timbres', 'euros']);
    if (!u || d < 2 || d > 9) return null;
    if (sorte === 'billes') return probleme({ id: `pb-b-${n}`, histoire: `${qui} range ses billes dans des sachets de 10. ${il(qui) === 'elle' ? 'Elle' : 'Il'} remplit ${d} sachets et il reste ${u} bille${u > 1 ? 's' : ''}.`, question: `Combien de billes ${qui} a-t-${il(qui)} ?`, calcul: `${d} × 10 + ${u}`, implicites: [10], bonne: String(n), cherche: 'le nombre de billes en tout.', etapes: [`${d} sachets de 10, c'est ${d} dizaines : ${d * 10}.`, `${d * 10} + ${u} = ${n}`], phrase: `${qui} a ${n} billes.`, n });
    if (sorte === 'timbres') return probleme({ id: `pb-t-${n}`, histoire: `Dans l'album de ${qui}, chaque page contient 10 timbres. Il y a ${d} pages pleines et ${u} timbre${u > 1 ? 's' : ''} sur la page suivante.`, question: 'Combien de timbres y a-t-il dans l\'album ?', calcul: `${d} × 10 + ${u}`, implicites: [10], bonne: String(n), cherche: 'le nombre de timbres.', etapes: [`${d} pages de 10 : ${d} dizaines, c'est ${d * 10}.`, `${d * 10} + ${u} = ${n}`], phrase: `Il y a ${n} timbres dans l'album.`, n });
    return probleme({ id: `pb-e-${n}`, histoire: `${qui} a ${d} billets de 10 € et ${u} pièce${u > 1 ? 's' : ''} de 1 €.`, question: `Combien d'euros ${qui} a-t-${il(qui)} ?`, calcul: `${d} × 10 + ${u}`, implicites: [10, 1], bonne: String(n), cherche: `l'argent de ${qui}.`, etapes: [`${d} billets de 10 € : ${d * 10} €.`, `${d * 10} + ${u} = ${n}`], phrase: `${qui} a ${n} €.`, n });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const n = q.n, d = Math.floor(n / 10), u = n % 10;
  const decoupe = n === 100 ? 'cent : 10 dizaines' : `${d} dizaines${u ? ` et ${u} unité${u > 1 ? 's' : ''}` : ''}`;
  return `<p>« ${nom(n)} » : ${decoupe}. On écrit <b>${n}</b>${q.type === 'lire' ? ` et on dit <b>${nom(n)}</b>` : ''}. ${n >= 70 && n < 100 ? 'En Belgique : septante (70), quatre-vingts (80), nonante (90).' : ''}</p>${n < 100 ? dessin(barres(d, u)) : ''}`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : `${q.n} : ${nom(q.n)}.`);
export const texte = (q) => (q.type === 'dictee' ? `Écris en chiffres : <b>${q.ecoute}</b>` : q.enonce);
