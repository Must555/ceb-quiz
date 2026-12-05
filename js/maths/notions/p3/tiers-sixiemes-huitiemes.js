// P3 · Grandeurs et mesures · « Tiers, sixièmes, huitièmes : numérateur et dénominateur »
// (référentiel FWB, 3e primaire, bloc 2.4, p. 56 : grandeurs fractionnées plus petites que l'unité ou égales — demis,
// quarts, huitièmes, tiers, sixièmes ; numérateur, dénominateur ; fractionner des objets ou des mesures (1 m, 1 l, 1 kg) ;
// recomposer l'unité ; représenter et reconnaitre ; problèmes).
import { entre, choisir, melanger, sansDoublon, choisirType, lireNombre } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { barreFraction, disqueFraction } from '../../dessins-p4.js';
import { partage } from '../../dessins-mesures.js';
import { frac, lireFraction } from '../p4/grandeurs.js';
import { dessin, situation } from './commun.js';
import { espacer } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Quelle fraction est coloriée ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Numérateur, dénominateur, l\'unité', emoji: '1f680' },
  { nom: 'Défi', detail: 'La fraction d\'une mesure, comparer', emoji: '1f3c6' },
];
const DEN = [2, 3, 4, 6, 8];
const NOM = { 2: ['demi', 'demis'], 3: ['tiers', 'tiers'], 4: ['quart', 'quarts'], 6: ['sixième', 'sixièmes'], 8: ['huitième', 'huitièmes'] };
const lit = (k, n) => `${k === 1 ? 'un' : k} ${NOM[n][k > 1 ? 1 : 0]}`;
// Fractions d'une mesure : [fraction, mesure, unité, résultat, unité du résultat] (résultats entiers seulement).
const MESURES = [[1, 2, '1 m', 50, 'cm', 100], [1, 4, '1 m', 25, 'cm', 100], [3, 4, '1 m', 75, 'cm', 100], [1, 2, '1 l', 50, 'cl', 100], [1, 4, '1 l', 25, 'cl', 100], [3, 4, '1 l', 75, 'cl', 100], [1, 2, '1 kg', 500, 'g', 1000], [1, 4, '1 kg', 250, 'g', 1000], [3, 4, '1 kg', 750, 'g', 1000], [1, 2, '1 h', 30, 'min', 60], [1, 4, '1 h', 15, 'min', 60]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['lire', 'lire', 'lire', 'egales', 'probleme'], ['mots', 'unite', 'lire', 'reste', 'probleme'], ['mesure', 'mesure', 'comparer', 'reste', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'lire') {
      const n = choisir(rnd, niveau ? DEN : [2, 3, 4]), k = rnd() < 0.15 ? n : entre(rnd, 1, n - 1), forme = choisir(rnd, ['disque', 'barre']);
      const voisin = DEN[DEN.indexOf(n) + (n < 8 ? 1 : -1)], autres = k === n ? [`${n - 1}/${n}`, `1/${n}`] : [`${n}/${k}`, n - k !== k ? `${n - k}/${n}` : null, k <= voisin ? `${k}/${voisin}` : null].filter(Boolean);
      return { type, n, k, id: `li-${n}-${k}-${forme}`, enonce: `Quelle fraction est coloriée ?${dessin(forme === 'disque' ? disqueFraction(n, k) : barreFraction(n, k))}`, choix: melanger([`${k}/${n}`, ...melanger([...new Set(autres)], rnd).slice(0, 2)], rnd), bonne: `${k}/${n}`, frac: true };
    }
    if (type === 'egales') {
      const n = choisir(rnd, [2, 3, 4]), egales = rnd() < 0.5, f = choisir(rnd, ['disque', 'rectangle']);
      return situation({ id: `eg-${n}-${egales}-${f}`, histoire: '', question: `Chaque part est-elle ${{ 2: 'une moitié', 3: 'un tiers', 4: 'un quart' }[n]} du gâteau ?${dessin(partage(f, n, [], { egales }))}`, choix: ['Oui', 'Non'], bonne: egales ? 'Oui' : 'Non', pourquoi: egales ? `Les ${n} parts sont égales : ce sont des ${NOM[n][1]}.` : `Les parts ne sont pas égales : ce ne sont pas des ${NOM[n][1]}.` });
    }
    if (type === 'mots') {
      const n = choisir(rnd, DEN), k = entre(rnd, 1, n - 1), quel = choisir(rnd, ['numérateur', 'dénominateur']);
      return { type, n, k, quel, id: `mo-${n}-${k}-${quel}`, enonce: `Dans ${frac(k, n)}, quel est le <b>${quel}</b> ?`, saisie: true, bonne: String(quel === 'numérateur' ? k : n) };
    }
    if (type === 'unite') {
      const n = choisir(rnd, DEN);
      return { type, n, id: `un-${n}`, enonce: `Combien de <b>${NOM[n][1]}</b> faut-il pour faire l'unité entière ?`, saisie: true, bonne: String(n) };
    }
    if (type === 'reste') {
      const n = choisir(rnd, [3, 4, 6, 8]), k = entre(rnd, 1, n - 1);
      return { type, n, k, id: `re-${n}-${k}`, enonce: `J'ai ${frac(k, n)} d'une barre.${dessin(barreFraction(n, k))}<b>Quelle fraction manque-t-il pour avoir la barre entière ?</b>`, saisie: true, bonne: `${n - k}/${n}`, frac: true };
    }
    if (type === 'mesure') {
      const [k, n, m, r, u] = choisir(rnd, MESURES);
      return { type, k, n, m, r, u, id: `me-${k}-${n}-${m}`, enonce: `Complète :<span class="grand">${frac(k, n)} de ${m} = … ${u}</span>`, saisie: true, bonne: String(r) };
    }
    if (type === 'comparer') {
      const [a, b] = melanger([...DEN], rnd).slice(0, 2);
      return { type, a, b, id: `co-${a}-${b}`, enonce: `Une même tarte. <b>Quelle part est la plus grande ?</b>`, choix: [`1/${a}`, `1/${b}`], bonne: `1/${Math.min(a, b)}` };
    }
    const qui = prenom(rnd), n = choisir(rnd, niveau ? [6, 8] : [4, 6, 8]), k = entre(rnd, 1, n - 2);
    return probleme({ id: `pb-${n}-${k}`, histoire: `Une tarte est coupée en ${n} parts égales. ${qui} et ses amis en mangent ${k}.`, question: 'Combien de parts reste-t-il ?', calcul: `${n} − ${k}`, bonne: String(n - k), cherche: `les parts qui restent ; il reste ${n - k}/${n} de la tarte.`, etapes: [`${n} − ${k} = ${n - k}`, `Il reste ${n - k} parts sur ${n} : ${n - k}/${n} de la tarte`], phrase: `Il reste ${n - k} parts, c'est-à-dire ${n - k}/${n} de la tarte.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.frac) { const f = lireFraction(r); return !!f && `${f[0]}/${f[1]}` === q.bonne; }
  const v = lireNombre(String(r ?? '').trim().replace(/\s*(cm|cl|g|min|parts?|unités|tiers|demis|quarts|sixièmes|huitièmes)\.?$/i, ''));
  return v !== null && v === Number(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'lire') return `<p>L'unité est coupée en <b>${q.n}</b> parts égales (le dénominateur) ; <b>${q.k}</b> part${q.k > 1 ? 's sont coloriées' : ' est coloriée'} (le numérateur) : <b>${q.k}/${q.n}</b>, ${lit(q.k, q.n)}.</p>`;
  if (q.type === 'mots') return `<p>Le <b>dénominateur</b> (en bas, ${q.n}) dit en combien de parts on coupe ; le <b>numérateur</b> (en haut, ${q.k}) dit combien on en prend. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'unite') return `<p>L'unité coupée en ${q.n} parts égales : il faut les ${q.n} parts. ${q.n}/${q.n} = 1. Réponse : <b>${q.n}</b>.</p>`;
  if (q.type === 'reste') return `<p>La barre entière, c'est ${q.n}/${q.n}. J'en ai ${q.k}/${q.n} : il manque ${q.n} − ${q.k} = ${q.n - q.k} parts, donc <b>${q.n - q.k}/${q.n}</b>.</p>`;
  if (q.type === 'mesure') { const tot = MESURES.find((x) => x[0] === q.k && x[1] === q.n && x[2] === q.m)[5]; return `<p>${q.m} = ${espacer(tot)} ${q.u}. Je partage en ${q.n}, et ${espacer(tot)} : ${q.n} = ${tot / q.n}${q.k > 1 ? `. J'en prends ${q.k}, et ${tot / q.n} × ${q.k} = ${q.r}` : ''}. Réponse : <b>${q.r} ${q.u}</b>.</p>`; }
  return `<p>Plus on coupe la tarte en parts, plus les parts sont petites. 1/${q.a} et 1/${q.b} : la plus grande part est <b>${q.bonne}</b> (la tarte est coupée en moins de parts).</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
