// P4 · Grandeurs et mesures · « L'heure à la seconde ; durées dans une heure »
// (référentiel FWB, 4e primaire, bloc 2.2, p. 68-69 : lire l'heure (analogique, digital) en heures, minutes, secondes ;
// déterminer une durée, un instant d'arrivée ou de départ au sein d'une même heure ; estimer une durée).
import { entre, choisir, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { horloge, ecran } from '../../dessins-p4.js';
import { pl } from './grandeurs.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Lire l\'heure, 1 h = 60 min', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Durées dans la même heure', emoji: '1f680' },
  { nom: 'Défi', detail: 'Secondes, heure de départ, estimer', emoji: '1f3c6' },
];
const dessin = (...h) => `<span class="dessin">${h.join('')}</span>`;
const hm = (h, m) => `${h} h ${String(m).padStart(2, '0')}`;
// Lecture d'une heure tapée : « 14 h 35 », « 14h35 », « 14:35 », « 2 h 35 » (matin ou après-midi acceptés sur une horloge).
function lireHeure(r) {
  const m = String(r ?? '').replace(/\s/g, '').toLowerCase().match(/^(\d{1,2})(?:h|:)(\d{1,2})?(?:min)?$/);
  return m ? [Number(m[1]), Number(m[2] ?? 0)] : null;
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['lire', 'lire', 'conv', 'quart'], ['arrivee', 'duree', 'lire', 'probleme'], ['depart', 'secondes', 'lire-s', 'estimer', 'duree', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'lire') {
      const h = entre(rnd, 1, 12), m = niveau === 0 ? 5 * entre(rnd, 0, 11) : entre(rnd, 0, 59);
      return { type, h, m, id: `l-${h}-${m}`, enonce: `Quelle heure est-il ? (Écris par exemple « 3 h 25 ».)${dessin(horloge(h, m))}`, saisie: true, bonne: hm(h, m), analog: true };
    }
    if (type === 'lire-s') { // lire l'heure à la seconde : trotteuse ou écran
      const h = entre(rnd, 1, 12), m = entre(rnd, 0, 59), sec = 5 * entre(rnd, 1, 11), sur = rnd() < 0.5 ? 'horloge' : 'ecran';
      const ecrire = (a, b, c) => `${a} h ${String(b).padStart(2, '0')} min ${String(c).padStart(2, '0')} s`;
      const bonne = ecrire(h, m, sec), autres = new Set([ecrire(h, sec, m), ecrire(h, m, (sec + 20) % 60 || 5), ecrire(h % 12 + 1, m, sec)].filter((x) => x !== bonne));
      const choix = [bonne, ...[...autres].slice(0, 2)].sort();
      if (choix.length < 3) return null;
      return { type, h, m, s: sec, sur, id: `ls-${h}-${m}-${sec}-${sur}`, enonce: `${sur === 'horloge' ? 'La trotteuse (la longue aiguille rouge) montre les secondes. ' : ''}Quelle heure est-il, à la seconde près ?${dessin(sur === 'horloge' ? horloge(h, m, sec) : ecran(h, m, sec))}`, choix, bonne };
    }
    if (type === 'conv') {
      const sorte = choisir(rnd, ['h-min', 'min-s', 'demi', 'trois-quarts']);
      const [txt, rep] = { 'h-min': [`${entre(rnd, 2, 4)} h = … min`, null], 'min-s': [`${entre(rnd, 2, 5)} min = … s`, null], demi: ['une demi-heure = … min', 30], 'trois-quarts': ['trois quarts d\'heure = … min', 45] }[sorte];
      const n = Number(txt.match(/^\d+/)?.[0]);
      const bonne = rep ?? n * 60;
      return { type, sorte, id: `cv-${txt}`, enonce: `Complète :${grand(txt)}`, saisie: true, bonne: String(bonne) };
    }
    if (type === 'quart') {
      const h = entre(rnd, 1, 11), q = choisir(rnd, [15, 30, 45]);
      const mots = { 15: `${h} h et quart`, 30: `${h} h et demie`, 45: `${h + 1} h moins le quart` }[q];
      return { type, h, m: q, id: `q-${h}-${q}`, enonce: `« ${mots} » : quelle heure est-ce ? (Écris par exemple « 3 h 25 ».)`, saisie: true, bonne: hm(h, q) };
    }
    if (type === 'arrivee' || type === 'depart' || type === 'duree') {
      // Durées vraisemblables pour chaque activité (toujours dans la même heure).
      const [quoi, dmin, dmax, heures] = choisir(rnd, [['Le trajet en bus', 10, 30, [7, 8, 15, 16]], ['La leçon de piscine', 30, 50, [9, 10, 11, 13, 14]], ['La récréation', 15, 20, [10, 14]], ['Le cours de gym', 40, 50, [9, 10, 11, 13, 14]], ['La répétition de musique', 30, 45, [16, 17, 18]], ['Le dessin animé', 10, 25, [16, 17, 18]]]);
      const h = choisir(rnd, heures), d = entre(rnd, dmin, dmax), a = entre(rnd, 0, 59 - d), b = a + d;
      if (type === 'arrivee') return { type, h, a, d, id: `ar-${h}-${a}-${d}`, enonce: `${quoi} commence à <b>${hm(h, a)}</b> et dure <b>${d} minutes</b>. À quelle heure finit-${quoi.startsWith('La') ? 'elle' : 'il'} ?`, saisie: true, bonne: hm(h, b) };
      if (type === 'depart') return { type, h, a, d, id: `de-${h}-${a}-${d}`, enonce: `${quoi} dure <b>${d} minutes</b> et finit à <b>${hm(h, b)}</b>. À quelle heure a-t-${quoi.startsWith('La') ? 'elle' : 'il'} commencé ?`, saisie: true, bonne: hm(h, a) };
      const vue = niveau === 2 && rnd() < 0.5;
      return { type, h, a, d, id: `du-${h}-${a}-${d}`, enonce: vue ? `${quoi} : regarde l'heure du début et l'heure de la fin. Combien de minutes dure-t-${quoi.startsWith('La') ? 'elle' : 'il'} ?${dessin('<span class="ecr-l">début ', ecran(h, a), '</span> → <span class="ecr-l">fin ', ecran(h, b), '</span>')}` : `${quoi} commence à <b>${hm(h, a)}</b> et finit à <b>${hm(h, b)}</b>. Combien de minutes dure-t-${quoi.startsWith('La') ? 'elle' : 'il'} ?`, saisie: true, bonne: String(d), vue };
    }
    if (type === 'secondes') {
      const m = entre(rnd, 1, 4), s = entre(rnd, 5, 55);
      if (rnd() < 0.5) return { type, sorte: 'vers-s', m, s, id: `s1-${m}-${s}`, enonce: `Complète :${grand(`${m} min ${s} s = … s`)}`, saisie: true, bonne: String(m * 60 + s) };
      return { type, sorte: 'vers-min', m, s, id: `s2-${m}-${s}`, enonce: `${m * 60 + s} secondes, c'est combien de minutes entières ? (Il reste ensuite quelques secondes. Écris seulement le nombre de minutes.)`, saisie: true, bonne: String(m) };
    }
    if (type === 'estimer') {
      const [quoi, rep, faux] = choisir(rnd, [['se brosser les dents', '2 min', ['2 s', '2 h']], ['une nuit de sommeil', '10 h', ['10 min', '10 s']], ['un cours de gymnastique', '50 min', ['50 s', '5 h']], ['éternuer', '1 s', ['1 min', '1 h']], ['manger son repas de midi', '30 min', ['30 s', '3 h']]]);
      return { type, quoi, id: `es-${quoi}`, enonce: `Quelle durée est la plus plausible pour <b>${quoi}</b> ?`, choix: [rep, ...faux].sort(), bonne: rep };
    }
    const qui = prenom(rnd), h = entre(rnd, 7, 8), a = entre(rnd, 0, 30), d = entre(rnd, 5, Math.min(25, 59 - a));
    return probleme({ id: `pb-${h}-${a}-${d}`, histoire: `${qui} part de chez ${il(qui) === 'elle' ? 'elle' : 'lui'} à ${hm(h, a)} et arrive à l'école à ${hm(h, a + d)}.`, question: 'Combien de minutes a duré le trajet ?', calcul: `${a + d} − ${a}`, bonne: String(d), cherche: `le temps entre ${hm(h, a)} et ${hm(h, a + d)} (la même heure).`, etapes: [`${a + d} − ${a} = ${d}`], phrase: `Le trajet a duré ${d} minutes.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (/ h /.test(q.bonne)) {
    const x = lireHeure(r), [h, m] = q.bonne.split(' h ').map(Number);
    return !!x && x[1] === m && (x[0] === h || (!!q.analog && h < 12 && x[0] === h + 12) || (!!q.analog && h === 12 && x[0] === 0));
  }
  if (q.sorte === 'vers-min') { const t = String(r ?? '').trim().match(/^(\d+)\s*min(?:utes?)?\s*(\d+)\s*s(?:ec(?:ondes?)?)?$/i); if (t) return Number(t[1]) === q.m && Number(t[2]) === q.s; }
  return lireNombre(r) === Number(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'lire') {
    const grandeA = q.m === 0 ? 'La grande aiguille est sur le 12 : c\'est l\'heure pile.' : q.m % 5 === 0 ? `La grande aiguille est sur le ${q.m / 5}, donc ${q.m / 5} × 5 = ${q.m} minutes.` : `La grande aiguille est ${q.m % 5} petit${q.m % 5 > 1 ? 's' : ''} trait${q.m % 5 > 1 ? 's' : ''} après le ${Math.floor(q.m / 5) || 12}, donc ${Math.floor(q.m / 5) * 5} + ${q.m % 5} = ${pl(q.m, 'minute')}.`;
    return `<p>La petite aiguille montre ${q.h} heure${q.h > 1 ? 's' : ''}${q.m ? ` (elle a dépassé le ${q.h})` : ''}. ${grandeA} Il est <b>${q.bonne}</b>.</p>`;
  }
  if (q.type === 'conv') return `<p>${q.sorte === 'h-min' ? '1 h = 60 min. Je compte 60 minutes par heure' : q.sorte === 'min-s' ? '1 min = 60 s. Je compte 60 secondes par minute' : q.sorte === 'demi' ? 'Une demi-heure, c\'est la moitié de 60 min, donc 30 min' : 'Un quart d\'heure = 15 min, donc trois quarts d\'heure = 3 × 15 = 45 min'}. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'quart') return `<p>${q.m === 15 ? '« Et quart » = 15 minutes après l\'heure.' : q.m === 30 ? '« Et demie » = 30 minutes après l\'heure.' : `« Moins le quart » = 15 minutes avant ${q.h + 1} h, donc ${q.h} h 45.`} Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'arrivee') return `<p>${q.a} min + ${q.d} min = ${q.a + q.d} min : c'est toujours la même heure. Fin : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'depart') return `<p>J'enlève la durée aux minutes : ${q.a + q.d} − ${q.d} = ${q.a}. Début : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'duree') return `<p>Même heure : je soustrais les minutes, ${q.a + q.d} − ${q.a} = <b>${q.d} min</b>.</p>`;
  if (q.type === 'secondes') return q.sorte === 'vers-s' ? `<p>1 min = 60 s, donc ${q.m} × 60 = ${q.m * 60} s, plus ${q.s} s = <b>${q.bonne} s</b>.</p>` : `<p>${q.m * 60 + q.s} s = ${q.m} × 60 s + ${q.s} s, donc <b>${pl(q.m, 'minute')}</b> et ${q.s} secondes.</p>`;
  if (q.type === 'lire-s') return `<p>${q.sur === 'horloge' ? `La petite aiguille montre ${q.h} h, la grande ${q.m} min, la trotteuse ${q.s} s` : `L'écran montre les heures, puis les minutes, puis les secondes : ${q.h}, ${q.m}, ${q.s}`}. Il est <b>${q.bonne}</b>.</p>`;
  return `<p>Pour ${q.quoi}, la durée qui a du sens est <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => {
  if (q.type === 'probleme') return q.phrase;
  if (q.choix) return '';
  if (/ h /.test(q.bonne)) return `Réponse : ${q.bonne}.`;
  const unite = q.sorte === 'min-s' || q.sorte === 'vers-s' ? 's' : 'min';
  return `Réponse : ${q.bonne} ${unite}.`;
};
