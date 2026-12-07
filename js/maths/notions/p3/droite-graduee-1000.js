// P3 · Nombres et calculs · « La droite graduée jusqu'à 1 000 »
// (référentiel FWB, 3e primaire, bloc 3.1, p. 59 : situer, placer des nombres sur une droite graduée ; ordonner ;
// avant, après, entre, juste avant, juste après).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { droite } from '../../dessins-p3.js';
import { prenom, il } from '../../contextes.js';
import { estJuste, esp, dessin, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // des situations de tous les jours (bornes, thermomètre) à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'De 100 en 100, de 50 en 50', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'De 10 en 10 ; placer un nombre', emoji: '1f680' },
  { nom: 'Défi', detail: 'De 20 en 20, de 25 en 25 : trouver la graduation', emoji: '1f3c6' },
];
// Morceaux de droite : [de, pas, nombre d'intervalles].
function morceau(niveau, rnd) {
  if (niveau === 0) return choisir(rnd, [[0, 100, 10], [0, 50, 10], [500, 50, 10]]);
  if (niveau === 1) { const c = entre(rnd, 0, 9) * 100; return choisir(rnd, [[c, 10, 10], [c, 10, 10], [0, 50, 10], [entre(rnd, 0, 5) * 100, 50, 10]]); }
  const p = choisir(rnd, [20, 25, 25, 20, 10]), de = p === 25 ? entre(rnd, 0, 7) * 100 : entre(rnd, 0, 8) * 100;
  return [de, p, p === 10 ? 10 : 8];
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['lire', 'lire', 'avant', 'proche'], ['lire', 'placer', 'avant', 'proche'], ['lire', 'pas', 'placer', 'avant', 'proche']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'proche') {
      // Une route de 1 000 m avec une borne tous les 100 m : la borne la plus proche (la centaine la plus proche).
      const qui = prenom(rnd), x = entre(rnd, 1, 99) * 10 + (niveau ? entre(rnd, 0, 9) : 0);
      if (x % 100 === 50 || x % 100 === 0 || x > 990) return null;
      const bas = Math.floor(x / 100) * 100, r = x % 100 < 50 ? bas : bas + 100;
      return situation({ id: `pr-${x}`, histoire: `Le long d'un chemin de 1 000 m, il y a une borne tous les 100 m. ${qui} a marché ${esp(x)} m depuis le départ.${dessin(droite(0, 1000, 100, { ecrits: [0, 500, 1000], }))}`, question: `De quelle borne ${qui} est-${il(qui)} le plus près ?`, choix: [bas, bas + 100].map((v) => `la borne ${esp(v)} m`), bonne: `la borne ${esp(r)} m`, pourquoi: `${esp(x)} est entre ${esp(bas)} et ${esp(bas + 100)} : à ${x - bas} m de la borne ${esp(bas)} et à ${bas + 100 - x} m de la borne ${esp(bas + 100)}. La plus proche est la borne ${esp(r)} m.` });
    }
    const [de, p, n] = morceau(niveau, rnd), a = de + p * n;
    if (a > 1000) return null;
    // Nombres écrits : les deux bouts (et le milieu au niveau Découverte).
    const ecrits = niveau === 0 && n === 10 ? [de, de + 5 * p, a] : [de, a];
    if (type === 'lire') {
      const v = de + p * entre(rnd, 1, n - 1);
      if (ecrits.includes(v)) return null;
      return { type, de, p, n, v, ecrits, id: `l-${de}-${p}-${v}`, enonce: `Quel nombre montre la flèche ?${dessin(droite(de, a, p, { ecrits, fleche: v }))}`, saisie: true, bonne: String(v) };
    }
    if (type === 'placer') {
      const vals = melanger(Array.from({ length: n - 1 }, (_, i) => de + p * (i + 1)), rnd).slice(0, 3), v = vals[0];
      const lettres = ['A', 'B', 'C'], tries = [...vals].sort((x, y) => x - y), points = Object.fromEntries(tries.map((x, i) => [lettres[i], x]));
      return { type, de, p, n, v, ecrits, id: `p-${de}-${p}-${tries.join('.')}-${v}`, enonce: `Quelle lettre est sur le nombre ${esp(v)} ?${dessin(droite(de, a, p, { ecrits, points }))}`, choix: lettres, bonne: lettres[tries.indexOf(v)] };
    }
    if (type === 'pas') {
      const vrai = p;
      return { type, de, p, n, ecrits, id: `g-${de}-${p}`, enonce: `De combien en combien cette droite est-elle graduée ?${dessin(droite(de, a, p, { ecrits }))}`, choix: [...new Set([vrai, 10, 20, 25, 50])].sort((x, y) => x - y).map(String), bonne: String(vrai) };
    }
    // avant / après : le nombre juste avant ou juste après sur la droite
    const v = de + p * entre(rnd, 1, n - 1), apres = rnd() < 0.5, r = apres ? v + p : v - p;
    return { type: 'avant', de, p, n, v, apres, ecrits, id: `a-${de}-${p}-${v}-${apres}`, enonce: `Sur cette droite, quel nombre est sur le trait juste ${apres ? 'après' : 'avant'} ${esp(v)} ?${dessin(droite(de, a, p, { ecrits }))}`, saisie: true, bonne: String(r) };
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const regle = `De ${esp(q.de)} à ${esp(q.de + q.p * q.n)}, l'écart est ${esp(q.p * q.n)}, et il y a ${q.n} intervalles pareils. Je cherche combien vaut un intervalle : ${q.n} sauts pareils font ${esp(q.p * q.n)}. ${q.n === 10 || q.p === 10 ? `Avec la table de 10 : ${q.n} × ${q.p} = ${esp(q.p * q.n)}, donc chaque intervalle vaut <b>${q.p}</b>.` : `J'essaie des sauts faciles (10, 20, 25, 50). Avec des sauts de ${q.p}, je compte ${Array.from({ length: q.n }, (_, i) => esp(q.de + q.p * (i + 1))).join(', ')} : j'arrive juste à ${esp(q.de + q.p * q.n)} en ${q.n} sauts. Chaque intervalle vaut <b>${q.p}</b>.`}`;
  if (q.type === 'lire') { const k = (q.v - q.de) / q.p; return `<p>${regle} La flèche est ${k} intervalle${k > 1 ? 's' : ''} après ${esp(q.de)} : ${esp(q.de)} + ${k} × ${q.p} = <b>${esp(q.v)}</b>.</p>`; }
  if (q.type === 'placer') { const k = (q.v - q.de) / q.p; return `<p>${regle} ${esp(q.v)} est ${k} intervalle${k > 1 ? 's' : ''} après ${esp(q.de)} : c'est le point <b>${q.bonne}</b>.</p>`; }
  if (q.type === 'pas') return `<p>${regle}</p>`;
  return `<p>${regle} Juste ${q.apres ? 'après' : 'avant'} ${esp(q.v)}, ${q.apres ? 'j\'ajoute' : 'j\'enlève'} ${q.p} : <b>${esp(Number(q.bonne))}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
