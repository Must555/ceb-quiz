// P3 · Grandeurs et mesures · « Fractions égales ; ranger des fractions »
// (référentiel FWB, 3e primaire, bloc 2.4, p. 56 : établir l'équivalence de fractionnements et la traduire par une égalité ;
// ordonner des grandeurs fractionnées de même dénominateur ; problèmes avec des fractions ou des pourcentages en contexte).
import { entre, choisir, melanger, sansDoublon, choisirType, lireNombre } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { barreFraction } from '../../dessins-p4.js';
import { frac } from '../p4/grandeurs.js';
import { dessin, situation } from './commun.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: '1/2 = 2/4 = 4/8 avec des barres', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Égales ou pas ? Ranger', emoji: '1f680' },
  { nom: 'Défi', detail: '1/3 = 2/6, 50 %, 25 %, problèmes', emoji: '1f3c6' },
];
// Égalités de P3 : [a, b, c, d] avec a/b = c/d (dénominateurs 2, 3, 4, 6, 8).
const EGAL = [[1, 2, 2, 4], [1, 2, 4, 8], [2, 4, 4, 8], [1, 4, 2, 8], [3, 4, 6, 8], [1, 3, 2, 6], [2, 3, 4, 6], [1, 2, 3, 6], [3, 6, 4, 8]];
const PAS_EGAL = [[1, 2, 1, 4], [2, 4, 2, 8], [1, 3, 1, 6], [1, 3, 3, 6], [2, 3, 2, 6], [3, 4, 3, 8], [1, 4, 1, 8]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['egal', 'egal', 'barres', 'probleme'], ['egal', 'vrai', 'ranger', 'plusgrand', 'probleme'], ['egal', 'vrai', 'pourcent', 'ranger', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'egal' || type === 'barres') {
      const e = choisir(rnd, niveau === 2 ? EGAL : EGAL.filter((x) => x[1] % 3 && x[3] % 3)), [a, b, c, d] = rnd() < 0.5 ? e : [e[2], e[3], e[0], e[1]];
      if (type === 'barres') return { type, a, b, c, d, id: `ba-${a}-${b}-${d}`, enonce: `Les deux barres sont pareilles. Complète :${dessin(`<span class="ex-lot">${barreFraction(b, a)}${barreFraction(d, c)}</span>`)}<span class="grand">${frac(a, b)} = ${frac('…', d)}</span>`, saisie: true, bonne: String(c) };
      return { type, a, b, c, d, id: `eg-${a}-${b}-${d}`, enonce: `Complète :<span class="grand">${frac(a, b)} = ${frac('…', d)}</span>`, saisie: true, bonne: String(c) };
    }
    if (type === 'vrai') {
      const oui = rnd() < 0.5, [a, b, c, d] = choisir(rnd, oui ? EGAL : PAS_EGAL);
      return { type, a, b, c, d, oui, id: `vr-${a}-${b}-${c}-${d}`, enonce: `Est-ce vrai ?<span class="grand">${frac(a, b)} = ${frac(c, d)}</span>`, choix: ['Oui', 'Non'], bonne: oui ? 'Oui' : 'Non' };
    }
    if (type === 'ranger' || type === 'plusgrand') {
      const n = choisir(rnd, [4, 6, 8]), ks = melanger(Array.from({ length: n - 1 }, (_, i) => i + 1), rnd).slice(0, 3);
      if (type === 'plusgrand') { const m = Math.max(...ks); return { type, n, ks, id: `pg-${n}-${ks.join('')}`, enonce: `Quelle est la plus grande fraction ?`, choix: ks.map((k) => `${k}/${n}`), bonne: `${m}/${n}` }; }
      const ordre = [...ks].sort((x, y) => x - y), bon = ordre.map((k) => `${k}/${n}`).join(' < ');
      const faux = [[...ordre].reverse().map((k) => `${k}/${n}`).join(' < '), [ordre[1], ordre[0], ordre[2]].map((k) => `${k}/${n}`).join(' < ')];
      return { type, n, ks, id: `ra-${n}-${ordre.join('')}`, enonce: `Range du plus petit au plus grand : ${ks.map((k) => frac(k, n)).join(' ; ')}`, choix: melanger([bon, ...faux], rnd), bonne: bon };
    }
    if (type === 'pourcent') {
      const [p, k] = choisir(rnd, [[50, 2], [25, 4]]), v = k * entre(rnd, 2, 25), art = choisir(rnd, ['un jeu', 'un pull', 'un ballon', 'une lampe']);
      if (v > 100) return null;
      return { type, p, k, v, id: `pc-${p}-${v}`, enonce: `${art[0].toUpperCase() + art.slice(1)} coute <b>${v} €</b>. Il y a une réduction de <b>${p} %</b>. <b>De combien d'euros est la réduction ?</b>`, saisie: true, bonne: String(v / k) };
    }
    const qui = prenom(rnd), s = choisir(rnd, ['pizza', 'ruban']);
    if (s === 'pizza') {
      const oui = rnd() < 0.6, [a, b, c, d] = choisir(rnd, (oui ? EGAL : PAS_EGAL).filter((x) => x[0] < x[1] && x[2] < x[3]));
      return situation({ id: `pb-z-${a}-${b}-${c}-${d}`, histoire: `${qui} mange ${a}/${b} d'une pizza. Sa sœur mange ${c}/${d} d'une pizza pareille.`, question: 'Ont-ils mangé autant de pizza ?'.replace('ils', il(qui) === 'elle' ? 'elles' : 'ils'), choix: ['Oui', 'Non'], bonne: oui ? 'Oui' : 'Non', pourquoi: oui ? `${a}/${b} = ${c}/${d} : c'est la même part de pizza.` : `${a}/${b} et ${c}/${d} ne sont pas égales : ce n'est pas la même part.` });
    }
    const n = choisir(rnd, [4, 8]), k = entre(rnd, 1, n - 1), m = choisir(rnd, [8, 16, 24, 40].filter((x) => x % n === 0));
    return probleme({ id: `pb-r-${n}-${k}-${m}`, histoire: `${qui} coupe un ruban de ${m} cm en ${n} morceaux égaux. ${il(qui) === 'elle' ? 'Elle' : 'Il'} en garde ${k}.`, question: 'Combien de centimètres de ruban garde-t-' + il(qui) + ' ?', calcul: `${m} : ${n} × ${k}`, bonne: String((m / n) * k), cherche: `${k}/${n} du ruban.`, etapes: [`Un morceau mesure ${m} : ${n} = ${m / n} cm.`, `${k} morceau${k > 1 ? 'x mesurent' : ' mesure'} ${m / n} × ${k} = ${(m / n) * k} cm.`], phrase: `${qui} garde ${(m / n) * k} cm de ruban.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  const v = lireNombre(String(r ?? '').trim().replace(/\s*(€|euros?|cm|unités)\.?$/i, ''));
  return v !== null && v === Number(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'egal' || q.type === 'barres') {
    const k = q.d / q.b;
    if (!Number.isInteger(k) && !Number.isInteger(1 / k)) { const g = (x, y) => (y ? g(y, x % y) : x), m = g(q.a, q.b); return `<p>Je passe par la fraction la plus simple : ${q.a}/${q.b} = ${q.a / m}/${q.b / m} (je regroupe les parts par ${m}). Et ${q.a / m}/${q.b / m} = <b>${q.c}</b>/${q.d} (je coupe chaque part en ${q.d / (q.b / m)}). Donc ${q.a}/${q.b} = ${q.c}/${q.d}.</p>`; }
    return k >= 1 ? `<p>${q.b} × ${k} = ${q.d} : je coupe chaque part en ${k}. Il y a ${k} fois plus de parts : ${q.a} × ${k} = <b>${q.c}</b>. ${q.a}/${q.b} = ${q.c}/${q.d}.</p>` : `<p>Je regroupe les parts par ${q.b / q.d} (le contraire de couper chaque part en ${q.b / q.d}). J'ai ${q.b / q.d} fois moins de parts, et ${q.a} : ${q.b / q.d} = <b>${q.c}</b>. ${q.a}/${q.b} = ${q.c}/${q.d}.</p>`;
  }
  if (q.type === 'vrai') return q.oui ? `<p>Oui : les deux fractions recouvrent la même part (${q.a}/${q.b} = ${q.c}/${q.d}).</p>` : `<p>Non : ${q.a} part${q.a > 1 ? 's' : ''} sur ${q.b} et ${q.c} part${q.c > 1 ? 's' : ''} sur ${q.d}, ce n'est pas la même part.${q.a === q.c ? ' Même numérateur ne veut pas dire même fraction.' : Number.isInteger(q.d / q.b) ? ` (${q.a}/${q.b} = ${q.a * (q.d / q.b)}/${q.d}, pas ${q.c}/${q.d}.)` : ''}</p>`;
  if (q.type === 'plusgrand' || q.type === 'ranger') return `<p>Même dénominateur (${q.n}) : les parts ont la même taille ; je compare les numérateurs. ${q.type === 'ranger' ? `<b>${q.bonne}</b>` : `La plus grande : <b>${q.bonne}</b>`}.</p>`;
  return `<p>${q.p} %, c'est ${q.p === 50 ? 'la moitié' : q.p === 25 ? 'le quart' : 'le tout'}. La réduction, c'est ce qu'on ne paie pas. Je calcule ${q.v} : ${q.k} = <b>${q.v / q.k} €</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
