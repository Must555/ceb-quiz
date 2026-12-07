// P3 · Grandeurs et mesures · « Durées : secondes, minutes, heures, jours, années »
// (référentiel FWB, 3e primaire, blocs 2.1-2.2, p. 52-54 : comparer des durées ; seconde, minute, heure, quart d'heure,
// demi-heure, année ; 1 min = 60 s, 1 h = 60 min, 1 jour = 24 h, 1 an = 365 ou 366 jours ; quantifier la durée d'une
// activité régulière jusqu'à une heure). Les durées calculées ne dépassent jamais une heure.
import { entre, choisir, melanger, sansDoublon, grand, choisirType, lireNombre } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { hm, lireDuree } from './grandeurs3.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Choisir l\'unité, 1 h = 60 min', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Combien de temps ? À quelle heure ?', emoji: '1f680' },
  { nom: 'Défi', detail: 'Passer l\'heure pile, comparer', emoji: '1f3c6' },
];
// Activités et unités sans ambiguïté ; l'unité voisine (souvent possible aussi) n'est jamais proposée.
const ACTIVITES = [['se brosser les dents', 'min'], ['une nuit de sommeil', 'h'], ['les grandes vacances', 'jour'], ['cligner des yeux', 's'], ['une journée d\'école', 'h'], ['éternuer', 's'], ['l\'école primaire, de la 1re à la 6e', 'an'], ['une récréation', 'min'], ['un film au cinéma', 'h'], ['taper dans ses mains', 's'], ['la vie d\'un chat', 'an'], ['un séjour à la mer d\'une semaine', 'jour']];
const ORDRE = ['s', 'min', 'h', 'jour', 'an'];
const NOMS = { s: 'secondes', min: 'minutes', h: 'heures', jour: 'jours', an: 'années' };
const CONV = [['1 minute', 's', 60], ['1 heure', 'min', 60], ['1 jour', 'h', 24], ['1 semaine', 'jours', 7], ['1 an', 'jours (année non bissextile)', 365], ['2 minutes', 's', 120], ['2 heures', 'min', 120], ['une demi-heure', 'min', 30], ['2 jours', 'h', 48]];
const FAIRE = ['La séance de piscine', 'Le dessin animé', 'La leçon de piano', 'La promenade', 'Le cours de gym', 'La séance de cinéma pour les petits'];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['unite', 'conv', 'duree', 'probleme'], ['duree', 'fin', 'conv', 'unite', 'probleme'], ['duree', 'fin', 'comparer', 'conv', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'unite') {
      const [quoi, u] = choisir(rnd, ACTIVITES), i = ORDRE.indexOf(u), choix = melanger(ORDRE.filter((x, j) => Math.abs(j - i) >= 2), rnd).slice(0, 2);
      return { type, quoi, u, id: `un-${quoi}`, enonce: `<b>${quoi[0].toUpperCase() + quoi.slice(1)}</b>. En quelle unité mesures-tu cette durée ?`, choix: melanger([u, ...choix], rnd).map((x) => NOMS[x]), bonne: NOMS[u] };
    }
    if (type === 'conv') {
      const [quoi, u, v] = choisir(rnd, niveau === 0 ? CONV.slice(0, 4) : CONV);
      return { type, quoi, u, v, id: `cv-${quoi}-${u}`, enonce: `Complète :${grand(`${quoi} = … ${u.split(' ')[0]}`)}${u.includes('(') ? `<small>(année non bissextile)</small>` : ''}`, saisie: true, bonne: String(v) };
    }
    if (type === 'duree' || type === 'fin') {
      // Début à 5 min près ; durée jusqu'à 60 min ; au niveau 2, on passe l'heure pile.
      const t = 60 * entre(rnd, 8, 17) + 5 * entre(rnd, 0, 11), d = niveau === 0 ? choisir(rnd, [15, 30, 45, 60]) : 5 * entre(rnd, 3, 12);
      const passe = t % 60 + d > 60;
      if (niveau === 2 && !passe && d < 60) return null;
      if (niveau === 1 && passe && rnd() < 0.5) return null;
      if (niveau === 0 && t % 15) return null;
      const quoi = choisir(rnd, FAIRE);
      if (type === 'duree') return { type, t, d, quoi, id: `du-${t}-${d}`, enonce: `${quoi} commence à <b>${hm(t)}</b> et finit à <b>${hm(t + d)}</b>. <b>Combien de minutes dure-t-elle ?</b>`.replace('dure-t-elle', /^Le /.test(quoi) ? 'dure-t-il' : 'dure-t-elle'), saisie: true, bonne: String(d) };
      const r = t + d, choix = melanger([...new Set([r, r + 10, r - 10 > t ? r - 10 : r + 20, t + d + 40])], rnd).slice(0, 3);
      if (!choix.includes(r)) return null;
      return { type, t, d, quoi, id: `fi-${t}-${d}`, enonce: `${quoi} commence à <b>${hm(t)}</b> et dure <b>${d} minutes</b>. <b>À quelle heure finit-${/^Le /.test(quoi) ? 'il' : 'elle'} ?</b>`, choix: choix.map(hm), bonne: hm(r) };
    }
    if (type === 'comparer') {
      const [a, b] = melanger([...FAIRE], rnd), t1 = 60 * entre(rnd, 9, 11) + 5 * entre(rnd, 0, 6), d1 = 5 * entre(rnd, 4, 11), t2 = t1 + 60 + 5 * entre(rnd, 0, 6), d2 = d1 + choisir(rnd, [-1, 1]) * 5 * entre(rnd, 1, 3);
      if (d2 < 20 || d2 > 60) return null; // pas de séance de piscine ou de cinéma de 5 minutes
      return { type, a, b, t1, d1, t2, d2, id: `co-${t1}-${d1}-${d2}`, enonce: `${a} : de <b>${hm(t1)}</b> à <b>${hm(t1 + d1)}</b>. ${b} : de <b>${hm(t2)}</b> à <b>${hm(t2 + d2)}</b>. <b>Quelle activité dure le plus longtemps ?</b>`, choix: [a.toLowerCase(), b.toLowerCase()], bonne: (d1 > d2 ? a : b).toLowerCase() };
    }
    const qui = prenom(rnd);
    if (niveau < 2) {
      const n = entre(rnd, 2, 5), d = choisir(rnd, [5, 10, 15]);
      if (n * d > 60) return null; // une activité jusqu'à une heure
      return probleme({ id: `pb-e-${n}-${d}`, histoire: `Cette semaine, ${qui} s'entraine ${n} fois au saut à la corde, ${d} minutes chaque fois.`, question: 'Combien de minutes saute-t-' + il(qui) + ' en tout cette semaine ?', calcul: `${n} × ${d}`, bonne: String(n * d), cherche: 'le temps total, en minutes.', etapes: [`${n} × ${d} = ${n * d}`], phrase: `${qui} saute ${n * d} minutes.` });
    }
    const t = 60 * entre(rnd, 13, 16) + 5 * entre(rnd, 7, 11), d = 5 * entre(rnd, 4, 9), f = t + d, hp = Math.ceil(t / 60) * 60;
    if (f <= hp) return null;
    return probleme({ id: `pb-d-${t}-${d}`, histoire: `${qui} part de chez ${il(qui) === 'elle' ? 'elle' : 'lui'} à ${hm(t)} et arrive chez sa grand-mère à ${hm(f)}.`, question: 'Combien de minutes dure le trajet ?', calcul: `${hp - t} + ${f - hp}`, implicites: [hp - t, f - hp], bonne: String(d), cherche: 'la durée du trajet : j\'avance jusqu\'à l\'heure pile, puis le reste.', etapes: [`${hm(t)} → ${hm(hp)} : ${hp - t} min`, `${hm(hp)} → ${hm(f)} : ${f - hp} min`, `${hp - t} + ${f - hp} = ${d}`], phrase: `Le trajet dure ${d} minutes.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  const s = String(r ?? '').trim().replace(/\s*unités$/, '');
  if (q.type === 'conv') { const v = lireNombre(s.replace(/\s*[a-zé()\s]+$/i, '')); return v !== null && v === Number(q.bonne); }
  const v = lireDuree(s);
  return v !== null && v === Number(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'unite') return `<p>${q.quoi[0].toUpperCase() + q.quoi.slice(1)} : ça se compte en <b>${q.bonne}</b>.</p>`;
  if (q.type === 'conv') return `<p>1 min = 60 s ; 1 h = 60 min ; 1 jour = 24 h ; 1 semaine = 7 jours ; 1 an = 365 jours (366 les années bissextiles). Donc ${q.quoi} = <b>${q.v} ${q.u.split(' ')[0]}</b>.</p>`;
  if (q.type === 'duree' || q.type === 'fin') {
    const hp = Math.ceil((q.t + 1) / 60) * 60;
    if (q.t % 60 + q.d > 60 && q.type === 'fin') return `<p>J'avance jusqu'à l'heure pile : de ${hm(q.t)} à ${hm(hp)}, il y a ${hp - q.t} min. Il reste ${q.d} − ${hp - q.t} = ${q.t + q.d - hp} min. ${hm(hp)} + ${q.t + q.d - hp} min = <b>${hm(q.t + q.d)}</b>.</p>`;
    if (q.t % 60 + q.d > 60) return `<p>J'avance par bonds : ${hm(q.t)} → ${hm(hp)} : ${hp - q.t} min ; ${hm(hp)} → ${hm(q.t + q.d)} : ${q.t + q.d - hp} min. ${hp - q.t} + ${q.t + q.d - hp} = ${q.d} min. ${q.type === 'duree' ? `Durée : <b>${q.d} minutes</b>` : `Fin : <b>${hm(q.t + q.d)}</b>`}.</p>`;
    if (q.type === 'duree') return `<p>Je compte les minutes de ${hm(q.t)} à ${hm(q.t + q.d)} : ${q.t % 60 + q.d === 60 ? `jusqu'à l'heure pile, il manque ${60 - (q.t % 60)} min` : q.t % 60 === 0 ? `depuis l'heure pile, ${q.d} min` : `${(q.t + q.d) % 60} − ${q.t % 60} = ${q.d} min`}. Durée : <b>${q.d} minutes</b>.</p>`;
    return `<p>${hm(q.t)} + ${q.d} min = ${hm(q.t + q.d)}${q.t % 60 + q.d === 60 ? ' (l\'heure pile)' : ''}. ${q.type === 'duree' ? `Durée : <b>${q.d} minutes</b>` : `Fin : <b>${hm(q.t + q.d)}</b>`}.</p>`;
  }
  return `<p>${q.a} dure ${q.d1} min ; ${q.b.toLowerCase()} dure ${q.d2} min. L'activité la plus longue : <b>${q.bonne}</b> (ce n'est pas l'heure de fin qui compte, c'est le temps entre le début et la fin).</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : '');
