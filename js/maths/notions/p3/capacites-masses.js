// P3 · Grandeurs et mesures · « Capacités et masses : l, cl, kg, g »
// (référentiel FWB, 3e primaire, blocs 2.1-2.2, p. 52-54 : litre, centilitre, kilogramme, gramme ; classer des récipients
// selon leur capacité ; estimer avant de mesurer ; proportionnalité directe : capacité et nombre de récipients).
import { entre, choisir, sansDoublon, grand, choisirType, lireNombre } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { mes, deux, egal, en } from './grandeurs3.js';
import { espacer } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Choisir l\'unité, 1 l = 100 cl, 1 kg = 1 000 g', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Convertir, verres et poids', emoji: '1f680' },
  { nom: 'Défi', detail: '« 1 l 50 cl », comparer, problèmes', emoji: '1f3c6' },
];
const V = { l: 1000, cl: 10, kg: 1000000, g: 1000 }; // en ml et en mg
const OBJETS = [['une bouteille d\'eau', 'l', 'capacité'], ['une cuillère de sirop', 'cl', 'capacité'], ['une canette', 'cl', 'capacité'], ['un seau', 'l', 'capacité'], ['une baignoire', 'l', 'capacité'], ['un verre', 'cl', 'capacité'],
  ['un sac de pommes de terre', 'kg', 'masse'], ['une pomme', 'g', 'masse'], ['un enfant de 8 ans', 'kg', 'masse'], ['une lettre', 'g', 'masse'], ['un vélo', 'kg', 'masse'], ['une tablette de chocolat', 'g', 'masse']];
const ESTIMER = [['une canette', 33, 'cl', [3, 330]], ['une bouteille de lait', 1, 'l', [10, 100]], ['une pomme', 150, 'g', [15, 1500]], ['un sac de farine', 1, 'kg', [10, 100]], ['un seau', 10, 'l', [1, 100]], ['un œuf', 60, 'g', [6, 600]]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['unite', 'bas', 'bas', 'verres', 'probleme'], ['bas', 'haut', 'verres', 'poids', 'estimer', 'probleme'], ['deux', 'comparer', 'haut', 'poids', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'unite') {
      const [quoi, u, g] = choisir(rnd, OBJETS);
      return { type, quoi, u, g, id: `un-${quoi}`, enonce: `Quelle unité choisis-tu pour mesurer ${g === 'masse' ? 'la masse' : 'la capacité'} d'<b>${quoi}</b> ?`, choix: g === 'masse' ? ['kg', 'g'] : ['l', 'cl'], bonne: u };
    }
    if (type === 'bas' || type === 'haut') {
      const [g, p] = choisir(rnd, [['l', 'cl'], ['l', 'cl'], ['kg', 'g']]), n = g === 'kg' ? 1 : entre(rnd, 1, niveau ? 9 : 5), v = n * V[g]; // nombres jusqu'à 1 000 : 1 kg = 1 000 g
      const [de, vers] = type === 'bas' ? [g, p] : [p, g];
      return { type, g, p, v, de, vers, id: `${type}-${v}-${de}`, enonce: `Convertis :${grand(`${mes(v, de)} = … ${vers}`)}`, saisie: true, bonne: String(en(v, vers)), u: vers };
    }
    if (type === 'deux') {
      const [g, p] = ['l', 'cl'], v = entre(rnd, 1, 8) * V[g] + 5 * entre(rnd, 1, 19) * V[p];
      return { type, g, p, v, id: `dx-${v}-${g}`, enonce: `Écris en ${p} :${grand(`${deux(v, g, p)} = … ${p}`)}`, saisie: true, bonne: String(en(v, p)), u: p };
    }
    if (type === 'verres') {
      const [c, l, quoi, dans] = choisir(rnd, niveau ? [[25, 1, 'gobelets', 'une bouteille'], [20, 1, 'gobelets', 'une bouteille'], [25, 2, 'gobelets', 'une bouteille'], [50, 2, 'bouteilles', 'une carafe'], [50, 3, 'bouteilles', 'un seau'], [10, 1, 'petits verres', 'une bouteille']] : [[25, 1, 'gobelets', 'une bouteille'], [50, 1, 'petites bouteilles', 'une carafe'], [50, 2, 'bouteilles', 'une carafe']]);
      return { type, c, l, quoi, id: `ve-${c}-${l}`, enonce: `Combien de ${quoi} de <b>${c} cl</b> faut-il pour remplir ${dans} de <b>${l} l</b> ?`, saisie: true, bonne: String((l * 100) / c) };
    }
    if (type === 'poids') {
      const poids = choisir(rnd, [[500, 200, 100], [500, 500], [200, 200, 100], [500, 200, 200, 100], [500, 100, 100, 50], [200, 100, 50]]), t = poids.reduce((a, b) => a + b, 0);
      if (t > 1000) return null;
      return { type, poids, t, id: `po-${poids.join('-')}`, enonce: `Sur la balance, un paquet est en équilibre avec ces poids :${grand(poids.map((p) => `${p} g`).join(' + '))}Combien pèse le paquet, en grammes ?`, saisie: true, bonne: String(t), u: 'g' };
    }
    if (type === 'estimer') {
      const [quoi, v, u, faux] = choisir(rnd, ESTIMER);
      return { type, quoi, id: `es-${quoi}`, enonce: `Quelle est la mesure la plus plausible pour <b>${quoi}</b> ?`, choix: [v, ...faux].sort((a, b) => a - b).map((x) => `${espacer(x)} ${u}`), bonne: `${espacer(v)} ${u}` };
    }
    if (type === 'comparer') {
      const [g, p] = choisir(rnd, [['l', 'cl'], ['kg', 'g']]), b = (g === 'kg' ? 1 : entre(rnd, 1, 2)) * V[g], a = rnd() < 0.2 ? b : b + choisir(rnd, [-1, 1]) * (g === 'l' ? 10 * entre(rnd, 1, 9) : 100 * entre(rnd, 1, 9)) * V[p];
      if (a / V[p] > 1000) return null; // nombres jusqu'à 1 000
      return { type, g, p, a, b, id: `co-${a}-${b}`, enonce: `Quel signe faut-il mettre ?${grand(`${mes(a, p)} … ${mes(b, g)}`)}`, choix: ['<', '>', '='], bonne: a < b ? '<' : a > b ? '>' : '=' };
    }
    const qui = prenom(rnd), s = choisir(rnd, ['bouteilles', 'pommes', 'sirop']);
    if (s === 'bouteilles') {
      const n = entre(rnd, 2, 6), c = choisir(rnd, [1, 2]);
      return probleme({ id: `pb-b-${n}-${c}`, histoire: `Pour la fête de l'école, ${qui} apporte ${n} bouteilles de ${c} l de jus.`, question: 'Combien de litres de jus apporte-t-' + il(qui) + ' ?', calcul: `${n} × ${c}`, bonne: String(n * c), cherche: 'la quantité de jus, en litres.', etapes: [`${n} × ${c} = ${n * c}`], phrase: `${qui} apporte ${n * c} l de jus.` });
    }
    if (s === 'pommes') {
      const a = 100 * entre(rnd, 2, 6), b = 100 * entre(rnd, 1, 3);
      return probleme({ id: `pb-p-${a}-${b}`, histoire: `${qui} achète ${a} g de cerises et ${b} g de fraises.`, question: 'Combien de grammes manque-t-il pour avoir 1 kg de fruits ?', calcul: `1000 − ${a} − ${b}`, implicites: [1000], bonne: String(1000 - a - b), cherche: 'ce qui manque pour arriver à 1 kg (1 000 g).', etapes: [`${a} + ${b} = ${a + b}`, `1 kg = 1 000 g ; 1 000 − ${a + b} = ${1000 - a - b}`], phrase: `Il manque ${1000 - a - b} g.` });
    }
    const v = 10 * entre(rnd, 2, 8);
    return probleme({ id: `pb-s-${v}`, histoire: `Une bouteille contient 1 l de sirop. ${qui} en verse ${v} cl dans une carafe.`, question: 'Combien de centilitres reste-t-il dans la bouteille ?', calcul: `100 − ${v}`, implicites: [100], bonne: String(100 - v), cherche: 'ce qui reste, en cl.', etapes: [`1 l = 100 cl`, `100 − ${v} = ${100 - v}`], phrase: `Il reste ${100 - v} cl de sirop.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.u) return egal(r, Number(q.bonne) * V[q.u], q.u);
  const v = lireNombre(String(r ?? '').trim().replace(/\s*(verres?|gobelets?|bouteilles?|petites bouteilles|petits verres|cl|l|g|kg|unités)\.?$/i, ''));
  return v !== null && v === Number(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'unite') return q.g === 'masse' ? `<p>${q.bonne === 'kg' ? 'Pour ce qui est lourd, on parle en <b>kilogrammes (kg)</b>.' : 'Pour ce qui est léger, on parle en <b>grammes (g)</b>.'}</p>` : `<p>${q.bonne === 'l' ? 'Pour un grand récipient, on parle en <b>litres (l)</b>.' : 'Pour une petite quantité, on parle en <b>centilitres (cl)</b>.'}</p>`;
  if (q.type === 'bas' || q.type === 'haut') { const rel = q.g === 'l' ? '1 l = 100 cl' : '1 kg = 1 000 g'; return `<p>${rel}. Donc ${mes(q.v, q.de)} = <b>${mes(q.v, q.vers)}</b>.</p>`; }
  if (q.type === 'deux') return `<p>${q.g === 'l' ? '1 l = 100 cl' : '1 kg = 1 000 g'}, donc ${deux(q.v, q.g, q.p)} = ${mes(Math.floor(q.v / V[q.g]) * V[q.g], q.p)} + ${mes(q.v % V[q.g], q.p)} = <b>${mes(q.v, q.p)}</b>.</p>`;
  if (q.type === 'verres') return `<p>${q.l} l = ${q.l * 100} cl. ${q.l * 100} : ${q.c} = <b>${(q.l * 100) / q.c}</b> ${q.quoi}.</p>`;
  if (q.type === 'poids') return `<p>J'additionne les poids : ${q.poids.join(' + ')} = <b>${espacer(q.t)} g</b>.</p>`;
  if (q.type === 'estimer') return `<p>${q.quoi[0].toUpperCase() + q.quoi.slice(1)} : environ <b>${q.bonne}</b>. Les autres mesures sont bien trop petites ou bien trop grandes.</p>`;
  return `<p>J'écris les deux dans la même unité : ${mes(q.a, q.p)} et ${mes(q.b, q.p)}. Donc ${mes(q.a, q.p)} <b>${{ '<': '&lt;', '>': '&gt;', '=': '=' }[q.bonne]}</b> ${mes(q.b, q.g)}.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
