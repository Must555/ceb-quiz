// P4 · Grandeurs et mesures · « Capacités (ml à l) et masses (mg à kg) »
// (référentiel FWB, 4e primaire, bloc 2.2, p. 68-69 : l, dl, cl, ml ; kg, g, mg ; conversions ; donner du sens aux
// unités (« un ml, c'est… ») ; choisir l'estimation la plus plausible ; estimer capacités et masses).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { UNITES, nombreEn, mesure, egalEn } from './grandeurs.js';
import { espacer } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Vers une plus petite unité (2 l = 200 cl)', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Dans les deux sens, comparer', emoji: '1f680' },
  { nom: 'Défi', detail: 'Estimer, choisir l\'unité, problèmes', emoji: '1f3c6' },
];

const PAIRES = [['l', 'dl'], ['l', 'cl'], ['l', 'ml'], ['dl', 'cl'], ['cl', 'ml'], ['dl', 'ml'], ['kg', 'g'], ['g', 'mg']];
const ESTIM = [['une cuillère à café', 5, 'ml', 'capacite'], ['un verre d\'eau', 20, 'cl', 'capacite'], ['une baignoire', 150, 'l', 'capacite'], ['un seau', 10, 'l', 'capacite'], ['un trombone', 1, 'g', 'masse'], ['un paquet de sucre', 1, 'kg', 'masse'], ['une pomme', 150, 'g', 'masse'], ['un enfant de 10 ans', 32, 'kg', 'masse'], ['un grain de riz', 20, 'mg', 'masse']];
// Situations : mesure-t-on une capacité (ce qu'un récipient contient) ou une masse (ce qu'un objet pèse) ?
const SITUATIONS = [['Le boucher pose la viande sur sa balance.', 'masse'], ['On remplit le biberon jusqu\'au trait.', 'capacite'], ['Le médecin te fait monter sur la balance.', 'masse'], ['On verse le lait dans un verre doseur.', 'capacite'], ['Le facteur vérifie si le colis est trop lourd.', 'masse'], ['On remplit la piscine gonflable avec le tuyau.', 'capacite'], ['On cherche combien de seaux il faut pour remplir l\'arrosoir.', 'capacite'], ['On vérifie que la valise n\'est pas trop lourde pour l\'avion.', 'masse'], ['On remplit le réservoir de la voiture.', 'capacite'], ['Le marchand pèse les cerises.', 'masse']];
const ex = (u) => UNITES[u in UNITES.capacite ? 'capacite' : 'masse'][u];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['bas', 'bas', 'bas', 'probleme'], ['bas', 'haut', 'comparer', 'probleme'], ['haut', 'comparer', 'estimer', 'unite', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'bas' || type === 'haut') {
      const [g, p] = choisir(rnd, PAIRES);
      const [u1, u2] = type === 'bas' ? [g, p] : [p, g];
      const v = type === 'bas' ? entre(rnd, 1, niveau === 0 ? 9 : 25) * 10 ** ex(g) : entre(rnd, 1, 15) * 10 ** ex(g);
      return { type, v, u1, u2, id: `${type}-${v}-${u1}-${u2}`, enonce: `Convertis :${grand(`${mesure(v, u1)} = … ${u2}`)}`, saisie: true, bonne: nombreEn(v, u2) };
    }
    if (type === 'comparer') {
      const [g, p] = choisir(rnd, PAIRES);
      const b = entre(rnd, 1, 3) * 10 ** ex(g), a = rnd() < 0.2 ? b : b + choisir(rnd, [-1, 1]) * entre(rnd, 1, 9) * 10 ** (ex(g) - 1);
      if (a <= 0 || nombreEn(a, p).includes(',')) return null;
      return { type, a, b, u1: p, u2: g, id: `co-${a}-${b}-${p}`, enonce: `Quel signe faut-il mettre ?${grand(`${mesure(a, p)} … ${mesure(b, g)}`)}`, choix: ['<', '>', '='], bonne: a < b ? '<' : a > b ? '>' : '=' };
    }
    if (type === 'estimer') {
      const [quoi, n, u, gr] = choisir(rnd, ESTIM);
      const us = Object.keys(UNITES[gr]).filter((x) => x !== u);
      const choix = melanger([u, ...melanger(us, rnd).slice(0, 2)].map((x) => `${n} ${x}`), rnd);
      return { type, quoi, id: `es-${quoi}`, enonce: `Quelle est la ${gr === 'masse' ? 'masse' : 'capacité'} la plus plausible pour <b>${quoi}</b> ?`, choix, bonne: `${n} ${u}`, gr };
    }
    if (type === 'unite') {
      const [quoi, gr] = choisir(rnd, SITUATIONS);
      return { type, quoi, id: `un-${quoi}`, enonce: `${quoi} <b>Que mesure-t-on : une capacité ou une masse ?</b>`, choix: ['une capacité (l, cl, ml)', 'une masse (kg, g, mg)'], bonne: gr === 'capacite' ? 'une capacité (l, cl, ml)' : 'une masse (kg, g, mg)' };
    }
    const qui = prenom(rnd);
    if (rnd() < 0.5) {
      const k = entre(rnd, 2, 6), c = choisir(rnd, [15, 20, 25]); // un verre : environ 20 cl
      if (k * c > 150) return null; // une grande bouteille contient 1,5 l
      return probleme({ id: `pb-v-${k}-${c}`, histoire: `${qui} remplit ${k} verres de ${c} cl avec une grande bouteille d'eau de 1,5 l.`, question: 'Combien de centilitres d\'eau a-t-' + il(qui) + ' versés ?', calcul: `${k} × ${c}`, bonne: String(k * c), cherche: `${k} fois ${c} cl.`, etapes: [`${k} × ${c} = ${k * c}`, k * c >= 100 ? `${k * c} cl = ${nombreEn(k * c * 10, 'l')} l` : `${k * c} cl, c'est moins d'un litre.`], phrase: `${qui} a versé ${k * c} cl d'eau.`, u: 'cl' });
    }
    const a = entre(rnd, 2, 9) * 100, b = entre(rnd, 1, 9) * 50;
    if (a + b > 1000) return null;
    return probleme({ id: `pb-m-${a}-${b}`, histoire: `Pour un gâteau, ${qui} pèse ${a} g de farine et ${b} g de sucre.`, question: 'Quelle masse cela fait-il en tout, en grammes ?', calcul: `${a} + ${b}`, bonne: String(a + b), cherche: 'la masse totale.', etapes: [`${a} + ${b} = ${a + b}`, a + b === 1000 ? '1 000 g = 1 kg' : `C'est ${a + b < 1000 ? 'moins' : 'plus'} qu'un kilo.`], phrase: `Cela fait ${espacer(a + b)} g.`, u: 'g' });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'probleme') return egalEn(r, Number(q.bonne), 'ml');
  return egalEn(r, q.v, q.u2);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'estimer') return `<p>Pour ${q.quoi}, la mesure qui a du sens est <b>${q.bonne}</b>.</p>`;
  if (q.type === 'unite') return `<p>${q.bonne.startsWith('une capacité') ? 'On s\'occupe de ce qu\'un récipient peut contenir' : 'On s\'occupe de ce que l\'objet pèse'} : on mesure <b>${q.bonne}</b>.</p>`;
  if (q.type === 'comparer') return `<p>Je mets tout dans la même unité : ${mesure(q.b, q.u2)} = ${mesure(q.b, q.u1)}. Je compare ${mesure(q.a, q.u1)} et ${mesure(q.b, q.u1)} : <b>${q.bonne.replace('<', '&lt;').replace('>', '&gt;')}</b>.</p>`;
  const d = Math.abs(ex(q.u1) - ex(q.u2)), f = espacer(10 ** d);
  return `<p>1 ${ex(q.u1) > ex(q.u2) ? q.u1 : q.u2} = ${f} ${ex(q.u1) > ex(q.u2) ? q.u2 : q.u1}. ${ex(q.u1) > ex(q.u2) ? `Je multiplie par ${f}` : `Je divise par ${f}`}. ${mesure(q.v, q.u1)} = <b>${mesure(q.v, q.u2)}</b>.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.choix ? '' : `${mesure(q.v, q.u1)} = ${mesure(q.v, q.u2)}.`);
