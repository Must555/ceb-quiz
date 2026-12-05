// P5 · Grandeurs et mesures · « L'eau : 1 dm³ = 1 l = 1 kg »
// (référentiel FWB, 5e primaire, bloc 2.2, p. 84 : pour l'eau, associer les unités de volume, de capacité et de masse
// — dm³, litre, kg — à partir de représentations et d'expériences de comparaison).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { fmt } from '../../outils.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Des litres d\'eau en kg', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'cl, ml, dm³ ; vrai ou faux', emoji: '1f680' },
  { nom: 'Défi', detail: 'Bouteilles, aquariums, récipients', emoji: '1f3c6' },
];
const d = (millis) => fmt(millis, 3).replace(/,?0+$/, ''); // millièmes → « 1,5 »
const RECIPIENTS = [['un seau', 5, 12], ['un arrosoir', 4, 10], ['une bassine', 8, 20], ['un aquarium', 20, 80], ['une baignoire', 120, 200], ['une piscine gonflable', 300, 900]];
const VF = [
  ['1 litre d\'eau pèse 1 kg.', 'Vrai', 'Pour l\'eau, 1 l = 1 kg.'],
  ['1 litre d\'huile pèse 1 kg.', 'Faux', 'Le lien 1 l = 1 kg est vrai pour l\'eau ; 1 l d\'huile pèse moins de 1 kg.'],
  ['1 litre de sable pèse 1 kg.', 'Faux', 'Le lien 1 l = 1 kg est vrai pour l\'eau ; 1 l de sable pèse plus de 1 kg.'],
  ['Un cube de 10 cm de côté rempli d\'eau contient 1 litre.', 'Vrai', 'Un cube de 10 cm de côté, c\'est 1 dm³ ; rempli d\'eau, il contient 1 l.'],
  ['Un seau de 5 l plein d\'eau pèse exactement 5 kg.', 'Faux', 'L\'eau pèse 5 kg, mais le seau a aussi une masse : le tout pèse un peu plus.'],
  ['L\'eau d\'une bouteille de 1 l remplie à moitié pèse 500 g.', 'Vrai', '0,5 l d\'eau pèse 0,5 kg, c\'est-à-dire 500 g.'],
  ['1 litre de lait pèse exactement 1 kg.', 'Faux', 'Le lien exact 1 l = 1 kg est vrai pour l\'eau ; le lait pèse un tout petit peu plus.'],
  ['1 dm³ d\'eau, c\'est 1 litre.', 'Vrai', 'Pour l\'eau : 1 dm³ = 1 l = 1 kg.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['masse', 'masse', 'capacite', 'vf', 'probleme'], ['masse', 'petits', 'cube', 'vf', 'probleme'], ['petits', 'capacite', 'cube', 'vf', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'masse' || type === 'capacite') { // litres ↔ kg (eau)
      const [r, a, b] = choisir(rnd, RECIPIENTS), l = entre(rnd, a, b) * 1000 + (niveau === 2 && b <= 20 ? choisir(rnd, [0, 500, 250]) : 0);
      return type === 'masse'
        ? { type, r, l, id: `m-${r}-${l}`, enonce: `${r[0].toUpperCase() + r.slice(1)} contient <b>${d(l)} l</b> d'eau. Combien pèse cette eau (en kg) ?`, saisie: true, bonne: d(l) }
        : { type, r, l, id: `c-${r}-${l}`, enonce: `L'eau d'${r} pèse <b>${d(l)} kg</b>. Combien de litres d'eau contient-${r.startsWith('une') ? 'elle' : 'il'} ?`, saisie: true, bonne: d(l) };
    }
    if (type === 'petits') { // cl, ml → g ; 1,5 l → kg et g
      const sorte = choisir(rnd, ['cl', 'ml', 'l']);
      if (sorte === 'cl') { const c = choisir(rnd, [25, 33, 50, 75, 20]); return { type, sorte, v: c * 10, id: `p-cl-${c}`, enonce: `Une bouteille contient <b>${c} cl</b> d'eau. Combien pèse cette eau (en g) ?`, saisie: true, bonne: String(c * 10) }; }
      if (sorte === 'ml') { const m = choisir(rnd, [200, 250, 330, 500, 750]); return { type, sorte, v: m, id: `p-ml-${m}`, enonce: `Un verre doseur contient <b>${m} ml</b> d'eau. Combien pèse cette eau (en g) ?`, saisie: true, bonne: String(m) }; }
      const l = choisir(rnd, [1500, 500, 2500, 750, 1250]); return { type, sorte, v: l, id: `p-l-${l}`, enonce: `Une bouteille contient <b>${d(l)} l</b> d'eau. Combien pèse cette eau (en g) ?`, saisie: true, bonne: String(l).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') };
    }
    if (type === 'cube') {
      const n = entre(rnd, 2, 30), sorte = choisir(rnd, ['dm3-l', 'dm3-kg', 'l-dm3']);
      if (sorte === 'dm3-l') return { type, sorte, n, id: `q-${sorte}-${n}`, enonce: `Un récipient a un volume de <b>${n} dm³</b>. Rempli d'eau, combien de litres contient-il ?`, saisie: true, bonne: String(n) };
      if (sorte === 'dm3-kg') return { type, sorte, n, id: `q-${sorte}-${n}`, enonce: `On remplit d'eau un récipient de <b>${n} dm³</b>. Combien pèse l'eau (en kg) ?`, saisie: true, bonne: String(n) };
      return { type, sorte, n, id: `q-${sorte}-${n}`, enonce: `Combien de cubes de 1 dm³ faut-il pour contenir <b>${n} litres</b> d'eau ?`, saisie: true, bonne: String(n) };
    }
    if (type === 'vf') { const [phrase, bonne, pourquoi] = choisir(rnd, VF); return situation({ id: `v-${phrase}`, question: `Vrai ou faux ? ${phrase}`, choix: ['Vrai', 'Faux'], bonne, pourquoi }); }
    // Problèmes : des bouteilles, un seau rempli plusieurs fois, ce qui reste.
    const qui = prenom(rnd), sorte = choisir(rnd, niveau === 0 ? ['bouteilles'] : ['bouteilles', 'seaux', 'reste']);
    if (sorte === 'bouteilles') { const n = entre(rnd, 2, 8), b = choisir(rnd, niveau === 0 ? [1, 2] : [1.5, 2, 0.5]); const t = n * b; return probleme({ id: `pb-b-${n}-${b}`, histoire: `${qui} achète un pack de ${n} bouteilles d'eau de ${String(b).replace('.', ',')} l.`, question: 'Combien pèse l\'eau du pack, en kg ?', calcul: `${n} × ${String(b).replace('.', ',')}`, bonne: String(t).replace('.', ','), cherche: `le nombre de litres, puis la masse : pour l'eau, 1 l pèse 1 kg.`, etapes: [`${n} × ${String(b).replace('.', ',')} = ${String(t).replace('.', ',')} l`, `${String(t).replace('.', ',')} l d'eau pèsent ${String(t).replace('.', ',')} kg`], phrase: `L'eau du pack pèse ${String(t).replace('.', ',')} kg.` }); }
    if (sorte === 'seaux') { const s = entre(rnd, 5, 12), n = entre(rnd, 3, 9); return probleme({ id: `pb-s-${s}-${n}`, histoire: `Pour arroser le potager, ${qui} verse ${n} seaux de ${s} l d'eau.`, question: 'Combien pèse l\'eau versée, en kg ?', calcul: `${n} × ${s}`, bonne: String(n * s), cherche: 'le nombre de litres : pour l\'eau, 1 l pèse 1 kg.', etapes: [`${n} × ${s} = ${n * s} l`, `${n * s} l d'eau pèsent ${n * s} kg`], phrase: `L'eau versée pèse ${n * s} kg.` }); }
    const a = entre(rnd, 30, 80), b = entre(rnd, 5, a - 10);
    return probleme({ id: `pb-r-${a}-${b}`, histoire: `L'aquarium de ${qui} contient ${a} l d'eau. Pour le nettoyer, ${il(qui)} enlève ${b} l.`, question: 'Combien pèse l\'eau qui reste dans l\'aquarium, en kg ?', calcul: `${a} − ${b}`, bonne: String(a - b), cherche: 'les litres qui restent : pour l\'eau, 1 l pèse 1 kg.', etapes: [`${a} − ${b} = ${a - b} l`, `${a - b} l d'eau pèsent ${a - b} kg`], phrase: `L'eau qui reste pèse ${a - b} kg.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  return lireNombre(r, 3) === lireNombre(q.bonne, 3);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'masse') return `<p>Pour l'eau, 1 l pèse 1 kg. ${d(q.l)} l d'eau pèsent donc <b>${d(q.l)} kg</b> (sans compter le récipient).</p>`;
  if (q.type === 'capacite') return `<p>Pour l'eau, 1 kg, c'est 1 l. ${d(q.l)} kg d'eau, c'est <b>${d(q.l)} l</b>.</p>`;
  if (q.type === 'petits') return `<p>Pour l'eau, 1 l = 1 kg, donc 1 ml pèse 1 g (1 l = 1 000 ml et 1 kg = 1 000 g). ${q.sorte === 'cl' ? `${q.v / 10} cl = ${q.v} ml` : q.sorte === 'l' ? `${d(q.v)} l = ${String(q.v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ml` : `${q.v} ml`} : l'eau pèse <b>${q.bonne} g</b>.</p>`;
  return `<p>Pour l'eau : 1 dm³ = 1 l = 1 kg. ${q.sorte === 'dm3-l' ? `${q.n} dm³ d'eau, c'est <b>${q.n} l</b>.` : q.sorte === 'dm3-kg' ? `${q.n} dm³ d'eau pèsent <b>${q.n} kg</b>.` : `${q.n} l, c'est <b>${q.n} dm³</b> : il faut ${q.n} cubes de 1 dm³.`}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
