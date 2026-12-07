// P2 · Grandeurs et mesures · « Secondes et minutes »
// (référentiel FWB, 2e primaire, bloc 2.2, p. 40-41 : h, min, s ; 1 min = 60 s ; horloge à trotteuse pour une action
// de moins de 3 minutes ; associer seconde, minute, quelques minutes, 15 minutes à des situations vécues ; vérifier
// si une activité tient dans le temps imparti).
import { entre, choisir, melanger, sansDoublon, grand, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { horloge } from '../../dessins-p4.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Seconde, minute ou heure ? 1 min = 60 s', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'La trotteuse, 1 min 10 s', emoji: '1f680' },
  { nom: 'Défi', detail: 'Ça tient dans le temps ?, problèmes', emoji: '1f3c6' },
];
const UNITE = [
  ['souffler une bougie', 'secondes'], ['lacer ses chaussures', 'secondes'], ['dire « bonjour »', 'secondes'], ['sauter 5 fois à la corde', 'secondes'],
  ['se brosser les dents', 'minutes'], ['la récréation', 'minutes'], ['prendre une douche', 'minutes'], ['manger une tartine', 'minutes'],
  ['une nuit de sommeil', 'heures'], ['un trajet en voiture jusqu\'en Espagne', 'heures'], ['une journée d\'école', 'heures'],
];
const REF = [
  ['Une récréation dure environ…', ['15 minutes', '15 secondes', '15 heures'], '15 minutes', 'Une récréation dure à peu près un quart d\'heure : 15 minutes.'],
  ['1 minute, c\'est…', ['60 secondes', '100 secondes', '10 secondes'], '60 secondes', '1 minute = 60 secondes : un tour complet de la trotteuse.'],
  ['1 heure, c\'est…', ['60 minutes', '100 minutes', '24 minutes'], '60 minutes', '1 heure = 60 minutes.'],
  ['Un quart d\'heure, c\'est…', ['15 minutes', '4 minutes', '25 minutes'], '15 minutes', 'Un quart d\'heure = 15 minutes.'],
  ['La trotteuse est l\'aiguille qui montre…', ['les secondes', 'les heures', 'les jours'], 'les secondes', 'La trotteuse, la fine aiguille, avance d\'un petit trait à chaque seconde.'],
];
const TIENT = [
  ['Il reste 15 minutes de récréation. Tu veux jouer un match de foot de 30 minutes.', 'Non', '30 minutes, c\'est plus que 15 minutes : le match ne tient pas dans la récréation.'],
  ['Tu as 5 minutes avant le bus. Tu dois mettre ta veste et tes chaussures (2 minutes).', 'Oui', '2 minutes, c\'est moins que 5 minutes : tu as le temps.'],
  ['Le dessin animé dure 20 minutes. Il reste 1 heure avant le souper.', 'Oui', '1 heure = 60 minutes : 20 minutes tiennent dedans.'],
  ['Tu as 1 minute pour courir 3 tours de cour. Chaque tour te prend 30 secondes.', 'Non', '3 tours de 30 secondes = 90 secondes, plus que 60 secondes (1 minute).'],
  ['Tu as 10 minutes pour lire une histoire de 5 minutes et ranger ta chambre en 3 minutes.', 'Oui', '5 + 3 = 8 minutes : c\'est moins que 10 minutes.'],
  ['Tu as 15 minutes. Tu veux regarder deux dessins animés de 10 minutes.', 'Non', '10 + 10 = 20 minutes : c\'est plus que 15 minutes.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['unite', 'reference', 'unite', 'soixante'], ['trotteuse', 'conv', 'unite', 'reference', 'probleme'], ['tient', 'conv', 'trotteuse', 'tient', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'unite') { const [a, u] = choisir(rnd, UNITE); return situation({ id: `u-${a}`, question: `Pour ${a.startsWith('la ') || a.startsWith('une ') || a.startsWith('un ') ? 'dire combien dure ' + a : 'mesurer le temps qu\'il faut pour ' + a}, on compte en…`, choix: ['secondes', 'minutes', 'heures'], bonne: u, pourquoi: u === 'secondes' ? `C'est très court : quelques secondes.` : u === 'minutes' ? `Ce n'est ni très court ni très long : quelques minutes.` : `C'est long : plusieurs heures.` }); }
    if (type === 'reference') { const [question, choix, bonne, pourquoi] = choisir(rnd, REF); return situation({ id: `r-${question}`, question, choix: melanger(choix, rnd), bonne, pourquoi }); }
    if (type === 'soixante') { const s = choisir(rnd, [true, false]); return { type, s, id: `s-${s}`, enonce: `Complète :${grand(s ? '1 min = … s' : '1 h = … min')}`, saisie: true, bonne: '60', unite: s ? 's' : 'min' }; }
    if (type === 'trotteuse') { const s = choisir(rnd, [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]); return { type, s, id: `t-${s}`, enonce: `La trotteuse (l'aiguille rouge) est partie du 12. Combien de secondes ont passé ?${dessin(horloge(12, 0, s))}`, saisie: true, bonne: String(s), unite: 's' }; }
    if (type === 'conv') { const x = entre(rnd, 1, 39), sens = rnd() < 0.5; return sens ? { type, x, sens, id: `c-${x}`, enonce: `Complète :${grand(`1 min ${x} s = … s`)}`, saisie: true, bonne: String(60 + x), unite: 's' } : { type, x, sens, id: `c2-${x}`, enonce: `Complète :${grand(`${60 + x} s = 1 min et … s`)}`, saisie: true, bonne: String(x), unite: 's' }; }
    if (type === 'tient') { const [txt, bonne, pourquoi] = choisir(rnd, TIENT); return situation({ id: `k-${txt}`, histoire: txt, question: 'As-tu assez de temps ?', choix: ['Oui', 'Non'], bonne, pourquoi }); }
    const qui = prenom(rnd), a = entre(rnd, 15, 40), b = a + entre(rnd, -5, 5); // deux tours à peu près aussi rapides
    if (rnd() < 0.5) return probleme({ id: `pb-c-${a}-${b}`, histoire: `${qui} court le premier tour en ${a} secondes et le deuxième en ${b} secondes.`, question: `Combien de secondes ${qui} a-t-${il(qui)} couru en tout ?`, calcul: `${a} + ${b}`, bonne: String(a + b), cherche: 'le temps des deux tours ensemble.', etapes: [`${a} + ${b} = ${a + b}`, ...(a + b >= 60 ? [a + b === 60 ? 'C\'est 60 secondes, c\'est-à-dire 1 minute.' : `C'est ${a + b} secondes, donc 1 minute et ${a + b - 60} seconde${a + b - 60 > 1 ? 's' : ''}.`] : [])], phrase: `${qui} a couru ${a + b} secondes.` });
    const m = entre(rnd, 2, 8) * 5, d = entre(rnd, 1, m / 5 - 1) * 5;
    return probleme({ id: `pb-m-${m}-${d}`, histoire: `Le gâteau doit cuire ${m} minutes. Il cuit depuis ${d} minutes.`, question: 'Combien de minutes doit-il encore cuire ?', calcul: `${m} − ${d}`, bonne: String(m - d), cherche: 'le temps qui reste.', etapes: [`${m} − ${d} = ${m - d}`], phrase: `Il doit encore cuire ${m - d} minutes.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'soixante') return `<p>${q.s ? '1 minute = <b>60</b> secondes.' : '1 heure = <b>60</b> minutes.'}</p>`;
  if (q.type === 'trotteuse') return `<p>Entre deux chiffres de l'horloge, la trotteuse met 5 secondes. Je compte par 5 depuis le 12 : ${Array.from({ length: q.s / 5 }, (_, i) => 5 * (i + 1)).join(', ')}. <b>${q.s} secondes</b> ont passé.</p>`;
  return q.sens ? `<p>1 min = 60 s, donc 1 min ${q.x} s = 60 + ${q.x} = <b>${60 + q.x} s</b>.</p>` : `<p>1 min = 60 s. ${60 + q.x} − 60 = ${q.x} : ${60 + q.x} s = 1 min et <b>${q.x} s</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
