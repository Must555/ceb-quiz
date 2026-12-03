// P2 · Grandeurs et mesures · « Le mètre et le centimètre »
// (référentiel FWB, 2e primaire, bloc 2.2, p. 40-41 : utiliser et symboliser m et cm ; mesurer une longueur en m ou
// en cm ; distinguer grandeur, mesure et unité). 1 m = 100 cm ; résultats jusqu'à 100.
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { latte } from '../../dessins-p2.js';
import { estJuste as estJusteBase, dessin, situation } from './commun.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Lire la latte depuis le 0, m ou cm ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'L\'objet ne part pas du 0 ; 1 m = 100 cm', emoji: '1f680' },
  { nom: 'Défi', detail: '1 m = … cm + … cm, comparer, problèmes', emoji: '1f3c6' },
];
// « 14 », « 14 cm » : on accepte l'unité écrite si c'est la bonne.
export function estJuste(q, r) {
  if (q.choix || !q.unite) return estJusteBase(q, r);
  const t = String(r ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const m = t.match(/^(\d+)\s*(cm|m)$/);
  // « 14 cm » : l'unité doit être la bonne ; sinon (« 14 », « 14 centimètres »), la règle commune.
  return m ? Number(m[1]) === Number(q.bonne) && m[2] === q.unite : estJusteBase(q, r);
}
const CONV = [
  ['Combien de centimètres y a-t-il dans 1 mètre ?', ['100', '10', '50'], '100', '1 mètre, c\'est 100 centimètres : 1 m = 100 cm.'],
  ['100 cm, c\'est…', ['1 m', '10 m', '1 cm'], '1 m', '100 centimètres font 1 mètre : 100 cm = 1 m.'],
  ['Qu\'est-ce qui est le plus long : 1 m ou 10 cm ?', ['1 m', '10 cm'], '1 m', '1 m = 100 cm : c\'est bien plus que 10 cm.'],
  ['Une latte de 30 cm est-elle plus longue qu\'un mètre ?', ['Non', 'Oui'], 'Non', '1 m = 100 cm : 30 cm, c\'est moins.'],
  ['Combien de lattes de 50 cm faut-il mettre bout à bout pour faire 1 m ?', ['2', '5', '50'], '2', '50 cm + 50 cm = 100 cm = 1 m.'],
];
const UNITE = [
  ['la longueur d\'un crayon', 'cm'], ['la longueur d\'une gomme', 'cm'], ['la largeur d\'un livre', 'cm'], ['la longueur d\'une fourchette', 'cm'],
  ['la longueur de la cour de récréation', 'm'], ['la hauteur d\'un arbre', 'm'], ['la longueur d\'une piscine', 'm'], ['la longueur d\'un couloir', 'm'],
  ['la longueur d\'un doigt', 'cm'], ['la longueur d\'un autobus', 'm'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['lire', 'lire', 'unite', 'probleme'], ['decale', 'conv', 'unite', 'lire', 'probleme'], ['decale', 'conv2', 'comparer', 'conv', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'lire') { const b = entre(rnd, 3, 15); return { type, a: 0, b, id: `l-${b}`, enonce: `Combien mesure le crayon ? (en cm)${dessin(latte(0, b))}`, saisie: true, unite: 'cm', bonne: String(b) }; }
    if (type === 'decale') { const a = entre(rnd, 1, 5), b = a + entre(rnd, 3, 15 - a); if (b > 15) return null; return { type, a, b, id: `d-${a}-${b}`, enonce: `Combien mesure le ruban ? Attention : il ne commence pas au 0. (en cm)${dessin(latte(a, b, { objet: 'ruban' }))}`, saisie: true, unite: 'cm', bonne: String(b - a) }; }
    if (type === 'unite') { const [o, u] = choisir(rnd, UNITE); return situation({ id: `u-${o}`, question: `Pour mesurer ${o}, je prends…`, choix: ['les centimètres (cm)', 'les mètres (m)'], bonne: u === 'cm' ? 'les centimètres (cm)' : 'les mètres (m)', pourquoi: u === 'cm' ? `C'est petit : je mesure ${o} en centimètres.` : `C'est grand : je mesure ${o} en mètres.` }); }
    if (type === 'conv') { const [question, choix, bonne, pourquoi] = choisir(rnd, CONV); return situation({ id: `c-${question}`, question, choix: melanger(choix, rnd), bonne, pourquoi }); }
    if (type === 'conv2') { const c = entre(rnd, 1, 9) * 10 + (rnd() < 0.4 ? 5 : 0), sens = rnd() < 0.5; if (c >= 100) return null; return { type, c, sens, id: `c2-${c}-${sens}`, enonce: sens ? `Complète :${grand(`1 m = ${c} cm + … cm`)}` : `Combien manque-t-il à ${c} cm pour faire 1 m ? (en cm)`, saisie: true, unite: 'cm', bonne: String(100 - c) }; }
    if (type === 'comparer') {
      if (rnd() < 0.5) { const a = entre(rnd, 5, 9) * 10 + entre(rnd, 0, 9); return situation({ id: `k-${a}`, question: `Qu'est-ce qui est le plus long : 1 m ou ${a} cm ?`, choix: melanger(['1 m', `${a} cm`], rnd), bonne: '1 m', pourquoi: `1 m = 100 cm, et 100 cm est plus long que ${a} cm.` }); }
      const d = entre(rnd, 2, 9), u = entre(rnd, 1, 9); if (d === u) return null; const x = d * 10 + u, y = u * 10 + d;
      return situation({ id: `k2-${x}`, question: `Qu'est-ce qui est le plus long : ${x} cm ou ${y} cm ?`, choix: [`${x} cm`, `${y} cm`], bonne: `${Math.max(x, y)} cm`, pourquoi: `Je compare les dizaines : ${Math.max(x, y)} cm est plus long que ${Math.min(x, y)} cm.` });
    }
    // Problèmes : rubans, sauts.
    const qui = prenom(rnd), a = entre(rnd, 40, 90), b = entre(rnd, 10, a - 10);
    if (rnd() < 0.5) return probleme({ id: `pb-c-${a}-${b}`, histoire: `${qui} a un ruban de ${a} cm. ${il(qui) === 'elle' ? 'Elle' : 'Il'} en coupe un morceau de ${b} cm.`, question: 'Quelle longueur de ruban reste-t-il ?', calcul: `${a} − ${b}`, bonne: String(a - b), unite: 'cm', cherche: 'la longueur qui reste.', etapes: [`${a} − ${b} = ${a - b}`], phrase: `Il reste ${a - b} cm de ruban.` });
    const c = entre(rnd, 20, 50), d = entre(rnd, 20, 100 - c);
    return probleme({ id: `pb-a-${c}-${d}`, histoire: `${qui} met bout à bout deux bâtons : un de ${c} cm et un de ${d} cm.`, question: 'Quelle longueur cela fait-il ?', calcul: `${c} + ${d}`, bonne: String(c + d), unite: 'cm', cherche: 'la longueur des deux bâtons ensemble.', etapes: [`${c} + ${d} = ${c + d}`], phrase: `Cela fait ${c + d} cm${c + d === 100 ? ', c\'est-à-dire 1 m' : ''}.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'lire') return `<p>Le crayon part du 0 et s'arrête au ${q.b} : il mesure <b>${q.b} cm</b>.</p>`;
  if (q.type === 'decale') return `<p>Le ruban part du ${q.a} et s'arrête au ${q.b}. Je compte les centimètres entre les deux : ${q.b} − ${q.a} = <b>${q.b - q.a} cm</b> (et pas ${q.b} cm).</p>`;
  if (q.type === 'conv') return '<p>1 m = <b>100 cm</b>.</p>';
  return `<p>1 m = 100 cm. De ${q.c} à 100, il manque <b>${100 - q.c} cm</b> : ${q.c} + ${100 - q.c} = 100.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
