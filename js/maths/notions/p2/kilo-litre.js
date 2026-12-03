// P2 · Grandeurs et mesures · « Le kilogramme et le litre »
// (référentiel FWB, 2e primaire, bloc 2.2, p. 40-41 : utiliser et symboliser kg et l ; peser avec une balance à
// plateaux et des kilogrammes étalons ; mesurer une capacité par transvasement d'un litre ; objets de référence).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { balanceKg, bouteilles } from '../../dessins-p2.js';
import { estJuste as estJusteBase, dessin, situation } from './commun.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'kg ou litre ?, la balance droite', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Plus ou moins lourd ?, les bouteilles', emoji: '1f680' },
  { nom: 'Défi', detail: 'Les objets de référence, problèmes', emoji: '1f3c6' },
];
export function estJuste(q, r) {
  if (q.choix || !q.unite) return estJusteBase(q, r);
  const m = String(r ?? '').trim().toLowerCase().match(/^(\d+)\s*(kg|kilos?|l|litres?)$/);
  // « 5 kg » : l'unité doit être la bonne ; sinon (« 5 », « 5 sacs »), la règle commune.
  return m ? Number(m[1]) === Number(q.bonne) && m[2][0] === q.unite[0] : estJusteBase(q, r);
}
const QUOI = [
  ['le lait dans un pot', 'l'], ['des pommes de terre', 'kg'], ['l\'eau d\'un seau', 'l'], ['un sac de farine', 'kg'],
  ['le jus d\'orange d\'une bouteille', 'l'], ['un melon', 'kg'], ['l\'eau d\'un aquarium', 'l'], ['un chat', 'kg'], ['la soupe d\'une casserole', 'l'], ['un cartable', 'kg'],
];
const REF = [
  ['Qu\'est-ce qui pèse environ 1 kg ?', ['un paquet de sucre', 'une plume', 'une voiture'], 'un paquet de sucre', 'Un paquet de sucre pèse à peu près 1 kg.'],
  ['Qu\'est-ce qui contient environ 1 litre ?', ['une grande bouteille d\'eau', 'une cuillère', 'une baignoire'], 'une grande bouteille d\'eau', 'Une grande bouteille d\'eau contient à peu près 1 litre.'],
  ['Un enfant de 7 ans pèse environ…', ['25 kg', '2 kg', '250 kg'], '25 kg', 'Un enfant de 7 ans pèse à peu près 25 kg.'],
  ['Un seau d\'eau contient environ…', ['10 litres', '1 litre', '100 litres'], '10 litres', 'Un seau contient à peu près 10 bouteilles de 1 litre.'],
  ['Un verre contient…', ['moins d\'un litre', 'plus d\'un litre', '10 litres'], 'moins d\'un litre', 'Il faut plusieurs verres pour remplir une bouteille de 1 litre.'],
  ['Une pomme pèse…', ['moins d\'un kilo', 'plus d\'un kilo', '10 kilos'], 'moins d\'un kilo', 'Il faut plusieurs pommes pour faire 1 kg.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['unite', 'peser', 'unite', 'peser', 'probleme'], ['plusmoins', 'litres', 'peser', 'unite', 'probleme'], ['reference', 'plusmoins', 'litres', 'reference', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'unite') { const [o, u] = choisir(rnd, QUOI); return situation({ id: `u-${o}`, question: `Pour mesurer ${o}, j'utilise…`, choix: ['le kilogramme (kg)', 'le litre (l)'], bonne: u === 'kg' ? 'le kilogramme (kg)' : 'le litre (l)', pourquoi: u === 'kg' ? `On pèse ${o} : en kilogrammes.` : `On verse ${o} : en litres.` }); }
    if (type === 'peser') { const n = entre(rnd, 1, niveau ? 8 : 5), e = choisir(rnd, ['sac', 'colis', 'panier']); return { type, n, e, id: `p-${n}-${e}`, enonce: `La balance est droite. Combien pèse le ${e} ? (en kg)${dessin(balanceKg(n, '=', { etiquette: e }))}`, saisie: true, unite: 'kg', bonne: String(n) }; }
    if (type === 'plusmoins') { const n = entre(rnd, 1, 6), p = choisir(rnd, ['g', 'd', '=']), e = choisir(rnd, ['sac', 'colis', 'panier']); return { type, n, p, e, id: `m-${n}-${p}-${e}`, enonce: `Regarde la balance. Le ${e} pèse…${dessin(balanceKg(n, p, { etiquette: e }))}`, choix: [`plus de ${n} kg`, `moins de ${n} kg`, `exactement ${n} kg`], bonne: p === 'g' ? `plus de ${n} kg` : p === 'd' ? `moins de ${n} kg` : `exactement ${n} kg` }; }
    if (type === 'litres') { const n = entre(rnd, 2, 8), r = choisir(rnd, ['le seau', 'l\'arrosoir', 'la casserole', 'la bassine']); return { type, n, r, id: `l-${n}-${r}`, enonce: `Pour remplir ${r}, il faut verser toutes ces bouteilles de 1 litre. Combien de litres contient ${r} ?${dessin(bouteilles(n))}`, saisie: true, unite: 'l', bonne: String(n) }; }
    if (type === 'reference') { const [question, choix, bonne, pourquoi] = choisir(rnd, REF); return situation({ id: `r-${question}`, question, choix: melanger(choix, rnd), bonne, pourquoi }); }
    // Problèmes : courses, eau.
    const qui = prenom(rnd);
    if (rnd() < 0.5) { const a = entre(rnd, 2, 9), b = entre(rnd, 2, 9); return probleme({ id: `pb-k-${a}-${b}`, histoire: `Au marché, ${qui} achète ${a} kg de pommes et ${b} kg de poires.`, question: `Combien de kilos de fruits ${qui} porte-t-${il(qui)} ?`, calcul: `${a} + ${b}`, bonne: String(a + b), unite: 'kg', cherche: 'la masse des fruits ensemble.', etapes: [`${a} + ${b} = ${a + b}`], phrase: `${qui} porte ${a + b} kg de fruits.` }); }
    const a = entre(rnd, 8, 20), b = entre(rnd, 2, a - 3);
    return probleme({ id: `pb-l-${a}-${b}`, histoire: `L'arrosoir du jardin contient ${a} litres d'eau. ${qui} en verse ${b} litres sur les fleurs.`, question: 'Combien de litres d\'eau reste-t-il dans l\'arrosoir ?', calcul: `${a} − ${b}`, bonne: String(a - b), unite: 'l', cherche: 'l\'eau qui reste.', etapes: [`${a} − ${b} = ${a - b}`], phrase: `Il reste ${a - b} litres d'eau.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'peser') return `<p>La balance est droite (en équilibre) : le ${q.e} pèse autant que les poids. ${q.n} poids de 1 kg : <b>${q.n} kg</b>.</p>`;
  if (q.type === 'plusmoins') return `<p>${q.p === 'g' ? `Le plateau du ${q.e} descend : il pèse <b>plus</b> que les ${q.n} kg.` : q.p === 'd' ? `Le plateau du ${q.e} monte : il pèse <b>moins</b> que les ${q.n} kg.` : `La balance est droite : le ${q.e} pèse <b>exactement ${q.n} kg</b>.`}</p>`;
  return `<p>Je compte les bouteilles de 1 litre : ${q.n}. ${q.r[0].toUpperCase() + q.r.slice(1)} contient <b>${q.n} litres</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
