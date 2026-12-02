// P4 · Grandeurs et mesures · « Les mesures et les décimaux (20 cl = 0,2 l) »
// (référentiel FWB, 4e primaire, bloc 2.2, p. 69 : relier une grandeur de la vie courante à une écriture décimale,
// ex. berlingot de 20 cl = 0,2 l ; décimaux jusqu'au millième grâce aux grandeurs).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { UNITES, nombreEn, mesure, egalEn, complexe } from './grandeurs.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: '1 m 35 cm = 1,35 m', emoji: '1f331' },
  { nom: 'Entrainement', detail: '0,2 l = 20 cl, 2,5 kg = 2 500 g', emoji: '1f680' },
  { nom: 'Défi', detail: 'Ranger, le 0 qui manque, étiquettes', emoji: '1f3c6' },
];

// [grande unité, petite unité] et l'écart (en puissances de 10).
const PAIRES = [['m', 'cm'], ['m', 'mm'], ['km', 'm'], ['l', 'cl'], ['l', 'ml'], ['kg', 'g']];
const E = (u) => Object.values(UNITES).find((g) => u in g)[u];
const tirer = (rnd, G, p, zero = false) => {
  const d = E(G) - E(p), ent = entre(rnd, 0, 9);
  let dec = entre(rnd, 1, 10 ** d - 1);
  if (zero) dec = entre(rnd, 1, 9) * (d === 3 ? choisir(rnd, [1, 10]) : 1); // 1,05 m ; 2,005 kg ; 1,050 km
  if (!zero && d >= 2 && dec % 10 === 0 && rnd() < 0.5) return null;
  return (ent * 10 ** d + dec) * 10 ** E(p);
};

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['versdec', 'versdec', 'versdec', 'probleme'], ['decvers', 'versdec', 'decvers', 'probleme'], ['zero', 'ranger', 'decvers', 'etiquette', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const [G, p] = choisir(rnd, niveau === 0 ? PAIRES.slice(0, 3) : PAIRES);
    if (type === 'versdec' || type === 'zero') {
      const v = tirer(rnd, G, p, type === 'zero');
      if (!v || v < 10 ** E(G)) return null;
      return { type, v, G, p, id: `${type}-${v}-${G}`, enonce: `Écris en ${G}, avec une virgule :${grand(`${complexe(v, G, p)} = … ${G}`)}`, saisie: true, bonne: nombreEn(v, G) };
    }
    if (type === 'decvers') {
      const v = tirer(rnd, G, p);
      if (!v) return null;
      return { type, v, G, p, id: `dv-${v}-${G}`, enonce: `Convertis :${grand(`${mesure(v, G)} = … ${p}`)}`, saisie: true, bonne: nombreEn(v, p) };
    }
    if (type === 'ranger') {
      // Au moins deux mesures avec la même partie entière (3,5 m et 3,45 m) : il faut vraiment lire la virgule.
      const d = E(G) - E(p), ent = entre(rnd, 1, 8), ents = [ent, ent, rnd() < 0.5 ? ent : ent + 1];
      const vs = new Set(); for (let e = 0; e < 50 && vs.size < 3; e++) vs.add((ents[vs.size] * 10 ** d + entre(rnd, 1, 10 ** d - 1)) * 10 ** E(p));
      if (vs.size < 3) return null;
      const t = [...vs], ecr = t.map((v, i) => (i === 0 ? mesure(v, G) : i === 1 ? mesure(v, p) : (E(G) - E(p) >= 2 ? complexe(v, G, p) : mesure(v, G))));
      const ordre = [0, 1, 2].sort((a, b) => t[a] - t[b]).map((i) => ecr[i]).join(' &lt; ');
      const autres = new Set(); while (autres.size < 2) { const m = melanger([0, 1, 2], rnd).map((i) => ecr[i]).join(' &lt; '); if (m !== ordre) autres.add(m); }
      return { type, t, G, p, id: `r-${t.join('.')}`, enonce: 'Quel rangement est juste, du plus petit au plus grand ?', choix: melanger([ordre, ...autres], rnd).map((x) => x.replace(/&lt;/g, '<')), bonne: ordre.replace(/&lt;/g, '<') };
    }
    if (type === 'etiquette') {
      const [objet, v, u1, u2] = choisir(rnd, [['un berlingot de jus', 200, 'cl', 'l'], ['une bouteille d\'eau', 1500, 'ml', 'l'], ['une canette', 330, 'ml', 'l'], ['un paquet de farine', 500000, 'g', 'kg'], ['un sac de pommes de terre', 2500000, 'g', 'kg'], ['un pot de yaourt', 125000, 'g', 'kg']]);
      return { type, v, G: u2, p: u1, id: `e-${objet}`, enonce: `Sur l'étiquette d'<b>${objet.replace(/^une? /, '')}</b>, on lit ${mesure(v, u1)}. Écris-le en ${u2} :${grand(`${mesure(v, u1)} = … ${u2}`)}`.replace("d'<b>", objet.startsWith('une ') ? "d'une <b>" : objet.startsWith('un ') ? "d'un <b>" : "de <b>"), saisie: true, bonne: nombreEn(v, u2), sorte: 'etiquette' };
    }
    // Problème : additionner deux mesures écrites différemment.
    const qui = prenom(rnd), a = entre(rnd, 13, 16) * 10 + choisir(rnd, [0, 5]), b = entre(rnd, 1, 4) * 10;
    return probleme({ id: `pb-${a}-${b}`, histoire: `${qui} mesure ${nombreEn(a * 10, 'm')} m. Son petit frère mesure ${b} cm de moins.`, question: 'Combien mesure son petit frère, en centimètres ?', calcul: `${a} − ${b}`, bonne: String(a - b), cherche: `la taille du petit frère : ${nombreEn(a * 10, 'm')} m − ${b} cm.`, etapes: [`${nombreEn(a * 10, 'm')} m = ${a} cm`, `${a} − ${b} = ${a - b}`], phrase: `Son petit frère mesure ${a - b} cm, soit ${nombreEn((a - b) * 10, 'm')} m.`, implicites: [a], G: 'cm' });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'probleme') return egalEn(r, Number(q.bonne) * 10, 'cm');
  return egalEn(r, q.v, q.type === 'decvers' ? q.p : q.G);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'ranger') return `<p>Je mets tout dans la même unité (${q.p}) : ${q.t.map((v) => mesure(v, q.p)).join(' ; ')}. Rangement : <b>${q.bonne.replace(/</g, '&lt;')}</b>.</p>`;
  const d = E(q.G) - E(q.p), n = 10 ** d, ent = Math.floor(q.v / 10 ** E(q.G)), reste = (q.v % 10 ** E(q.G)) / 10 ** E(q.p);
  const ecrit = `${ent},${String(reste).padStart(d, '0')}`;
  return `<p>1 ${q.G} = ${n === 1000 ? '1 000' : n} ${q.p} : il faut <b>${d} chiffres</b> après la virgule pour écrire les ${q.p}.</p><p>${ent ? `${ent} ${q.G} et ${reste} ${q.p}` : `${reste} ${q.p}`} → ${ecrit} ${q.G}${ecrit.endsWith('0') ? ` = ${mesure(q.v, q.G)}` : ''}. Donc <b>${mesure(q.v, q.G)} = ${mesure(q.v, q.p)}</b>.${String(reste).length < d ? ' Le 0 garde la place d\'un rang vide.' : ''}</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.choix ? '' : `${mesure(q.v, q.G)} = ${mesure(q.v, q.p)}.`);
