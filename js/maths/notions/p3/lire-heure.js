// P3 · Grandeurs et mesures · « Lire l'heure : quarts et demi-heures »
// (référentiel FWB, 3e primaire, bloc 2.2, p. 53-54 : lire l'heure sur un support analogique ou digital, heures et
// minutes, heures, quarts et demi-heures ; 1 heure = 60 minutes ; associer demi-heure, heure, deux heures à des situations).
import { entre, choisir, melanger, sansDoublon, grand, choisirType, lireNombre } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { horloge, ecran } from '../../dessins-p4.js';
import { dessin, choixDessin } from './commun.js';
import { hm, dite } from './grandeurs3.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Heures piles et demies', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Et quart, moins le quart', emoji: '1f680' },
  { nom: 'Défi', detail: 'Horloge et écran ; quelle heure sera-t-il ?', emoji: '1f3c6' },
];
const QUARTS = [[0], [0, 30], [0, 15, 30, 45]];
const heure = (rnd, niveau) => 60 * entre(rnd, 1, 11) + choisir(rnd, niveau === 0 ? [0, 30] : niveau === 1 ? [15, 30, 45, 15, 45] : [0, 15, 30, 45]);

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['lire', 'lire', 'dire', 'minutes', 'probleme'], ['lire', 'dire', 'minutes', 'ecran', 'probleme'], ['associer', 'ecran', 'apres', 'minutes', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    const t = heure(rnd, niveau);
    if (type === 'lire') {
      const m = t % 60, h = Math.floor(t / 60);
      const faux = [m === 45 ? 60 * (h + 1) + 15 : 60 * h + (m + 15) % 60, 60 * (m ? h + 1 : h - 1 || 11) + m, 60 * h + (m === 0 ? 30 : m === 30 ? 0 : 60 - m)].filter((x) => x !== t && x >= 60);
      const choix = melanger([t, ...[...new Set(faux)].slice(0, 2)], rnd).map(hm);
      if (new Set(choix).size < 3) return null;
      return { type, t, id: `li-${t}`, enonce: `Quelle heure est-il ?${dessin(horloge(h, m))}`, choix, bonne: hm(t) };
    }
    if (type === 'dire') {
      if (t % 60 === 0) return null;
      const h = Math.floor(t / 60), m = t % 60;
      // Pièges : l'heure voisine, et « moins le quart » avec la mauvaise heure.
      const autres = [t + 15, t - 15, t + 30, t - 30].filter((x) => x % 60 && x > 60).map(dite);
      if (m === 45) autres.push(`${h} h moins le quart`);
      const choix = [dite(t), ...melanger([...new Set(autres)].filter((x) => x !== dite(t)), rnd).slice(0, 2)];
      if (choix.length < 3) return null;
      return { type, t, id: `di-${t}`, enonce: `Comment dit-on cette heure ?${grand(hm(t))}`, choix: melanger(choix, rnd), bonne: dite(t) };
    }
    if (type === 'ecran') {
      const m = t % 60, h = Math.floor(t / 60);
      return { type, t, id: `ec-${t}`, enonce: `Quelle horloge montre la même heure que l'écran ?${dessin(ecran(h, m))}`, choix: melanger([t, t + 30 <= 12 * 60 + 45 ? t + 30 : t - 30, 60 * (h % 12 + 1) + m, 60 * h + (m + 15) % 60].filter((x, i, a) => x >= 60 && a.indexOf(x) === i).slice(0, 3), rnd).map((x) => choixDessin(hm(x), horloge(Math.floor(x / 60) % 12 || 12, x % 60))), bonne: hm(t) };
    }
    if (type === 'associer') {
      const m = t % 60, h = Math.floor(t / 60);
      return { type, t, id: `as-${t}`, enonce: `Quelle horloge montre <b>${dite(t)}</b> ?`, choix: melanger([t, ...(m === 45 ? [60 * (h + 1) + 15, 60 * (h + 1) + 45] : m === 15 ? [60 * h + 45, 60 * (h - 1 || 12) + 15] : m === 30 ? [60 * (h % 12 + 1) + 30, 60 * h + 15] : [60 * (h % 12 + 1), 60 * h + 30])].filter((x, i, a) => x >= 60 && x < 13 * 60 && a.indexOf(x) === i), rnd).map((x) => choixDessin(hm(x), horloge(Math.floor(x / 60) % 12 || 12, x % 60))), bonne: hm(t) };
    }
    if (type === 'minutes') {
      const [quoi, v] = choisir(rnd, niveau === 0 ? [['une demi-heure', 30], ['une heure', 60]] : niveau === 1 ? [['un quart d\'heure', 15], ['une demi-heure', 30], ['une heure', 60], ['trois quarts d\'heure', 45]] : [['trois quarts d\'heure', 45], ['une heure et quart', 75], ['une heure et demie', 90], ['deux heures', 120]]);
      return { type, quoi, v, id: `mi-${v}`, enonce: `Combien de minutes y a-t-il dans <b>${quoi}</b> ?`, saisie: true, bonne: String(v) };
    }
    if (type === 'apres') {
      const d = choisir(rnd, [15, 30, 45]), mot = { 15: 'un quart d\'heure', 30: 'une demi-heure', 45: 'trois quarts d\'heure' }[d];
      const r = t + d, choix = melanger([...new Set([r, r + 15, r - 30 > 0 ? r - 30 : r + 30, t + 60])].filter((x) => x !== t), rnd).slice(0, 3);
      if (!choix.includes(r)) choix[0] = r;
      return { type, t, d, id: `ap-${t}-${d}`, enonce: `Il est <b>${hm(t)}</b>. Quelle heure sera-t-il dans <b>${mot}</b> ?`, choix: melanger(choix, rnd).map(hm), bonne: hm(r) };
    }
    const qui = prenom(rnd);
    if (niveau === 0) {
      const h = entre(rnd, 2, 9);
      return probleme({ id: `pb-n-${h}`, histoire: `${qui} lit une demi-heure chaque soir, pendant ${h} soirs.`, question: 'Combien de minutes lit-' + il(qui) + ' en tout ?', calcul: `${h} × 30`, implicites: [30], bonne: String(h * 30), cherche: 'le temps de lecture, en minutes.', etapes: ['Une demi-heure = 30 minutes', `${h} × 30 = ${h * 30}`], phrase: `${qui} lit ${h * 30} minutes en tout.` });
    }
    const n = entre(rnd, 2, 4), [lieu, verbe] = choisir(rnd, [['À la piscine', 'nage'], ['Au parc', 'court'], ['Au cours de piano', 'joue'], ['À l\'entrainement de foot', 'joue']]);
    if (n * 15 > 60) return null;
    return probleme({ id: `pb-q-${n}-${verbe}-${lieu}`, histoire: `${lieu}, ${qui} ${verbe} ${n} fois un quart d'heure.`, question: `Combien de minutes ${verbe}${/[td]$/.test(verbe) ? '' : '-t'}-${il(qui)} ?`, calcul: `${n} × 15`, implicites: [15], bonne: String(n * 15), cherche: 'le temps total, en minutes.', etapes: ['Un quart d\'heure = 15 minutes', `${n} × 15 = ${n * 15}`], phrase: `${qui} ${verbe} ${n * 15} minutes.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  const v = lireNombre(String(r ?? '').trim().replace(/\s*(minutes?|min)\.?$/i, '').replace(/\s*unités$/, ''));
  return v !== null && v === Number(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  const m = (q.t ?? 0) % 60;
  const aig = m === 0 ? 'la grande aiguille est sur le 12 (heure pile)' : m === 15 ? 'la grande aiguille est sur le 3 (et quart)' : m === 30 ? 'la grande aiguille est sur le 6 (et demie)' : 'la grande aiguille est sur le 9 (moins le quart de l\'heure suivante)';
  if (q.type === 'lire' || q.type === 'associer' || q.type === 'ecran') return `<p>${aig[0].toUpperCase() + aig.slice(1)} ; la petite aiguille montre ${Math.floor(q.t / 60)} h${m >= 30 ? ' (elle a déjà dépassé le chiffre)' : ''}. Il est <b>${hm(q.t)}</b>, c'est-à-dire ${dite(q.t)}.</p>`;
  if (q.type === 'dire') return `<p>${hm(q.t)} : ${m === 15 ? '15 minutes après l\'heure, c\'est « et quart »' : m === 30 ? '30 minutes après l\'heure, c\'est « et demie »' : 'il manque 15 minutes pour l\'heure suivante, c\'est « moins le quart »'}. On dit <b>${q.bonne}</b>.</p>`;
  if (q.type === 'minutes') return `<p>1 heure = 60 minutes ; un quart d'heure = 15 minutes ; une demi-heure = 30 minutes. <b>${q.quoi[0].toUpperCase() + q.quoi.slice(1)} = ${q.v} minutes</b>.</p>`;
  const hp = Math.ceil((q.t + 1) / 60) * 60;
  if (q.t + q.d > hp) return `<p>${q.d} minutes, c'est ${{ 15: 'un quart d\'heure', 30: 'une demi-heure', 45: 'trois quarts d\'heure' }[q.d]}. J'avance d'abord jusqu'à l'heure pile : de ${hm(q.t)} à ${hm(hp)}, il y a ${hp - q.t} min. Il reste ${q.d} − ${hp - q.t} = ${q.t + q.d - hp} min. ${hm(hp)} + ${q.t + q.d - hp} min = <b>${q.bonne}</b>.</p>`;
  return `<p>${q.d} minutes, c'est ${{ 15: 'un quart d\'heure', 30: 'une demi-heure', 45: 'trois quarts d\'heure' }[q.d]}. J'ajoute les minutes : ${m} + ${q.d} = ${m + q.d}${m + q.d === 60 ? ', c\'est l\'heure pile suivante' : ''}. Il sera <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
