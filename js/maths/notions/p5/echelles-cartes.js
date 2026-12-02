// P5 · Grandeurs et mesures · « Les échelles et les cartes »
// (référentiel FWB, 5e primaire, bloc 2.5, p. 87 : rôles du numérateur et du dénominateur d'une fraction utilisée comme
// rapport ; associer une représentation 2D à un objet réel selon une échelle 1/100, 1/50, 1/20, 1/1 ; calculer une
// distance réelle à partir d'une carte et de son échelle linéaire).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType, fmt } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { echelleLineaire } from '../../dessins-p5.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Ce que veut dire 1/50, la vraie longueur en cm', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'En mètres, les cartes', emoji: '1f680' },
  { nom: 'Défi', detail: 'Trouver l\'échelle, du réel au plan', emoji: '1f3c6' },
];
const E = [20, 50, 100];
const m2 = (cm) => fmt(cm, 2).replace(/,?0+$/, ''); // cm → m : 150 → « 1,5 »
// Un objet vraisemblable et sa mesure sur le plan (en cm, au demi-centimètre près si demi) à l'échelle 1/e.
const le = (o) => o.replace(/^une? (.)/, (m, c) => (/[aeéiou]/.test(c) ? `l'${c}` : `${m.startsWith('une') ? 'la' : 'le'} ${c}`));
function objet(rnd, e, demi = false, maison = false) {
  const [o, a, b] = choisir(rnd, OBJETS.filter(([n]) => !(maison && n === 'la classe') && !(n === 'la classe' && e < 100))), pas = demi ? 0.5 : 1, cs = [];
  for (let c = Math.ceil(a / e / pas) * pas; c <= b / e; c += pas) if (c >= 1 && Number.isInteger(c * e)) cs.push(c);
  return cs.length ? [o, choisir(rnd, cs)] : null;
}
const OBJETS = [['une table', 120, 180], ['un lit', 190, 200], ['une armoire', 100, 200], ['un bureau', 100, 140], ['un tapis', 150, 300], ['la classe', 600, 900], ['un canapé', 160, 220]];
const UN = [
  ['Un dessin de ta gomme exactement de la même taille que la vraie gomme est à l\'échelle…', '1/1', 'À l\'échelle 1/1, le dessin a la taille réelle.'],
  ['Le plan d\'une maison, où 1 cm représente 1 m, est à l\'échelle…', '1/100', '1 m = 100 cm : 1 cm sur le plan pour 100 cm en vrai, c\'est l\'échelle 1/100.'],
  ['Le dessin d\'une chaise, où 1 cm représente 20 cm, est à l\'échelle…', '1/20', '1 cm sur le dessin pour 20 cm en vrai : l\'échelle 1/20.'],
  ['Le plan d\'une chambre, où 2 cm représentent 1 m, est à l\'échelle…', '1/50', '2 cm pour 100 cm, c\'est 1 cm pour 50 cm : l\'échelle 1/50.'],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['sens', 'reel', 'reel', 'nom', 'probleme'], ['reel', 'carte', 'carte', 'nom', 'probleme'], ['quelle', 'plan', 'carte', 'reel', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'sens') {
      const e = choisir(rnd, E);
      return { type, e, id: `s-${e}`, enonce: `Un plan est à l'échelle <b>1/${e}</b>. Que représente 1 cm sur ce plan ?`, choix: melanger([`${e} cm dans la réalité`, `${e} m dans la réalité`, `1/${e} de cm dans la réalité`], rnd), bonne: `${e} cm dans la réalité` };
    }
    if (type === 'reel') { // c cm sur le plan → vraie longueur (cm au départ, m ensuite)
      const e = choisir(rnd, E), oc = objet(rnd, e, niveau === 2), enM = niveau > 0 && rnd() < 0.7;
      if (!oc) return null;
      const [o, c] = oc, vrai = c * e;
      return { type, e, c, enM, vrai, o, id: `r-${e}-${c}-${enM}-${o}`, enonce: `Sur un plan à l'échelle <b>1/${e}</b>, ${o} mesure <b>${String(c).replace('.', ',')} cm</b>. Combien mesure ${le(o)} en vrai (en ${enM ? 'm' : 'cm'}) ?`, saisie: true, bonne: enM ? m2(vrai) : espacer(vrai) };
    }
    if (type === 'plan') { // du réel au plan : je divise
      const e = choisir(rnd, E), oc = objet(rnd, e);
      if (!oc) return null;
      const [o, c] = oc;
      return { type, e, c, o, id: `p-${e}-${c}-${o}`, enonce: `En vrai, ${o} mesure <b>${m2(c * e)} m</b>. On le dessine sur un plan à l'échelle <b>1/${e}</b>. Combien mesure-t-il sur le plan (en cm) ?`.replace('mesure-t-il', o.startsWith('une') || o.startsWith('la') ? 'mesure-t-elle' : 'mesure-t-il').replace('On le dessine', o.startsWith('une') || o.startsWith('la') ? 'On la dessine' : 'On le dessine'), saisie: true, bonne: String(c) };
    }
    if (type === 'quelle') { // un trait de c cm pour un objet de L cm : quelle échelle ?
      const e = choisir(rnd, E), oc = objet(rnd, e);
      if (!oc) return null;
      const [o, c] = oc;
      return { type, e, c, o, id: `q-${e}-${c}-${o}`, enonce: `${o[0].toUpperCase() + o.slice(1)} de <b>${m2(c * e)} m</b> est dessiné${o.startsWith('une') || o.startsWith('la') ? 'e' : ''} par un trait de <b>${c} cm</b>. Quelle est l'échelle du dessin ?`, choix: ['1/20', '1/50', '1/100'], bonne: `1/${e}` };
    }
    if (type === 'carte') { // échelle linéaire : 1 cm ↔ v km
      const v = choisir(rnd, [2, 5, 10, 20, 50]), n = entre(rnd, 2, 9);
      return { type, v, n, id: `c-${v}-${n}`, enonce: `Voici l'échelle d'une carte : chaque segment de 1 cm représente <b>${v} km</b>.<span class="dessin">${echelleLineaire(`${v} km`)}</span>Sur la carte, deux villes sont à <b>${n} cm</b> l'une de l'autre. Quelle est la vraie distance (en km) ?`, saisie: true, bonne: String(n * v) };
    }
    if (type === 'nom') { const [q, bonne, pourquoi] = choisir(rnd, UN); return situation({ id: `n-${q}`, question: q, choix: ['1/1', '1/20', '1/50', '1/100'], bonne, pourquoi }); }
    // Problèmes : un trajet sur une carte en deux morceaux ; un meuble sur un plan.
    const qui = prenom(rnd), sorte = choisir(rnd, niveau === 0 ? ['meuble'] : ['trajet', 'meuble']);
    if (sorte === 'trajet') { const v = choisir(rnd, [1, 2]), a = entre(rnd, 2, 6), b = entre(rnd, 2, 6); return probleme({ id: `pb-t-${v}-${a}-${b}`, histoire: `Sur la carte de la balade à vélo, 1 cm représente ${v} km. De la maison de ${qui} au lac, il y a ${a} cm ; du lac au moulin, ${b} cm.`, question: 'Combien de km fait la balade, de la maison au moulin ?', calcul: `(${a} + ${b}) × ${v}`, bonne: String((a + b) * v), cherche: 'la longueur sur la carte, puis la vraie distance (1 cm pour ' + v + ' km).', etapes: [`${a} + ${b} = ${a + b} cm sur la carte`, `${a + b} × ${v} = ${(a + b) * v} km`], phrase: `La balade fait ${(a + b) * v} km.` }); }
    const e = choisir(rnd, [20, 50, 100]), oc = objet(rnd, e, false, true);
    if (!oc) return null;
    const [o, c] = oc, leo = le(o);
    return probleme({ id: `pb-m-${e}-${c}-${o}`, histoire: `${qui} dessine le plan de sa maison à l'échelle 1/${e}. Sur son plan, ${leo} mesure ${c} cm.`, question: `Combien de centimètres mesure ${leo} en vrai ?`, calcul: `${c} × ${e}`, bonne: String(c * e), cherche: `à l'échelle 1/${e}, 1 cm sur le plan représente ${e} cm en vrai.`, etapes: [`${c} × ${e} = ${c * e}`], phrase: `En vrai, ${leo} mesure ${c * e} cm${c * e >= 100 ? ` (${m2(c * e)} m)` : ''}.` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'reel' && q.enM) { // « 1,2 m », « 1 m 20 », « 120 cm »
    const t = String(r ?? '').trim().toLowerCase(), mc = t.match(/^(\d+)\s*m\s*(\d{1,2})(?:\s*cm)?$/), cm = t.match(/^([\d\s]+)\s*cm$/);
    if (mc) return Number(mc[1]) * 100 + Number(mc[2]) === q.vrai;
    if (cm) return lireNombre(cm[1]) === q.vrai;
  }
  return lireNombre(r, 2) === lireNombre(q.bonne, 2);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'sens') return `<p>À l'échelle 1/${q.e}, la réalité est ${q.e} fois plus grande que le plan : 1 cm sur le plan représente <b>${q.e} cm</b> dans la réalité.</p>`;
  if (q.type === 'reel') return `<p>À l'échelle 1/${q.e}, 1 cm sur le plan représente ${q.e} cm. Je multiplie : ${String(q.c).replace('.', ',')} × ${q.e} = ${espacer(q.vrai)} cm${q.enM ? ` = <b>${m2(q.vrai)} m</b>` : ''}.${q.enM ? '' : ` Réponse : <b>${espacer(q.vrai)} cm</b>.`}</p>`;
  if (q.type === 'plan') return `<p>${m2(q.c * q.e)} m = ${q.c * q.e} cm. Sur le plan, c'est ${q.e} fois plus petit : je divise. ${q.c * q.e} : ${q.e} = <b>${q.c} cm</b>.</p>`;
  if (q.type === 'quelle') return `<p>${m2(q.c * q.e)} m = ${q.c * q.e} cm. ${q.c} cm sur le dessin pour ${q.c * q.e} cm en vrai : 1 cm pour ${q.c * q.e} : ${q.c} = ${q.e} cm. L'échelle est <b>1/${q.e}</b>.</p>`;
  return `<p>Chaque centimètre de la carte représente ${q.v} km. ${q.n} cm : ${q.n} × ${q.v} = <b>${q.n * q.v} km</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
