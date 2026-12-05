// P4 · Grandeurs et mesures · « Années, décennies, siècles »
// (référentiel FWB, 4e primaire, blocs 2.1-2.2, p. 67-68 : année, décennie, siècle ; 1 an = 365 ou 366 jours,
// 1 décennie = 10 ans, 1 siècle = 100 ans ; temps instantané et durée ; durées de la vie courante).
import { entre, choisir, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { espacer } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Décennies et siècles en années', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Âges et durées, date ou durée ?', emoji: '1f680' },
  { nom: 'Défi', detail: 'Le siècle d\'une date, jours et années', emoji: '1f3c6' },
];
const ACTUEL = new Date().getFullYear(); // l'année en cours (le site sert encore en 2027)
// Chiffres romains : « XVIII », « XVIIIe » → 18.
function romain(r) {
  const t = String(r ?? '').trim().toUpperCase().replace(/(E|ÈME|EME)$/, '');
  if (!/^[IVXL]+$/.test(t)) return null;
  const V = { I: 1, V: 5, X: 10, L: 50 };
  return [...t].reduce((s, c, i, a) => s + (V[c] < (V[a[i + 1]] ?? 0) ? -V[c] : V[c]), 0);
}
const siecle = (an) => Math.ceil(an / 100);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['conv', 'conv', 'conv', 'probleme'], ['conv-inv', 'age', 'date-duree', 'probleme'], ['siecle', 'jours', 'conv-inv', 'date-duree', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'conv') {
      const [n, u, f] = choisir(rnd, [[entre(rnd, 2, 9), 'décennies', 10], [entre(rnd, 2, 9), 'siècles', 100], [1, 'siècle', 100], [1, 'décennie', 10], [entre(rnd, 2, 4), 'décennies et 5 ans', 10]]);
      const bonne = u === 'décennies et 5 ans' ? n * 10 + 5 : n * f;
      return { type, n, u, id: `c-${n}-${u}`, enonce: `Complète :${grand(`${n} ${u} = … ans`)}`, saisie: true, bonne: String(bonne) };
    }
    if (type === 'conv-inv') {
      const [k, u, f] = choisir(rnd, [[entre(rnd, 2, 9), 'décennies', 10], [entre(rnd, 2, 9), 'siècles', 100], [entre(rnd, 11, 30), 'décennies', 10]]);
      return { type, k, u, f, id: `ci-${k}-${u}`, enonce: `Complète :${grand(`${espacer(k * f)} ans = … ${u}`)}`, saisie: true, bonne: String(k) };
    }
    if (type === 'age') {
      // Une année vraisemblable pour chaque chose.
      const [quoi, de, a] = choisir(rnd, [['La maison de mes grands-parents a été construite', 1930, 1975], ['Mon école a été ouverte', 1950, 2010], ['Le pont du village a été bâti', 1900, 1990], ['Le vieux chêne du parc a été planté', 1850, 1940]]), ne = entre(rnd, de, a);
      return { type, ne, id: `a-${ne}-${quoi}`, enonce: `${quoi} en ${ne}. Nous sommes en ${ACTUEL}. Quel âge a-t-${/maison|école/.test(quoi) ? 'elle' : 'il'} ?`, saisie: true, bonne: String(ACTUEL - ne) };
    }
    if (type === 'date-duree') {
      const [phrase, rep] = choisir(rnd, [['Je suis né(e) en 2016.', 'une date'], ['La garantie de mon vélo est de 2 ans.', 'une durée'], ['Les soldes durent 4 semaines.', 'une durée'], ['À consommer avant le 15 mars.', 'une date'], ['Le colis met 3 jours pour arriver.', 'une durée'], ['La fête de l\'école a lieu le 20 juin.', 'une date'], ['J\'ai 10 ans.', 'une durée'], ['La tour a été construite en 1889.', 'une date']]);
      return { type, phrase, id: `dd-${phrase}`, enonce: `« ${phrase} » Est-ce une date (un moment) ou une durée (un temps qui passe) ?`, choix: ['une date', 'une durée'], bonne: rep };
    }
    if (type === 'siecle') {
      const an = choisir(rnd, [entre(rnd, 1501, 2099), choisir(rnd, [1800, 1900, 2000, 1901, 2001])]);
      return { type, an, id: `s-${an}`, enonce: `En quel siècle est l'année ${grand(`${an} ?`)}(Écris le numéro du siècle : par exemple 12 pour le 12<sup>e</sup> siècle.)`, consigneVoix: `En quel siècle est l'année ${an} ? Écris le numéro du siècle.`, saisie: true, bonne: String(siecle(an)) };
    }
    if (type === 'jours') {
      const [txt, rep] = choisir(rnd, [['1 an (pas bissextile) = … jours', 365], ['1 année bissextile = … jours', 366], ['2 ans (sans année bissextile) = … jours', 730], ['1 an = … mois', 12], ['1 semaine = … jours', 7]]);
      return { type, txt, id: `j-${txt}`, enonce: `Complète :${grand(txt)}`, saisie: true, bonne: String(rep) };
    }
    const qui = prenom(rnd);
    if (rnd() < 0.5) {
      const n = ACTUEL - entre(rnd, 8, 12);
      return probleme({ id: `pb-n-${n}`, histoire: `${qui} est né${il(qui) === 'elle' ? 'e' : ''} en ${n}. Nous sommes en ${ACTUEL}.`, question: `Quel âge ${qui} a-t-${il(qui)} cette année ?`, calcul: `${ACTUEL} − ${n}`, bonne: String(ACTUEL - n), cherche: `le temps passé de ${n} à ${ACTUEL}.`, etapes: [`${ACTUEL} − ${n} = ${ACTUEL - n}`], phrase: `${qui} a ${ACTUEL - n} ans cette année.` });
    }
    const g = entre(rnd, 2, 5), a = ACTUEL - entre(rnd, 0, 4);
    return probleme({ id: `pb-g-${g}-${a}`, histoire: `Une machine à laver achetée en ${a} a une garantie de ${g} ans.`, question: 'Jusqu\'en quelle année est-elle garantie ?', calcul: `${a} + ${g}`, bonne: String(a + g), cherche: `l'année ${g} ans après ${a}.`, etapes: [`${a} + ${g} = ${a + g}`], phrase: `Elle est garantie jusqu'en ${a + g}.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'siecle' && romain(r) !== null) return romain(r) === Number(q.bonne);
  return lireNombre(String(r ?? '').replace(/^(\d+)\s*(e|ème|eme)$/i, '$1')) === Number(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'conv') return `<p>1 décennie = 10 ans ; 1 siècle = 100 ans. ${q.n} ${q.u} = <b>${q.bonne} ans</b>.</p>`;
  if (q.type === 'conv-inv') return `<p>1 ${q.u === 'siècles' ? 'siècle = 100' : 'décennie = 10'} ans, donc ${espacer(q.k * q.f)} : ${q.f} = <b>${q.k}</b>.</p>`;
  if (q.type === 'age') return `<p>De ${q.ne} à ${ACTUEL}, il s'est passé ${ACTUEL} − ${q.ne} = <b>${ACTUEL - q.ne} ans</b>.</p>`;
  if (q.type === 'date-duree') return `<p>${q.bonne === 'une date' ? 'La phrase dit <b>quand</b> : c\'est une date.' : 'La phrase dit <b>combien de temps</b> : c\'est une durée.'}</p>`;
  if (q.type === 'siecle') return `<p>Le ${siecle(q.an)}<sup>e</sup> siècle va de ${(siecle(q.an) - 1) * 100 + 1} à ${siecle(q.an) * 100}. ${q.an % 100 === 0 ? `L'année ${q.an} est la <b>dernière</b> du ${siecle(q.an)}<sup>e</sup> siècle.` : `${q.an} est donc au <b>${siecle(q.an)}<sup>e</sup></b> siècle.`}</p>`;
  const J = { '2 ans': '1 an = 365 jours, donc 2 ans = 2 × 365 = 730 jours.', '1 semaine': '1 semaine = 7 jours, du lundi au dimanche.', '1 année bissextile': 'Une année bissextile a un jour de plus, le 29 février : 365 + 1 = 366 jours.', '1 an = …': '1 an = 12 mois, de janvier à décembre.', '1 an (pas': '1 an = 365 jours (366 dans une année bissextile).' };
  const k = Object.keys(J).find((x) => (q.txt ?? '').startsWith(x));
  return `<p>${k ? J[k] : ''} Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
