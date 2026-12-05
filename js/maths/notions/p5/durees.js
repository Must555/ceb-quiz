// P5 · Grandeurs et mesures · « Durées : heure de départ, heure d'arrivée »
// (référentiel FWB, 5e primaire, bloc 2.2, p. 83-84 : déterminer et représenter une durée d'au plus une heure ;
// déterminer l'heure de début ou de fin, la durée (au plus une heure) étant donnée ; estimer la durée d'un projet en
// jours et fractions de jour ; choisir l'estimation la plus plausible).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { horloge } from '../../dessins-p4.js';
import { hm, lireHeure, lireDuree, uniteOk } from './grandeurs5.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Heure d\'arrivée, durée (horloge)', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'En passant l\'heure, heure de départ', emoji: '1f680' },
  { nom: 'Défi', detail: 'Projets en jours, durées plausibles', emoji: '1f3c6' },
];
const dessin = (h) => `<span class="dessin">${h}</span>`;
// [activité, début, fin, pronom, durée la plus courte vraisemblable (min)]
const ACTIVITES = [['Le bus', 'part', 'arrive', 'il', 10], ['Le dessin animé', 'commence', 'finit', 'il', 10, 30], ['Le cours de natation', 'commence', 'finit', 'il', 30], ['La répétition de la chorale', 'commence', 'finit', 'elle', 20], ['Le train', 'part', 'arrive', 'il', 15], ['La récréation', 'commence', 'finit', 'elle', 10, 30], ['Le spectacle de l\'école', 'commence', 'finit', 'il', 30]];
// Durées plausibles (jours, fractions de jour).
const PLAUSIBLE = [
  ['repeindre une chambre', 'un jour', ['une heure', 'un jour', 'un mois']],
  ['une classe de dépaysement', '5 jours', ['5 heures', '5 jours', '5 mois']],
  ['faire pousser des radis', 'un mois', ['un jour', 'un mois', 'un an']],
  ['préparer un exposé à l\'école', 'une demi-journée', ['5 minutes', 'une demi-journée', 'deux mois']],
  ['une excursion au musée', 'une journée', ['une heure', 'une journée', 'une semaine']],
  ['monter une petite tente', 'un quart d\'heure', ['un quart d\'heure', 'une demi-journée', 'deux jours']],
];
// Une heure de départ (minutes depuis minuit) et une durée ; « passe » : on passe l'heure suivante.
function tirer(rnd, niveau) {
  const h = entre(rnd, 7, 19), passe = niveau > 0 && rnd() < 0.8;
  const d = niveau === 0 ? choisir(rnd, [10, 15, 20, 25, 30, 40, 45]) : entre(rnd, 2, 12) * 5 + (niveau === 2 ? choisir(rnd, [0, 0, 1, 2, 3, 4]) : 0);
  const m = passe ? entre(rnd, Math.max(61 - d, 5), 58) : entre(rnd, 0, Math.max(0, 59 - d));
  if (d > 60 || (!passe && m + d >= 60) || (passe && m + d < 60)) return null;
  return { t: h * 60 + m, d };
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['arrivee', 'arrivee', 'duree', 'duree', 'probleme'], ['arrivee', 'duree', 'depart', 'situation', 'probleme'], ['depart', 'duree', 'arrivee', 'projet', 'plausible', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), x = tirer(rnd, niveau);
    if (!x) return null;
    const { t, d } = x, [act, debut, fin, pr, min, max = 60] = choisir(rnd, ACTIVITES), f = t + d, trajet = debut === 'part', finQ = `${fin}${fin.endsWith('e') ? '-t' : ''}-${pr}`;
    const Sujet = trajet ? 'Le trajet' : pr === 'il' ? 'Il' : 'Elle';
    if (['arrivee', 'depart', 'duree'].includes(type) && (d < min || d > max)) return null;
    if (type === 'arrivee') return { type, t, d, id: `a-${t}-${d}`, enonce: `${act} ${debut} à <b>${hm(t)}</b>. ${Sujet} dure <b>${d} minutes</b>. À quelle heure ${finQ} ?${niveau === 0 ? dessin(horloge(Math.floor(t / 60), t % 60)) : ' '}(Écris par exemple « 10 h 20 ».)`, saisie: true, bonne: hm(f), texte: true };
    if (type === 'depart') return { type, t, d, id: `d-${t}-${d}`, enonce: `${act} ${fin} à <b>${hm(f)}</b>. ${Sujet} a duré <b>${d} minutes</b>. À quelle heure ${debut === 'part' ? `est-${pr} parti${pr === 'elle' ? 'e' : ''}` : `a-t-${pr} commencé`} ? (Écris par exemple « 10 h 20 ».)`, saisie: true, bonne: hm(t), texte: true };
    if (type === 'duree') return { type, t, d, id: `u-${t}-${d}`, enonce: `${act} ${debut} à <b>${hm(t)}</b> et ${fin} à <b>${hm(f)}</b>. ${trajet ? 'Combien de minutes dure le trajet ?' : `Combien de minutes dure-t-${pr} ?`}`, saisie: true, bonne: String(d) };
    if (type === 'situation') { // l'heure d'arrivée, parmi des propositions (dont l'erreur « 9 h 80 »)
      const qui = prenom(rnd), m = t % 60, faux = `${Math.floor(t / 60)} h ${m + d}`;
      if (m + d < 60) return null;
      return situation({ id: `s-${t}-${d}`, histoire: `${qui} part de chez ${il(qui) === 'elle' ? 'elle' : 'lui'} à ${hm(t)}. Le trajet jusqu'au club de sport dure ${d} minutes.`, question: `À quelle heure ${qui} arrive-t-${il(qui)} ?`, choix: melanger([hm(f), faux, hm(f + 60)], rnd), bonne: hm(f), pourquoi: `${hm(t)} + ${60 - m} min = ${hm(t + 60 - m)} ; il reste ${d - 60 + m} min : ${hm(f)}. Après 59 minutes, on passe à l'heure suivante : « ${faux} » n'existe pas.` });
    }
    if (type === 'projet') { // jours et demi-journées
      const sorte = choisir(rnd, ['demi', 'jours', 'quart']);
      if (sorte === 'demi') { const j = entre(rnd, 2, 6), demi = rnd() < 0.5; return { type, sorte, j, demi, id: `p-d-${j}-${demi}`, enonce: `La classe prépare un spectacle pendant <b>${j} jours${demi ? ' et demi' : ''}</b> d'école. Combien de demi-journées cela fait-il ?`, saisie: true, bonne: String(2 * j + (demi ? 1 : 0)) }; }
      if (sorte === 'jours') { const n = 2 * entre(rnd, 2, 7); return { type, sorte, n, id: `p-j-${n}`, enonce: `Un atelier dure <b>${n} demi-journées</b>. Combien de jours entiers cela fait-il ?`, saisie: true, bonne: String(n / 2) }; }
      const q = choisir(rnd, [1, 3]); return { type, sorte, q, id: `p-q-${q}`, enonce: `Une journée entière dure 24 heures. Combien d'heures y a-t-il dans <b>${q === 1 ? 'un quart de journée' : 'trois quarts de journée'}</b> ?`, saisie: true, bonne: String(6 * q) };
    }
    if (type === 'plausible') { const [a, bonne, choix] = choisir(rnd, PLAUSIBLE); return situation({ id: `pl-${a}`, question: `Quelle est la durée la plus plausible pour ${a} ?`, choix: melanger([...choix], rnd), bonne, pourquoi: `${a[0].toUpperCase()}${a.slice(1)} prend environ ${bonne}.` }); }
    // Problèmes : additionner ou soustraire des durées (en minutes).
    const qui = prenom(rnd), sorte = choisir(rnd, ['lecture', 'reste', 'trajets']);
    if (sorte === 'lecture') { const a = entre(rnd, 10, 30), b = entre(rnd, 10, 30); return probleme({ id: `pb-l-${a}-${b}`, histoire: `${qui} lit ${a} minutes avant l'école et ${b} minutes le soir.`, question: 'Combien de minutes lit-' + il(qui) + ' en tout ?', calcul: `${a} + ${b}`, bonne: String(a + b), cherche: 'la durée totale : j\'additionne.', etapes: [`${a} + ${b} = ${a + b}`], phrase: `${qui} lit ${a + b} minutes${a + b >= 60 ? ` (${a + b - 60 ? `1 h ${String(a + b - 60).padStart(2, '0')}` : '1 h'})` : ''}.` }); }
    if (sorte === 'reste') { const a = entre(rnd, 15, 50); return probleme({ id: `pb-r-${a}`, histoire: `Le cours de gym dure 60 minutes. Il a commencé il y a ${a} minutes ; depuis le début, ${qui} joue au basket.`, question: 'Combien de minutes de cours reste-t-il ?', calcul: `60 − ${a}`, bonne: String(60 - a), cherche: 'ce qui reste dans l\'heure : 60 minutes moins ce qui est passé.', etapes: [`60 − ${a} = ${60 - a}`], phrase: `Il reste ${60 - a} minutes.` }); }
    const n = entre(rnd, 2, 5), a = entre(rnd, 8, 15);
    return probleme({ id: `pb-t-${n}-${a}`, histoire: `Chaque trajet entre la maison et l'école dure ${a} minutes. Cette semaine, ${qui} fait ce trajet ${n} fois à pied.`, question: 'Combien de minutes marche-t-' + il(qui) + ' en tout ?', calcul: `${n} × ${a}`, bonne: String(n * a), cherche: `${n} trajets de ${a} minutes : une multiplication.`, etapes: [`${n} × ${a} = ${n * a}`], phrase: `${qui} marche ${n * a} minutes.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'arrivee' || q.type === 'depart') return lireHeure(r) === lireHeure(q.bonne);
  if (q.type === 'projet') return uniteOk(r, [{ demi: 'demi', jours: 'jour', quart: 'h' }[q.sorte]]) && lireNombre(r) === lireNombre(q.bonne); // demi-journées, jours, heures
  return lireDuree(r) === lireNombre(q.bonne); // minutes (« 35 », « 35 min », « 1 h 05 »)
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  const m = q.t % 60, f = q.t + q.d, passe = m + q.d >= 60;
  if (q.type === 'arrivee') return passe ? `<p>Je vais jusqu'à l'heure pile : ${hm(q.t)} + ${60 - m} min = ${hm(q.t + 60 - m)}. Il reste ${q.d - (60 - m)} min : ${hm(q.t + 60 - m)} + ${q.d - (60 - m)} min = <b>${hm(f)}</b>.</p>` : `<p>${hm(q.t)} + ${q.d} min = <b>${hm(f)}</b>.</p>`;
  if (q.type === 'depart') return passe ? `<p>Je recule jusqu'à l'heure pile : ${hm(f)} − ${f % 60} min = ${hm(f - (f % 60))}. Il reste ${q.d - (f % 60)} min à reculer : <b>${hm(q.t)}</b>.</p>` : `<p>${hm(f)} − ${q.d} min = <b>${hm(q.t)}</b>.</p>`;
  if (q.type === 'duree') return passe ? `<p>De ${hm(q.t)} à ${hm(q.t + 60 - m)} : ${60 - m} min. De ${hm(q.t + 60 - m)} à ${hm(f)} : ${f % 60} min. ${60 - m} + ${f % 60} = <b>${q.d} minutes</b>.</p>` : `<p>De ${hm(q.t)} à ${hm(f)} : ${f % 60} − ${m} = <b>${q.d} minutes</b>.</p>`;
  if (q.sorte === 'demi') return `<p>Un jour d'école = 2 demi-journées (le matin et l'après-midi). ${q.j} × 2 = ${2 * q.j}${q.demi ? ', plus une demi-journée' : ''} : <b>${q.bonne} demi-journées</b>.</p>`;
  if (q.sorte === 'jours') return `<p>2 demi-journées font un jour : ${q.n} : 2 = <b>${q.bonne} jours</b>.</p>`;
  return `<p>Une journée = 24 heures. Un quart de journée = 24 : 4 = 6 heures.${q.q === 3 ? ' Trois quarts : 6 × 3 = 18 heures.' : ''} Réponse : <b>${q.bonne} heures</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
