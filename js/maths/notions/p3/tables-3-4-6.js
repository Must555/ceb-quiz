// P3 · Nombres et calculs · « Les tables de 3, 4 et 6 »
// (référentiel FWB, 3e primaire, blocs 3.1, p. 59 et 3.2, p. 60 : représenter T3, T4, T6 ; régularités T2-T4 et T3-T6 ;
// tables T2 à T6 et T10 de mémoire).
import { entre, choisir, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { estJuste, propositions, de } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Tables de 3 et de 4', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Table de 6 ; le facteur caché', emoji: '1f680' },
  { nom: 'Défi', detail: 'Par le double : 2 → 4, 3 → 6', emoji: '1f3c6' },
];
const T = [[3, 4], [3, 4, 6], [3, 4, 6]];
const OBJ = [['boites de 6 œufs', 6, 'œufs'], ['voitures de 4 roues', 4, 'roues'], ['tricycles', 3, 'roues'], ['paquets de 4 biscuits', 4, 'biscuits'], ['sachets de 3 billes', 3, 'billes'], ['boites de 6 crayons', 6, 'crayons']];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['produit', 'produit', 'manque', 'probleme'], ['produit', 'manque', 'probleme', 'produit'], ['double', 'manque', 'produit', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), t = choisir(rnd, T[niveau]), f = entre(rnd, niveau ? 2 : 1, 10);
    if (type === 'produit') { const [a, b] = rnd() < 0.5 ? [t, f] : [f, t]; return { type, t, f, a, b, id: `p-${a}x${b}`, enonce: `Calcule :${grand(`${a} × ${b}`)}`, saisie: true, bonne: String(t * f) }; }
    if (type === 'manque') { if (f < 2) return null; return { type, t, f, id: `m-${t}-${f}`, enonce: `Quel nombre manque ?${grand(`${t} × … = ${t * f}`)}`, saisie: true, bonne: String(f) }; }
    if (type === 'double') {
      const p = t === 6 ? 3 : 2, tt = t === 3 ? 6 : t; // tables de 4 (par 2) et de 6 (par 3)
      const g = tt === 6 ? 3 : 2;
      return { type, t: tt, g, f, id: `d-${tt}-${f}`, enonce: `${g} × ${f} = ${g * f}. Combien font ${tt} × ${f} ?`, choix: propositions(rnd, tt * f, [g * f, g * f + f, tt * f + tt, tt * f - tt, g * f + 2]), bonne: String(tt * f), p };
    }
    // probleme
    const [quoi, k, unite] = choisir(rnd, OBJ.filter((o) => T[niveau].includes(o[1]))), n = entre(rnd, 2, 10), qui = prenom(rnd);
    return probleme({ id: `pb-${quoi}-${n}`, histoire: quoi === 'tricycles' ? `Dans la cour de l'école, il y a ${n} tricycles.` : quoi.startsWith('voitures') ? `Sur le parking, il y a ${n} voitures de 4 roues.` : `${qui} a ${n} ${quoi}.`, question: `Combien ${de(unite)} y a-t-il en tout ?`, calcul: `${n} × ${k}`, implicites: [k], bonne: String(n * k),
      cherche: `combien font ${n} fois ${k} ${unite}.`, etapes: [`${n} × ${k} = ${n * k}`], phrase: `Il y a ${n * k} ${unite} en tout.`, quiDit: il(qui) });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'double') return `<p>La table de ${q.t} est le double de la table de ${q.g} : ${q.g} × ${q.f} = ${q.g * q.f}, et le double de ${q.g * q.f} est <b>${q.t * q.f}</b>.</p>`;
  const t = q.t, f = q.f, aide = t === 4 ? ` Astuce : 2 × ${f} = ${2 * f}, et le double de ${2 * f} est ${4 * f}.` : t === 6 ? ` Astuce : 3 × ${f} = ${3 * f}, et le double de ${3 * f} est ${6 * f}.` : ` Je compte par 3 : ${Array.from({ length: f }, (_, i) => 3 * (i + 1)).join(', ')}.`;
  if (q.type === 'manque') return `<p>Je cherche dans la table de ${t} : ${t} × <b>${f}</b> = ${t * f}.${aide}</p>`;
  return `<p>${q.a} × ${q.b} = <b>${t * f}</b>.${f > 1 ? aide : ''}</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
