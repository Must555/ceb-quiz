// P6 · Grandeurs et mesures · « Toutes les conversions (synthèse) »
// (référentiel FWB, 6e primaire, bloc 2.2, p. 99 : conversions de longueurs, masses, capacités, aires et volumes, avec ou
// sans abaque ; donner du sens aux préfixes ; écritures décimales : 20 kg d'engrais pour 400 m², soit 0,05 kg ou 50 g par
// m²). Mesures entières dans la plus petite unité (grandeurs6.js) ; décimaux jusqu'au millième.
import { entre, choisir, melanger, sansDoublon, grand, choisirType, lireNombre } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { U6, mesure6, nombreEn6, egalEn6, exp6, grandeur6 } from './grandeurs6.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Longueurs, masses, capacités', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Aires et volumes : 2 ou 3 chiffres par unité', emoji: '1f680' },
  { nom: 'Défi', detail: 'Toutes les grandeurs, nombres décimaux, problèmes', emoji: '1f3c6' },
];
const e = espacer;
const PAS = { longueur: 1, masse: 1, capacite: 1, aire: 2, volume: 3 }; // chiffres par unité dans l'abaque
const NOM = { longueur: 'une longueur', masse: 'une masse', capacite: 'une capacité', aire: 'une aire', volume: 'un volume' };
// Unités proposées par grandeur (sans les unités agraires, vues dans leur leçon).
const UN = { longueur: ['km', 'm', 'dm', 'cm', 'mm'], masse: ['kg', 'g', 'mg'], capacite: ['l', 'dl', 'cl', 'ml'], aire: ['km²', 'm²', 'dm²', 'cm²', 'mm²'], volume: ['m³', 'dm³', 'cm³', 'mm³'] };
const dec = (x) => (x.split(',')[1] ?? '').length;

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['convertir', 'convertir', 'sens', 'convertir', 'probleme'], ['convertir', 'chiffres', 'zeros', 'convertir', 'probleme'], ['convertir', 'zeros', 'parm2', 'probleme', 'convertir', 'chiffres']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'convertir') {
      const g = choisir(rnd, niveau === 0 ? ['longueur', 'masse', 'capacite'] : niveau === 1 ? ['aire', 'volume', 'longueur', 'aire'] : ['longueur', 'masse', 'capacite', 'aire', 'volume']);
      const [u1, u2] = melanger([...UN[g]], rnd).slice(0, 2), k = Math.max(exp6(u1), exp6(u2));
      // Une mesure « ronde » dans l'unité la plus grande : 2,5 ; 0,75 ; 12 ; 3,04…
      const n = choisir(rnd, niveau === 0 ? [entre(rnd, 2, 50) * 1000, entre(rnd, 11, 99) * 100, entre(rnd, 101, 999) * 10] : [entre(rnd, 2, 50) * 1000, entre(rnd, 11, 99) * 100, entre(rnd, 101, 999) * 10, entre(rnd, 1, 9) * 10]);
      const v = (n * 10 ** k) / 1000;
      if (!Number.isInteger(v) || v <= 0 || dec(nombreEn6(v, u1)) > 3 || dec(nombreEn6(v, u2)) > 3 || nombreEn6(v, u1).replace(/\D/g, '').length > 9 || nombreEn6(v, u2).replace(/\D/g, '').length > 9) return null;
      return { type, g, v, u1, u2, id: `c-${v}-${u1}-${u2}`, enonce: `Convertis :${grand(`${mesure6(v, u1)} = … ${u2}`)}`, saisie: true, bonne: nombreEn6(v, u2) };
    }
    if (type === 'chiffres') { // combien de chiffres (colonnes) par unité dans l'abaque ?
      const g = choisir(rnd, ['longueur', 'masse', 'aire', 'volume', 'capacite']);
      return { type, g, id: `k-${g}`, enonce: `Dans l'abaque, combien de colonnes faut-il pour chaque unité quand on convertit <b>${NOM[g]}</b> ?`, choix: ['1', '2', '3'], bonne: String(PAS[g]) };
    }
    if (type === 'zeros') { // 1 m² = … cm² ; 1 m³ = … cm³ ; 1 km = … m
      const [a, b] = choisir(rnd, [['m²', 'cm²'], ['m³', 'cm³'], ['dm³', 'mm³'], ['km²', 'm²'], ['m²', 'mm²'], ['km', 'cm'], ['kg', 'mg'], ['dm²', 'mm²'], ['m³', 'dm³']]);
      const v = 10 ** exp6(a);
      return { type, a, b, v, id: `z-${a}-${b}`, enonce: `Complète :${grand(`1 ${a} = … ${b}`)}`, saisie: true, bonne: nombreEn6(v, b) };
    }
    if (type === 'sens') { // plus petite unité → plus grand nombre
      const g = choisir(rnd, ['longueur', 'masse', 'capacite']), [u1, u2] = melanger([...UN[g]], rnd).slice(0, 2), n = entre(rnd, 2, 9);
      if (Math.abs(exp6(u1) - exp6(u2)) > 3) return null; /* au plus 3 rangs d'écart : millièmes au plus */
      const plus = exp6(u2) < exp6(u1);
      return situation({ id: `s-${u1}-${u2}-${n}`, question: `On convertit ${n} ${u1} en ${u2}. Le nombre devient-il plus grand ou plus petit ?`, choix: ['plus grand', 'plus petit'], bonne: plus ? 'plus grand' : 'plus petit', pourquoi: `${plus ? `Le ${u2} est plus petit que le ${u1} : il en faut plus` : `Le ${u2} est plus grand que le ${u1} : il en faut moins`}. ${mesure6(n * 10 ** exp6(u1), u1)} = ${mesure6(n * 10 ** exp6(u1), u2)}.` });
    }
    if (type === 'parm2') { // écritures décimales : 20 kg pour 400 m² → 0,05 kg ou 50 g par m²
      const [kg, m2] = choisir(rnd, [[20, 400], [10, 500], [5, 250], [15, 300], [12, 400], [8, 200], [30, 600]]), g = (kg * 1000) / m2;
      const enG = rnd() < 0.5;
      return { type, kg, m2, g, enG, id: `p-${kg}-${m2}-${enG}`, enonce: `Un sac de <b>${kg} kg</b> d'engrais suffit pour <b>${m2} m²</b> de pelouse. Combien faut-il d'engrais <b>par m²</b>, en ${enG ? 'grammes' : 'kilogrammes'} ?`, saisie: true, bonne: enG ? String(g) : nombreEn6(g * 1000, 'kg') };
    }
    return pb(rnd);
  });
}

function pb(rnd) {
  const qui = prenom(rnd), s = choisir(rnd, ['corde', 'confiture', 'carrelage']);
  if (s === 'corde') {
    const m = entre(rnd, 3, 9), cm = choisir(rnd, [25, 40, 50, 75]);
    if ((m * 100) % cm) return null;
    return probleme({ id: `pb-c-${m}-${cm}`, histoire: `${qui} coupe une corde de ${m} m en morceaux de ${cm} cm.`, question: 'Combien de morceaux obtient-' + il(qui) + ' ?', calcul: `(${m} × 100) : ${cm}`, implicites: [100], bonne: String((m * 100) / cm), cherche: 'la longueur en cm (1 m = 100 cm), puis le nombre de morceaux.', etapes: [`${m} m = ${m * 100} cm`, `${m * 100} : ${cm} = ${(m * 100) / cm}`], phrase: `${qui} obtient ${(m * 100) / cm} morceaux.` });
  }
  if (s === 'confiture') {
    const kg = choisir(rnd, [2, 3, 4, 5]), p = choisir(rnd, [250, 400, 500]);
    if ((kg * 1000) % p) return null;
    return probleme({ id: `pb-j-${kg}-${p}`, histoire: `La grand-mère de ${qui} fait ${kg} kg de confiture. Elle la verse dans des pots de ${p} g.`, question: 'Combien de pots remplit-elle ?', calcul: `(${kg} × 1 000) : ${p}`, implicites: [1000], bonne: String((kg * 1000) / p), cherche: 'la masse en g (1 kg = 1 000 g), puis le nombre de pots.', etapes: [`${kg} kg = ${e(kg * 1000)} g`, `${e(kg * 1000)} : ${p} = ${(kg * 1000) / p}`], phrase: `Elle remplit ${(kg * 1000) / p} pots.` });
  }
  const m2 = choisir(rnd, [2, 3, 4, 6]), c = choisir(rnd, [400, 625, 100]); // carreaux de 20, 25, 10 cm de côté
  return probleme({ id: `pb-k-${m2}-${c}`, histoire: `Un carreau mesure ${c} cm². On veut carreler ${m2} m² de mur dans la salle de bain de ${qui}.`, question: 'Combien de carreaux faut-il ?', calcul: `(${m2} × 10 000) : ${c}`, implicites: [10000], bonne: e((m2 * 10000) / c), cherche: 'l\'aire du mur en cm² (1 m² = 10 000 cm²), puis le nombre de carreaux.', etapes: [`${m2} m² = ${e(m2 * 10000)} cm²`, `${e(m2 * 10000)} : ${c} = ${e((m2 * 10000) / c)}`], phrase: `Il faut ${e((m2 * 10000) / c)} carreaux.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'convertir') return egalEn6(r, q.v, q.u2);
  if (q.type === 'zeros') return egalEn6(r, q.v, q.b);
  return lireNombre(String(r ?? '').replace(/\s*[a-zé]+\.?$/i, ''), 3) === lireNombre(q.bonne, 3);
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'chiffres') return `<p>Longueurs, masses, capacités : × 10 d'une unité à l'autre (1 colonne). Aires : × 100 (2 colonnes). Volumes : × 1 000 (3 colonnes). Pour ${NOM[q.g]} : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'zeros') return `<p>${PAS[grandeur6(q.a)] > 1 ? `Pour ${grandeur6(q.a) === 'aire' ? 'les aires' : 'les volumes'}, chaque unité vaut ${PAS[grandeur6(q.a)] === 2 ? '100' : '1 000'} fois la suivante. ` : ''}1 ${q.a} = <b>${mesure6(q.v, q.b)}</b>.</p>`;
  if (q.type === 'parm2') return `<p>${q.kg} kg = ${e(q.kg * 1000)} g ; ${e(q.kg * 1000)} : ${q.m2} = ${q.g} g par m², soit ${nombreEn6(q.g * 1000, 'kg')} kg par m². Réponse : <b>${q.bonne}</b>.</p>`;
  const k1 = exp6(q.u1), k2 = exp6(q.u2), f = 10 ** Math.abs(k1 - k2);
  return `<p>Pour ${NOM[q.g]}, ${PAS[q.g]} chiffre${PAS[q.g] > 1 ? 's' : ''} par unité dans l'abaque. 1 ${k1 > k2 ? q.u1 : q.u2} = ${e(f)} ${k1 > k2 ? q.u2 : q.u1}, donc ${k1 > k2 ? `je multiplie par ${e(f)}` : `je divise par ${e(f)}`} : ${mesure6(q.v, q.u1)} = <b>${mesure6(q.v, q.u2)}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
