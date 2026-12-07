// P3 · Nombres et calculs · « La division et le signe « : » »
// (référentiel FWB, 3e primaire, bloc 3.2, p. 60-61 : la division et son symbole ; égalité en résultat pour × et :
// jusqu'à 100 ; partage et groupement ; lien avec la multiplication).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { rangees } from '../../dessins-p3.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Partager ; tables de 2, 5, 10', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Tables de 3, 4, 6 ; division ↔ multiplication', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le nombre caché ; partager ou faire des paquets ?', emoji: '1f3c6' },
];
const T = [[2, 5, 10], [3, 4, 6, 2, 5], [3, 4, 6, 5, 10]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['calcul', 'dessin', 'calcul', 'probleme'], ['calcul', 'lien', 'dessin', 'probleme'], ['cache', 'sens', 'calcul', 'lien', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), d = choisir(rnd, T[niveau]), q = entre(rnd, 2, 10), n = d * q;
    if (type === 'calcul') return { type, d, q, n, id: `c-${n}-${d}`, enonce: `Calcule :${grand(`${n} : ${d}`)}`, saisie: true, bonne: String(q) };
    if (type === 'dessin') return { type, d, q, n, id: `g-${n}-${d}`, enonce: `On range ${n} jetons en rangées de ${d}. Combien de rangées ? Complète :${grand(`${n} : ${d} = …`)}${dessin(rangees(n, d))}`, saisie: true, bonne: String(q) };
    if (type === 'lien') { const [a, b] = rnd() < 0.5 ? [d, q] : [q, d]; return { type, d, q, n, a, b, id: `l-${a}-${b}`, enonce: `${a} × ${b} = ${n}. Alors, combien font ${n} : ${a} ?`, choix: melanger([...new Set([b, a, n - a, b + 1])].filter((x) => x > 0), rnd).map(String), bonne: String(b) }; }
    if (type === 'cache') {
      const sorte = choisir(rnd, ['dividende', 'diviseur']);
      return sorte === 'dividende'
        ? { type, sorte, d, q, n, id: `h1-${d}-${q}`, enonce: `Quel nombre manque ?${grand(`… : ${d} = ${q}`)}`, saisie: true, bonne: String(n) }
        : { type, sorte, d, q, n, id: `h2-${n}-${q}`, enonce: `Quel nombre manque ?${grand(`${n} : … = ${q}`)}`, saisie: true, bonne: String(d) };
    }
    if (type === 'sens') {
      const qui = prenom(rnd), part = rnd() < 0.5;
      const h = part ? `${qui} partage ${n} cartes entre ${d} amis : chacun en reçoit le même nombre.` : `${qui} range ${n} cartes en paquets de ${d}.`;
      return situation({ id: `s-${part}-${n}-${d}`, histoire: h, question: 'Que fait-on ici ?', choix: ['On partage en parts égales', 'On fait des paquets pareils'], bonne: part ? 'On partage en parts égales' : 'On fait des paquets pareils', pourquoi: `${part ? `On partage entre ${d} amis : chacun reçoit ${q} cartes` : `On fait des paquets de ${d} : il y a ${q} paquets`}. Dans les deux cas, on divise, et ${n} : ${d} = ${q}.` });
    }
    const qui = prenom(rnd), part = niveau === 0 || rnd() < 0.5;
    return part
      ? probleme({ id: `pb-p-${n}-${d}`, histoire: `${qui} partage ${n} billes entre ${d} enfants. Chacun reçoit le même nombre de billes.`, question: 'Combien de billes reçoit chaque enfant ?', calcul: `${n} : ${d}`, bonne: String(q),
        cherche: `${n} partagé en ${d} parts égales.`, etapes: [`${d} × ${q} = ${n}`, `${n} : ${d} = ${q}`], phrase: `Chaque enfant reçoit ${q} billes.` })
      : probleme({ id: `pb-g-${n}-${d}`, histoire: d === 6 || d === 10 ? `${qui} range ${n} œufs dans des boites de ${d}.` : `${qui} range ${n} billes dans des sachets de ${d}.`, question: `Combien de ${d === 6 || d === 10 ? 'boites' : 'sachets'} remplit-${il(qui)} ?`, calcul: `${n} : ${d}`, bonne: String(q),
        cherche: `combien de paquets de ${d} il y a dans ${n}.`, etapes: [`${d} × ${q} = ${n}`, `${n} : ${d} = ${q}`], phrase: `${qui} remplit ${q} ${d === 6 || d === 10 ? 'boites' : 'sachets'}.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'cache') return `<p>Je pense à la multiplication : ${q.d} × ${q.q} = ${q.n}. Donc <b>${q.n} : ${q.d} = ${q.q}</b>.</p>`;
  if (q.type === 'lien') return `<p>La division défait la multiplication : ${q.a} × ${q.b} = ${q.n}, donc ${q.n} : ${q.a} = <b>${q.b}</b>.</p>`;
  return `<p>Je cherche dans la table de ${q.d} : ${q.d} × <b>${q.q}</b> = ${q.n}. Donc ${q.n} : ${q.d} = <b>${q.q}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
