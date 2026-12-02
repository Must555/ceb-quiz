// P1 · Nombres et calculs · « Ranger et placer sur la bande numérique ; avant, après, entre »
// (référentiel FWB, 1re primaire, bloc 3.1, p. 31-32 : ordonner, ranger du plus petit au plus grand (ou l'inverse),
// placer un nombre sur une bande numérique, encadrement, approximation ; avant, après, entre, juste avant, juste après).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, deuxPrenoms, il, probleme, explicationProbleme } from '../../contextes.js';
import { bande } from '../../dessins.js';
import { estJuste, dessin } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'La bande de 0 à 10', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Jusqu\'à 20, ranger 3 nombres', emoji: '1f680' },
  { nom: 'Défi', detail: 'Ranger 4 nombres, plus près de 10 ou de 20', emoji: '1f3c6' },
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['cache', 'voisin', 'voisin', 'probleme'], ['cache', 'voisin', 'ranger', 'probleme'], ['ranger', 'placer', 'proche', 'voisin', 'probleme']][niveau];
  const max = niveau === 0 ? 10 : 20;
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'cache') {
      const de = niveau === 0 ? 0 : entre(rnd, 0, 12), a = niveau === 0 ? 10 : de + 8;
      const n = entre(rnd, de + 1, a - 1);
      return { type, n, de, a, id: `c-${de}-${n}`, enonce: `Quel nombre se cache sous le « ? » ?${dessin(bande(de, a, { cache: [n] }))}`, consigneVoix: 'Quel nombre se cache sous le point d\'interrogation ?', saisie: true, bonne: String(n) };
    }
    if (type === 'voisin') {
      const sorte = choisir(rnd, ['avant', 'apres', 'entre']);
      const n = entre(rnd, 1, max - 1);
      const txt = sorte === 'avant' ? `Quel nombre est juste avant ${grand(`${n + 1} ?`)}` : sorte === 'apres' ? `Quel nombre est juste après ${grand(`${n - 1} ?`)}` : `Quel nombre est entre ${grand(`${n - 1} et ${n + 1} ?`)}`;
      return { type, sorte, n, id: `v-${sorte}-${n}`, enonce: txt, saisie: true, bonne: String(n) };
    }
    if (type === 'ranger') {
      const k = niveau === 1 ? 3 : 4, desc = niveau === 2 && rnd() < 0.5;
      const v = new Set();
      while (v.size < k) v.add(entre(rnd, 0, 20));
      const bon = [...v].sort((x, y) => (desc ? y - x : x - y));
      const autres = new Set();
      for (let e = 0; e < 40 && autres.size < 2; e++) { const m = melanger([...bon], rnd); if (m.join() !== bon.join()) autres.add(m.join(', ')); }
      // Erreur fréquente : ranger d'après le chiffre des unités (9 avant 12, 3 après 12).
      const unites = [...bon].sort((x, y) => (desc ? (y % 10) - (x % 10) || y - x : (x % 10) - (y % 10) || x - y)).join(', ');
      if (unites !== bon.join(', ')) autres.add(unites);
      const choix = melanger([bon.join(', '), ...[...autres].filter((x) => x !== bon.join(', ')).slice(-2)], rnd);
      if (choix.length < 3) return null;
      return { type, v: [...v], desc, id: `r-${bon.join('.')}-${desc ? 'd' : 'c'}`, enonce: `Range du plus ${desc ? 'grand au plus petit' : 'petit au plus grand'} :${grand([...v].join(' ; '))}`, choix, bonne: bon.join(', ') };
    }
    if (type === 'placer') {
      const n = entre(rnd, 11, 19);
      if (n === 15) return null;
      const vides = Array.from({ length: 11 }, (_, i) => 10 + i).filter((x) => ![10, 15, 20].includes(x));
      return { type, n, id: `p-${n}`, enonce: `Quel nombre va sur la case jaune ?${dessin(bande(10, 20, { vides, marque: [n] }))}`, saisie: true, bonne: String(n) };
    }
    if (type === 'proche') {
      const n = entre(rnd, 11, 19);
      if (n === 15) return null;
      return { type, n, id: `pr-${n}`, enonce: `${grand(String(n))}est-il plus près de 10 ou de 20 ?`, consigneVoix: `${n} est-il plus près de 10 ou de 20 ?`, choix: ['10', '20'], bonne: n < 15 ? '10' : '20' };
    }
    // Problèmes : la file (juste derrière), les dossards (entre).
    if (rnd() < 0.5) {
      const [x, y] = deuxPrenoms(rnd), n = entre(rnd, 2, max - 1), derriere = rnd() < 0.5;
      return probleme({ id: `pb-f-${n}-${derriere}`, histoire: `Dans la file, les enfants ont des numéros qui se suivent : le numéro 1 est le premier de la file. ${x} a le numéro ${n}. ${y} est juste ${derriere ? 'derrière' : 'devant'} ${il(x) === 'elle' ? 'elle' : 'lui'}.`, question: `Quel numéro a ${y} ?`, calcul: `${n} ${derriere ? '+' : '−'} 1`, bonne: String(derriere ? n + 1 : n - 1), cherche: `le nombre juste ${derriere ? 'après' : 'avant'} ${n}.`, etapes: [`Juste ${derriere ? 'après' : 'avant'} ${n}, c'est ${derriere ? n + 1 : n - 1}.`], phrase: `${y} a le numéro ${derriere ? n + 1 : n - 1}.`, n, implicites: [1] });
    }
    const qui = prenom(rnd), n = entre(rnd, 2, max - 1);
    return probleme({ id: `pb-d-${n}`, histoire: `Au cross de l'école, les dossards se suivent. Le dossard de ${qui} est entre ${n - 1} et ${n + 1}.`, question: `Quel est le numéro du dossard de ${qui} ?`, calcul: `${n - 1} + 1`, bonne: String(n), cherche: `le nombre entre ${n - 1} et ${n + 1}.`, etapes: [`Je dis la comptine : ${n - 1}, ${n}, ${n + 1}.`], phrase: `Le dossard de ${qui} porte le numéro ${n}.`, n, implicites: [1] });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'cache') return `<p>Sur la bande, les nombres se suivent : ${q.n - 1}, <b>${q.n}</b>, ${q.n + 1}.</p>${dessin(bande(q.de, q.a, { marque: [q.n] }))}`;
  if (q.type === 'voisin') {
    const n = q.n;
    return `<p>Je dis la comptine : ${n - 1}, <b>${n}</b>, ${n + 1}.</p>${dessin(bande(Math.max(0, n - 2), Math.min(20, n + 2), { marque: [n] }))}`;
  }
  if (q.type === 'ranger') return `<p>Je cherche d'abord le plus ${q.desc ? 'grand' : 'petit'}, puis le suivant…${q.v.some((x) => x >= 10) && q.v.some((x) => x < 10) ? ' Un nombre avec des dizaines est plus grand qu\'un nombre sans dizaine.' : ''} Bon ordre : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'placer') return `<p>Je compte les cases à partir de ${q.n < 15 ? 10 : 15} : ${Array.from({ length: q.n - (q.n < 15 ? 10 : 15) + 1 }, (_, i) => (q.n < 15 ? 10 : 15) + i).join(', ')}. La case jaune est <b>${q.n}</b>.</p>${dessin(bande(10, 20, { marque: [q.n] }))}`;
  return `<p>De 10 à ${q.n}, il y a ${q.n - 10} pas ; de ${q.n} à 20, il y a ${20 - q.n} pas. ${q.n} est plus près de <b>${q.bonne}</b>.</p>${dessin(bande(10, 20, { marque: [q.n, Number(q.bonne)] }))}`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'ranger' ? q.bonne : '');
