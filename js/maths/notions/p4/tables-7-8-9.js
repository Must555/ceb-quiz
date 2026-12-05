// P4 · Nombres et calculs · « Les tables de 7, 8, 9 ; multiples et diviseurs »
// (référentiel FWB, 4e primaire, bloc 3.1, p. 73-74 : T7, T8, T9 et leurs régularités (T2, T4, T8 ; T3, T6, T9) ;
// pair/impair, multiple/diviseur ; bloc 3.2, p. 75 : toutes les tables jusqu'à T10 de mémoire).
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { prenom, deuxPrenoms, probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Tables de 7, 8 et 9', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Facteurs cachés et divisions', emoji: '1f680' },
  { nom: 'Défi', detail: 'Multiples, diviseurs et liens entre tables', emoji: '1f3c6' },
];

const TABLES = [7, 8, 9];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['produit', 'produit', 'produit', 'manquant', 'probleme'], ['produit', 'manquant', 'division', 'trou', 'probleme'], ['multiple', 'diviseur', 'lien', 'manquant', 'division', 'trou', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const t = choisir(rnd, TABLES), f = entre(rnd, niveau === 0 ? 1 : 2, 10);
    if (type === 'probleme') {
      if (f < 2) return null;
      const qui = prenom(rnd);
      const sorte = niveau === 0 ? 'paquets' : choisir(rnd, ['paquets', 'partage', 'boites']);
      if (sorte === 'paquets') return probleme({ id: `pb-p-${t}-${f}`, histoire: `Un paquet contient ${t} biscuits. ${qui} achète ${f} paquets.`, question: 'Combien de biscuits y a-t-il en tout ?', calcul: `${t} × ${f}`, bonne: String(t * f), cherche: `${f} fois ${t} biscuits.`, etapes: [`${t} × ${f} = ${t * f}`], phrase: `${t * f} biscuits.` });
      if (sorte === 'partage') return probleme({ id: `pb-d-${t * f}-${t}`, histoire: `${qui} partage ${t * f} billes entre ${t} amis : chacun en reçoit le même nombre.`, question: 'Combien de billes chaque ami reçoit-il ?', calcul: `${t * f} : ${t}`, bonne: String(f), cherche: `${t * f} partagé en ${t} parts égales.`, etapes: [`${t} × … = ${t * f}`, `${t} × ${f} = ${t * f}, donc ${t * f} : ${t} = ${f}`], phrase: `${f} billes chacun.` });
      return probleme({ id: `pb-b-${t * f}-${t}`, histoire: `Pour la fête de l'école, ${qui} installe ${t * f} chaises en rangées de ${t} chaises.`, question: 'Combien de rangées y a-t-il ?', calcul: `${t * f} : ${t}`, bonne: String(f), cherche: `combien de fois ${t} dans ${t * f}.`, etapes: [`${t} × ${f} = ${t * f}, donc ${t * f} : ${t} = ${f}`], phrase: `${f} rangées.` });
    }
    if (type === 'trou') {
      // Divisions à trou : … : 8 = 7 (le dividende) ou 63 : … = 7 (le diviseur).
      if (rnd() < 0.5) return { type, sorte: 'dividende', id: `t1-${t}-${f}`, a: t * f, b: t, enonce: `Quel nombre manque ?${grand(`… : ${t} = ${f}`)}`, saisie: true, bonne: String(t * f) };
      return { type, sorte: 'diviseur', id: `t2-${t * f}-${f}`, a: t * f, b: t, enonce: `Quel nombre manque ?${grand(`${t * f} : … = ${f}`)}`, saisie: true, bonne: String(t), f };
    }
    if (type === 'produit') {
      const [a, b] = rnd() < 0.5 ? [t, f] : [f, t];
      return { type, id: `p-${a}x${b}`, a, b, enonce: `Calcule :${grand(`${a} × ${b}`)}`, saisie: true, bonne: String(a * b) };
    }
    if (type === 'manquant') {
      return { type, id: `m-${t}x${f}`, a: t, b: f, enonce: `Quel nombre manque ?${grand(`${t} × … = ${t * f}`)}`, saisie: true, bonne: String(f) };
    }
    if (type === 'division') {
      return { type, id: `d-${t * f}:${t}`, a: t * f, b: t, enonce: `Calcule :${grand(`${t * f} : ${t}`)}`, saisie: true, bonne: String(f) };
    }
    if (type === 'multiple') {
      // « 56 est-il un multiple de 8 ? » : oui ou non (la moitié des fois, un nombre voisin d'un multiple).
      const oui = rnd() < 0.5;
      const n = oui ? t * f : t * f + entre(rnd, 1, t - 1);
      return { type, id: `mu-${n}-${t}`, n, t, enonce: `${grand(String(n))}est-il un multiple de <b>${t}</b> ?`, choix: ['Oui', 'Non'], bonne: oui ? 'Oui' : 'Non' };
    }
    if (type === 'diviseur') {
      // « Quel nombre est un diviseur de 72 ? » parmi 4 nombres de 2 à 10.
      const n = t * f;
      const diviseurs = [2, 3, 4, 5, 6, 7, 8, 9, 10].filter((d) => n % d === 0 && d !== n);
      const non = [2, 3, 4, 5, 6, 7, 8, 9, 10].filter((d) => n % d !== 0);
      if (!diviseurs.length || non.length < 3) return null;
      const bonne = choisir(rnd, diviseurs);
      const choix = melanger([bonne, ...melanger([...non], rnd).slice(0, 3)].map(String), rnd);
      return { type, id: `dv-${n}-${bonne}`, n, enonce: `Quel nombre est un <b>diviseur</b> de ${grand(String(n))}<small>(il divise ${n} sans reste)</small> ?`, choix, bonne: String(bonne) };
    }
    // lien entre tables : 8 × 7 = 2 × (4 × 7) ; 9 × 6 = 10 × 6 − 6 ; 6 × 7 = 2 × (3 × 7)
    const sorte = choisir(rnd, ['double8', 'neuf', 'double6']);
    if (sorte === 'double8') {
      const g = entre(rnd, 3, 9);
      return { type, sorte, id: `l8-${g}`, g, enonce: `4 × ${g} = ${4 * g}. Combien font ${grand(`8 × ${g} ?`)}`, saisie: true, bonne: String(8 * g) };
    }
    if (sorte === 'neuf') {
      const g = entre(rnd, 3, 9);
      return { type, sorte, id: `l9-${g}`, g, enonce: `10 × ${g} = ${10 * g}. Combien font ${grand(`9 × ${g} ?`)}`, saisie: true, bonne: String(9 * g) };
    }
    const g = entre(rnd, 4, 9);
    return { type, sorte, id: `l6-${g}`, g, enonce: `3 × ${g} = ${3 * g}. Combien font ${grand(`6 × ${g} ?`)}`, saisie: true, bonne: String(6 * g) };
  });
}

export function estJuste(q, reponse) {
  if (q.choix) return reponse === q.bonne;
  return lireNombre(reponse) === Number(q.bonne);
}

const ligneTable = (t) => Array.from({ length: 10 }, (_, i) => t * (i + 1)).join(', ');

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'trou') return q.sorte === 'dividende'
    ? `<p>… : ${q.b} = ${q.a / q.b}, c'est chercher le nombre qui, partagé en ${q.b}, donne ${q.a / q.b}.</p><p>${q.b} × ${q.a / q.b} = <b>${q.a}</b>, donc ${q.a} : ${q.b} = ${q.a / q.b}.</p>`
    : `<p>${q.a} : … = ${q.a / q.b}, c'est chercher : ${q.a / q.b} × … = ${q.a}.</p><p>${q.a / q.b} × <b>${q.b}</b> = ${q.a}, donc ${q.a} : ${q.b} = ${q.a / q.b}.</p>`;
  if (q.type === 'produit') { const t = TABLES.includes(q.a) ? q.a : q.b; return `<p>La table de ${t}, c'est ${ligneTable(t)}.</p><p>${q.a} × ${q.b} = <b>${q.a * q.b}</b>${q.a !== q.b ? ` (et aussi ${q.b} × ${q.a} : l'ordre ne change rien).` : '.'}</p>`; }
  if (q.type === 'manquant') return `<p>Je cherche combien de fois ${q.a} il faut pour faire ${q.a * q.b}. La table de ${q.a}, c'est ${ligneTable(q.a)}.</p><p>${q.a} × <b>${q.b}</b> = ${q.a * q.b}.</p>`;
  if (q.type === 'division') return `<p>${q.a} : ${q.b}, c'est chercher : ${q.b} × … = ${q.a}.</p><p>${q.b} × ${q.bonne} = ${q.a}, donc ${q.a} : ${q.b} = <b>${q.bonne}</b>.</p>`;
  if (q.type === 'multiple') return `<p>Un multiple de ${q.t} est dans la table de ${q.t} (et au-delà). La table de ${q.t}, c'est ${ligneTable(q.t)}.</p><p>${q.n % q.t === 0 ? `${q.n} = ${q.t} × ${q.n / q.t} : <b>oui</b>.` : `${q.n} n'y est pas : ${q.t} × ${Math.floor(q.n / q.t)} = ${q.t * Math.floor(q.n / q.t)} et il reste ${q.n % q.t} : <b>non</b>.`}</p>`;
  if (q.type === 'diviseur') return `<p>Un diviseur de ${q.n} divise ${q.n} sans reste, et ${q.n} : ${q.bonne} = ${q.n / Number(q.bonne)}.</p><p>Entre 2 et 10, les diviseurs de ${q.n} sont ${((t) => (t.length > 1 ? `${t.slice(0, -1).join(', ')} et ${t[t.length - 1]}` : t[0]))([2, 3, 4, 5, 6, 7, 8, 9, 10].filter((d) => q.n % d === 0 && d !== q.n))}.</p>`;
  if (q.sorte === 'double8') return `<p>8, c'est le double de 4, donc 8 × ${q.g} = 2 × (4 × ${q.g}) = 2 × ${4 * q.g} = <b>${8 * q.g}</b>.</p>`;
  if (q.sorte === 'neuf') return `<p>9 fois, c'est 10 fois moins 1 fois, donc 9 × ${q.g} = (10 × ${q.g}) − ${q.g} = ${10 * q.g} − ${q.g} = <b>${9 * q.g}</b>.</p>`;
  return `<p>6, c'est le double de 3, donc 6 × ${q.g} = 2 × (3 × ${q.g}) = 2 × ${3 * q.g} = <b>${6 * q.g}</b>.</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'trou' ? `${q.a} : ${q.b} = ${q.a / q.b}.` : q.type === 'produit' ? `${q.a} × ${q.b} = ${q.a * q.b}.` : q.type === 'division' ? `${q.a} : ${q.b} = ${q.bonne}.` : '');
