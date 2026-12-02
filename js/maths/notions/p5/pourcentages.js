// P5 · Grandeurs et mesures · « Les pourcentages : 10 %, 20 %, 25 %, 50 % »
// (référentiel FWB, 5e primaire, bloc 2.4, p. 86 : une fraction de dénominateur 100 exprime un pourcentage ; associer un
// fractionnement du carré de 100 au pourcentage correspondant ; calculer 10 %, 20 %, 25 % et 50 % d'une quantité).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { carre100 } from '../../dessins-p5.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Le carré de 100, 50 % et 10 %', emoji: '1f331' },
  { nom: 'Entrainement', detail: '25 % et 20 % d\'une quantité', emoji: '1f680' },
  { nom: 'Défi', detail: 'Tous les pourcentages, les pièges', emoji: '1f3c6' },
];
const dessin = (h) => `<span class="dessin">${h}</span>`;
const SENS = { 50: 'la moitié', 25: 'le quart', 10: 'le dixième', 100: 'le tout' };
// Une quantité Q dont p % est un nombre entier.
const quantite = (rnd, p, max) => { const pas = { 50: 2, 25: 4, 10: 10, 20: 5 }[p]; return pas * entre(rnd, 2, Math.floor(max / pas)); };
const pc = (p, q) => (p * q) / 100;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['carre', 'sens', 'calcul', 'calcul', 'probleme'], ['calcul', 'calcul', 'carre', 'sens', 'probleme'], ['calcul', 'vf', 'calcul', 'probleme', 'carre']][niveau];
  const P = [[50, 10], [25, 20, 50, 10], [10, 20, 25, 50]][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'carre') {
      const k = niveau === 0 ? choisir(rnd, [10, 20, 30, 40, 50, 60, 70, 80, 90, 25, 75]) : entre(rnd, 5, 95);
      return { type, k, id: `c-${k}`, enonce: `Quel pourcentage du carré de 100 cases est colorié ?${dessin(carre100(k))}`, saisie: true, bonne: `${k} %` };
    }
    if (type === 'sens') {
      const p = choisir(rnd, [50, 25, 10, 100]);
      return { type, p, id: `s-${p}`, enonce: `<b>${p} %</b> d'une quantité, c'est…`, choix: melanger(Object.values(SENS), rnd), bonne: SENS[p] };
    }
    if (type === 'calcul') {
      const p = choisir(rnd, P), q = quantite(rnd, p, niveau === 2 ? 400 : niveau === 1 ? 120 : 100);
      return { type, p, q, id: `k-${p}-${q}`, enonce: `Calcule :<span class="grand">${p} % de ${espacer(q)} = …</span>`, saisie: true, bonne: espacer(pc(p, q)) };
    }
    if (type === 'vf') { // les pièges : 25 % n'est pas 25, 20 % n'est pas « divisé par 20 »
      const p = choisir(rnd, [25, 20, 10, 50]), q = quantite(rnd, p, 200), faux = choisir(rnd, [p, Math.round(q / p * 100) / 100, pc(p, q) * 2]), vrai = rnd() < 0.5, v = vrai ? pc(p, q) : faux;
      if (!vrai && faux === pc(p, q)) return null;
      return situation({ id: `v-${p}-${q}-${v}`, question: `Vrai ou faux ? ${p} % de ${espacer(q)} = ${String(v).replace('.', ',')}`, choix: ['Vrai', 'Faux'], bonne: vrai ? 'Vrai' : 'Faux', pourquoi: `${p} % de ${espacer(q)}, c'est ${p === 50 ? `la moitié : ${espacer(q)} : 2` : p === 25 ? `le quart : ${espacer(q)} : 4` : p === 10 ? `le dixième : ${espacer(q)} : 10` : `2 fois 10 % : (${espacer(q)} : 10) × 2`} = ${espacer(pc(p, q))}. ${vrai ? 'C\'est vrai.' : `Ce n'est pas ${String(v).replace('.', ',')}.`}` });
    }
    // Problèmes : la classe, un sondage, une réduction.
    const qui = prenom(rnd), sorte = choisir(rnd, ['classe', 'sondage', 'reduction']);
    if (sorte === 'classe') { const p = choisir(rnd, niveau === 0 ? [50] : [25, 50]), n = p === 50 ? 2 * entre(rnd, 9, 14) : 4 * entre(rnd, 5, 7); const div = p === 50 ? 2 : 4; return probleme({ id: `pb-c-${p}-${n}`, histoire: `Dans la classe de ${qui}, il y a ${n} élèves. ${p} % d'entre eux viennent à l'école à vélo.`, question: 'Combien d\'élèves viennent à vélo ?', calcul: `${n} : ${div}`, implicites: [div], bonne: String(n / div), cherche: `${p} % de ${n}, c'est ${p === 50 ? 'la moitié' : 'le quart'} : je divise par ${div}.`, etapes: [`${n} : ${div} = ${n / div}`], phrase: `${n / div} élèves viennent à vélo.` }); }
    if (sorte === 'sondage') { const n = 10 * entre(rnd, 8, 30), p = niveau === 0 ? 10 : choisir(rnd, [10, 20]); return probleme({ id: `pb-s-${p}-${n}`, histoire: `${espacer(n)} personnes ont répondu à un sondage de l'école. ${p} % préfèrent la mer à la montagne.`, question: 'Combien de personnes préfèrent la mer ?', calcul: p === 10 ? `${n} : 10` : `${n} : 10 × 2`, implicites: [10, 2], bonne: String(pc(p, n)), cherche: p === 10 ? `10 % de ${n} : je divise par 10.` : `20 %, c'est 2 fois 10 % : je divise par 10, puis je multiplie par 2.`, etapes: p === 10 ? [`${n} : 10 = ${n / 10}`] : [`${n} : 10 = ${n / 10}`, `${n / 10} × 2 = ${pc(20, n)}`], phrase: `${pc(p, n)} personnes préfèrent la mer.` }); }
    const prix = 10 * entre(rnd, 2, 12), p = choisir(rnd, niveau === 0 ? [10, 50] : [10, 20, 50]);
    return probleme({ id: `pb-r-${p}-${prix}`, histoire: `Un jeu coute ${prix} €. Le magasin fait une réduction de ${p} %.`, question: 'De combien d\'euros est la réduction ?', calcul: p === 50 ? `${prix} : 2` : p === 10 ? `${prix} : 10` : `${prix} : 10 × 2`, implicites: [2, 10], bonne: String(pc(p, prix)), cherche: `${p} % de ${prix} €.`, etapes: p === 20 ? [`10 % : ${prix} : 10 = ${prix / 10}`, `20 % : ${prix / 10} × 2 = ${pc(20, prix)}`] : [`${prix} : ${p === 50 ? 2 : 10} = ${pc(p, prix)}`], phrase: `La réduction est de ${pc(p, prix)} €.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  const t = String(r ?? '').trim();
  if (q.type === 'carre') return lireNombre(t.replace(/%\s*$/, '').trim(), 2) === lireNombre(String(q.bonne).replace(' %', ''), 2);
  return !/%\s*$/.test(t) && lireNombre(t, 2) === lireNombre(String(q.bonne), 2); // une quantité, pas un pourcentage
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'carre') return `<p>Pour cent veut dire « sur 100 ». ${q.k} cases sur 100 sont coloriées : <b>${q.k} %</b>.</p>`;
  if (q.type === 'sens') return `<p>${q.p} % = ${q.p}/100 : c'est <b>${q.bonne}</b>${q.p === 100 ? '' : ` (${q.p === 50 ? '50 sur 100, une part sur 2' : q.p === 25 ? '25 sur 100, une part sur 4' : '10 sur 100, une part sur 10'})`}.</p>`;
  const r = pc(q.p, q.q);
  return `<p>${q.p === 50 ? `50 %, c'est la moitié : ${espacer(q.q)} : 2 = ${espacer(r)}` : q.p === 25 ? `25 %, c'est le quart : ${espacer(q.q)} : 4 = ${espacer(r)}` : q.p === 10 ? `10 %, c'est le dixième : ${espacer(q.q)} : 10 = ${espacer(r)}` : `20 %, c'est 2 fois 10 % : ${espacer(q.q)} : 10 = ${espacer(q.q / 10)}, puis ${espacer(q.q / 10)} × 2 = ${espacer(r)}`}. Réponse : <b>${espacer(r)}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
