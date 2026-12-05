// P6 · Grandeurs et mesures · « Durées de plus d'une heure ; l'horaire d'une journée »
// (référentiel FWB, 6e primaire, bloc 2.2, p. 98-99 : représenter une durée supérieure à une heure ; trouver une heure de
// début ou de fin ; établir l'horaire d'une journée, repas, pauses et déplacements compris). Heures et durées en minutes.
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { hm, lireHeure, lireDuree, duree } from './grandeurs6.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Heures et minutes rondes, min ↔ h', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Durées par bonds, heure de début ou de fin', emoji: '1f680' },
  { nom: 'Défi', detail: "L'horaire d'une journée, problèmes", emoji: '1f3c6' },
];
// Par bonds : jusqu'à l'heure pile, les heures entières, puis les minutes.
function bonds(t1, t2) {
  const out = [];
  let t = t1;
  if (t % 60) { const p = Math.min(t2, Math.ceil(t / 60) * 60); out.push(`${hm(t)} → ${hm(p)} : ${duree(p - t)}`); t = p; }
  const h = Math.floor((t2 - t) / 60);
  if (h) { out.push(`${hm(t)} → ${hm(t + 60 * h)} : ${h} h`); t += 60 * h; }
  if (t2 > t) out.push(`${hm(t)} → ${hm(t2)} : ${duree(t2 - t)}`);
  return out;
}
// [activité, verbe du début, verbe de la fin, durée la plus longue vraisemblable (min), heure de début la plus tôt]
const ACT = [['le film', 'commence', 'finit', 170, 10], ['le match', 'commence', 'finit', 120, 9], ['la visite du musée', 'commence', 'finit', 180, 10], ['le train', 'part', 'arrive', 300, 6], ['la randonnée', 'commence', 'finit', 300, 8]];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['duree', 'minutes', 'fin', 'minutes', 'duree'], ['duree', 'fin', 'debut', 'minutes', 'horaire'], ['horaire', 'duree', 'debut', 'fin', 'piege', 'horaire']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), pas = niveau === 0 ? 15 : 5;
    const [act, v1, v2, dmax, tot] = choisir(rnd, ACT);
    const t1 = 60 * entre(rnd, tot, 16) + pas * entre(rnd, 0, 60 / pas - 1), d = pas * entre(rnd, Math.ceil(65 / pas), Math.floor(Math.min(dmax, niveau ? 300 : 180) / pas)), t2 = t1 + d;
    if (t2 > 22 * 60) return null;
    if (type === 'duree') return { type, t1, t2, d, id: `d-${t1}-${t2}`, enonce: `${act[0].toUpperCase() + act.slice(1)} ${v1} à <b>${hm(t1)}</b> et ${v2} à <b>${hm(t2)}</b>. <b>${act === 'le train' ? 'Combien de temps dure le trajet' : `Combien de temps dure-t-${act.startsWith('la') ? 'elle' : 'il'}`} ?</b>`, saisie: true, bonne: duree(d) };
    if (type === 'fin') return { type, t1, t2, d, id: `f-${t1}-${d}`, enonce: `${act[0].toUpperCase() + act.slice(1)} ${v1} à <b>${hm(t1)}</b> et ${act === 'le train' ? 'le trajet dure' : 'dure'} <b>${duree(d)}</b>. <b>À quelle heure ${act === 'le train' ? 'arrive-t-il' : `finit-${act.startsWith('la') ? 'elle' : 'il'}`} ?</b>`, saisie: true, bonne: hm(t2) };
    if (type === 'debut') return { type, t1, t2, d, id: `b-${t2}-${d}`, enonce: `${act === 'le train' ? 'Le trajet dure' : `${act[0].toUpperCase() + act.slice(1)} dure`} <b>${duree(d)}</b> et ${act === 'le train' ? 'le train ' : ''}${v2} à <b>${hm(t2)}</b>. <b>À quelle heure ${act === 'le train' ? 'part-il' : `commence-t-${act.startsWith('la') ? 'elle' : 'il'}`} ?</b>`, saisie: true, bonne: hm(t1) };
    if (type === 'minutes') {
      const m = pas * entre(rnd, Math.ceil(65 / pas), Math.floor(300 / pas)), versMin = rnd() < 0.5;
      if (versMin) return { type, m, versMin, id: `m-${m}-1`, enonce: `Combien de minutes y a-t-il dans ${grand(`${duree(m)} ?`)}`, saisie: true, bonne: String(m) };
      const h = Math.floor(m / 60), r = m % 60, choix = [...new Set([duree(m), `${Math.floor(m / 100)} h ${String(m % 100).padStart(2, '0')} min`, duree(m + 60)])];
      if (choix.length < 3) return null;
      return { type, m, versMin, h, r, id: `m-${m}-0`, enonce: `${grand(`${m} min = …`)}`, choix: melanger(choix, rnd), bonne: duree(m) };
    }
    if (type === 'piege') { // la soustraction « en colonnes » : 12 h 15 − 10 h 45 ≠ 1 h 70
      const a = 60 * entre(rnd, 8, 15) + choisir(rnd, [40, 45, 50]), b = a + 60 * entre(rnd, 1, 2) + choisir(rnd, [-25, -20, -30]);
      const dd = b - a, faux = `${Math.floor(b / 60) - Math.floor(a / 60) - 1} h ${100 + (b % 60) - (a % 60)} min`; // l'heure « empruntée » comptée pour 100 min
      if (dd < 61 || b % 60 >= a % 60) return null;
      return { type, t1: a, t2: b, d: dd, id: `p-${a}-${b}`, enonce: `Combien de temps y a-t-il de <b>${hm(a)}</b> à <b>${hm(b)}</b> ?`, choix: melanger([duree(dd), faux, duree(dd + 40)], rnd), bonne: duree(dd) };
    }
    // L'horaire d'une journée : départ, trajet, activité, repas… À quelle heure finit l'activité demandée ?
    const qui = prenom(rnd), dep = 60 * entre(rnd, 7, 9) + 15 * entre(rnd, 0, 3);
    const etapes = [['le trajet en car', 5 * entre(rnd, 9, 18)], ['la visite', 5 * entre(rnd, 18, 30)], ['le pique-nique', choisir(rnd, [30, 45, 50])], ['le jeu de piste', 5 * entre(rnd, 14, 24)]];
    const k = entre(rnd, 1, 3);
    let t = dep; const lignes = etapes.slice(0, k + 1).map(([nom, dd]) => { const l = `${nom} : ${duree(dd)}`; t += dd; return l; });
    const fin = t;
    return situation({ id: `h-${dep}-${etapes.map((x) => x[1]).join('-')}-${k}`, histoire: `La classe de ${qui} part en excursion à ${hm(dep)}. Au programme, à la suite : ${lignes.join(' ; ')}.`, question: `À quelle heure finit ${etapes[k][0]} ?`, choix: melanger([hm(fin), hm(fin - 60), hm(fin + 30)], rnd), bonne: hm(fin), pourquoi: `Chaque activité commence quand la précédente finit : ${hm(dep)}${etapes.slice(0, k + 1).map(([, dd]) => ` + ${duree(dd)}`).join('')} = ${hm(fin)}.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (/h\s*([6-9]\d|\d{3,})/i.test(String(r ?? ''))) return false; // « 1 h 75 » : jamais plus de 59 min après les heures
  if (q.type === 'fin' || q.type === 'debut') return lireHeure(r) === (q.type === 'fin' ? q.t2 : q.t1);
  if (q.type === 'minutes') return lireDuree(r) === q.m;
  return lireDuree(r) === q.d;
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'minutes') return `<p>1 h = 60 min. ${duree(q.m)} = ${Math.floor(q.m / 60)} × 60 min${q.m % 60 ? ` + ${q.m % 60} min` : ''} = ${q.m} min. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'debut') { const h = Math.floor(q.d / 60), m = q.d % 60, t = q.t2 - 60 * h; const ls = [...(h ? [`${hm(q.t2)} − ${h} h = ${hm(t)}`] : []), ...(m ? [`${hm(t)} − ${m} min = ${hm(q.t1)}`] : [])];
    return `<p>Je recule par bonds : d'abord les heures, puis les minutes.</p><ol class="etapes-calc">${ls.map((l) => `<li>${l}</li>`).join('')}</ol><p>${hm(q.t2)} − ${duree(q.d)} = <b>${hm(q.t1)}</b>.</p>`; }
  const lignes = bonds(q.t1, q.t2);
  const fin = q.type === 'fin' ? `${hm(q.t1)} + ${duree(q.d)} = <b>${hm(q.t2)}</b>` : q.type === 'debut' ? `${hm(q.t2)} − ${duree(q.d)} = <b>${hm(q.t1)}</b>` : `en tout : <b>${duree(q.d)}</b>`;
  return `<p>J'avance par bonds (jusqu'à l'heure pile, puis les heures, puis les minutes) :</p><ol class="etapes-calc">${lignes.map((l) => `<li>${l}</li>`).join('')}</ol><p>${fin}.${q.type === 'piege' ? ' Une heure a 60 minutes, pas 100 : on ne soustrait pas les heures en colonnes.' : ''}</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
