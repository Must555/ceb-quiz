// P2 · Grandeurs et mesures · « Lire l'heure »
// (référentiel FWB, 2e primaire, bloc 2.2, p. 40-41 : lire l'heure en heures sur un support analogique, en heures et
// minutes sur un support digital ; h et min).
import { entre, choisir, melanger, sansDoublon, choisirType } from '../../outils.js';
import { prenom, il } from '../../contextes.js';
import { horloge, ecran } from '../../dessins-p4.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };
export const SANS_PROBLEME = true; // des situations de la journée à la place
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'L\'heure pile sur l\'horloge', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'L\'heure sur l\'écran, horloge = écran', emoji: '1f680' },
  { nom: 'Défi', detail: 'Une heure plus tard, l\'après-midi', emoji: '1f3c6' },
];
const nomH = (h) => (h === 1 ? '1 heure' : `${h} heures`);
const deux = (n) => String(n).padStart(2, '0');

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['pile', 'pile', 'aiguille', 'pile'], ['ecran', 'associer', 'pile', 'ecran'], ['plus', 'apresmidi', 'ecran', 'associer']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), h = entre(rnd, 1, 12);
    if (type === 'pile') { const autres = melanger([...new Set([h === 12 ? 1 : h + 1, h === 1 ? 12 : h - 1, (h + 5) % 12 || 12, 12])].filter((x) => x !== h), rnd).slice(0, 2); return { type, h, id: `p-${h}`, enonce: `Quelle heure est-il ?${dessin(horloge(h, 0))}`, choix: melanger([h, ...autres], rnd).map(nomH), bonne: nomH(h) }; }
    if (type === 'aiguille') { const q = choisir(rnd, ['petite', 'grande']); return situation({ id: `a-${q}`, question: `Sur l'horloge, la ${q} aiguille montre…`, choix: ['les heures', 'les minutes'], bonne: q === 'petite' ? 'les heures' : 'les minutes', pourquoi: 'La petite aiguille montre les heures ; la grande aiguille montre les minutes.' }); }
    if (type === 'ecran') { const hh = entre(rnd, 1, 23), m = choisir(rnd, [5, 10, 15, 20, 30, 35, 40, 45, 50]); if (m === hh || m > 23) { if (m === hh) return null; } const bon = `${nomH(hh)} ${m}`; return { type, hh, m, id: `e-${hh}-${m}`, enonce: `Comment lis-tu l'heure de cet écran ?${dessin(ecran(hh, m))}`, choix: melanger([bon, `${m} heures ${hh}`, `${nomH(hh)} ${m + 10 < 60 ? m + 10 : m - 10}`], rnd), bonne: bon }; }
    if (type === 'associer') { // horloge pile ↔ écran (matin)
      if (h < 6 || h === 12) return null; // le matin : de 6 h à 11 h
      const autres = melanger([h === 12 ? 1 : h + 1, h === 1 ? 12 : h - 1, (h + 6) % 12 || 12].filter((x) => x !== h), rnd).slice(0, 2), choix = melanger([h, ...autres], rnd).map((x) => `${deux(x)}:00`);
      return { type, h, id: `s-${h}`, enonce: `Quel écran montre la même heure que l'horloge ? (C'est le matin.)${dessin(horloge(h, 0))}`, choix, bonne: `${deux(h)}:00` };
    }
    if (type === 'plus') { const k = entre(rnd, 1, 3), avant = rnd() < 0.4, r = avant ? ((h - k + 11) % 12) + 1 : ((h + k - 1) % 12) + 1, qui = prenom(rnd); return situation({ id: `t-${h}-${k}-${avant}`, histoire: `Il est ${nomH(h)}.${dessin(horloge(h, 0))}`, question: avant ? `${qui} est arrivé${il(qui) === 'elle' ? 'e' : ''} il y a ${nomH(k)}. À quelle heure est-${il(qui)} arrivé${il(qui) === 'elle' ? 'e' : ''} ?` : `Le film commence dans ${nomH(k)}. À quelle heure commencera-t-il ?`, choix: melanger([...new Set([r, h, avant ? ((h + k - 1) % 12) + 1 : ((h - k + 11) % 12) + 1])], rnd).map(nomH), bonne: nomH(r), pourquoi: `${avant ? `Je recule la petite aiguille de ${k}` : `J'avance la petite aiguille de ${k}`} : ${nomH(r)}.` }); }
    // après-midi : 15:00 = 3 heures de l'après-midi
    const pm = entre(rnd, 13, 20);
    return situation({ id: `m-${pm}`, question: `L'écran affiche ${pm}:00. Sur l'horloge, la petite aiguille montre…`, choix: melanger([String(pm - 12), String(pm % 10 || 10), '12'].filter((x, i, l) => l.indexOf(x) === i), rnd).map((x) => `le ${x}`), bonne: `le ${pm - 12}`, pourquoi: `${pm}:00, c'est ${pm - 12} heure${pm - 12 > 1 ? 's' : ''} ${pm >= 18 ? 'du soir' : 'de l\'après-midi'} : ${pm} − 12 = ${pm - 12}. La petite aiguille montre le ${pm - 12}.` });
  });
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'pile') return `<p>La grande aiguille est sur le 12 : c'est une heure pile. La petite aiguille montre le ${q.h} : il est <b>${nomH(q.h)}</b>.</p>`;
  if (q.type === 'ecran') return `<p>Avant les deux points, les heures (${q.hh}) ; après, les minutes (${deux(q.m)}). On lit <b>${q.bonne}</b>.</p>`;
  return `<p>La petite aiguille montre le ${q.h}, la grande est sur le 12 : il est ${nomH(q.h)} pile. Sur l'écran : <b>${deux(q.h)}:00</b>.</p>`;
}
export const bravo = (q) => (q.type === 'situation' ? q.pourquoi : '');
