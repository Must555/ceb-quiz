// P5 · Grandeurs et mesures · « Le volume ; le cm³ »
// (référentiel FWB, 5e primaire, bloc 2.1, p. 82 : le volume, place qu'un objet occupe ; comparer des volumes en
// regardant, juxtaposant, transvasant, emboitant ; classer des solides selon leur volume ; bloc 2.2, p. 83-84 : le cm³).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { cubes } from '../../dessins-p4.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Compter les cm³, cm² ou cm³ ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Comparer, même volume, estimer', emoji: '1f680' },
  { nom: 'Défi', detail: 'Constructions en escalier, estimer', emoji: '1f3c6' },
];
const dessin = (h) => `<span class="dessin">${h}</span>`;
const total = (h) => h.flat().reduce((a, b) => a + b, 0);
// Construction « en rangée » : une rangée de colonnes de hauteurs différentes (tous les cubes sont visibles).
const rangee = (rnd, n, hmax) => [Array.from({ length: n }, () => entre(rnd, 1, hmax))];
// Objets et volume plausible (cm³).
const OBJETS = [['un dé à jouer', 4], ['une gomme', 10], ['une boite d\'allumettes', 20], ['un pot de yaourt', 125], ['une brique de lait', 1000], ['une boite à chaussures', 6000], ['un ballon de football', 5000], ['une bille', 2]];
const VIE = [
  ['Une bille, une orange ou un ballon de basket : lequel occupe le plus de place ?', ['une bille', 'une orange', 'un ballon de basket'], 'un ballon de basket', 'Le volume, c\'est la place qu\'un objet occupe : le ballon est le plus gros.'],
  ['Le verre A est plein. On verse son eau dans le verre B, vide : B déborde. Quel verre peut contenir le plus d\'eau ?', ['le verre A', 'le verre B', 'ils peuvent contenir autant'], 'le verre A', 'L\'eau de A ne tient pas dans B : A peut contenir plus que B.'],
  ['La boite rouge rentre dans la boite bleue. Laquelle a le plus grand volume ?', ['la boite rouge', 'la boite bleue', 'on ne peut pas savoir'], 'la boite bleue', 'Si une boite rentre dans l\'autre, elle prend moins de place : la boite bleue est la plus volumineuse.'],
  ['Une tour très haute de 8 cubes et un bloc de 3 couches de 2 × 2 cubes. Lequel a le plus grand volume ?', ['la tour', 'le bloc', 'ils ont le même volume'], 'le bloc', 'Je compte les cubes : la tour en a 8 ; le bloc a 3 couches de 4 cubes, 12 cubes. Le plus haut n\'est pas forcément le plus volumineux.'],
  ['On écrase une boule de pâte à modeler en galette. Son volume…', ['augmente', 'diminue', 'ne change pas'], 'ne change pas', 'On n\'a rien ajouté ni retiré : la forme change, le volume reste le même.'],
];
const UNITE = [['la place qu\'occupe une gomme', 'cm³'], ['la surface d\'un timbre', 'cm²'], ['la longueur d\'un crayon', 'cm'], ['la place qu\'occupe une boite d\'allumettes', 'cm³'], ['l\'aire d\'une carte postale', 'cm²'], ['la hauteur d\'une tasse', 'cm'], ['le volume d\'un dé', 'cm³']];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['compter', 'compter', 'unite', 'vie', 'probleme'], ['compter', 'comparer', 'meme', 'estimer', 'vie', 'probleme'], ['escalier', 'comparer', 'meme', 'estimer', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'compter') {
      const h = rangee(rnd, entre(rnd, 3, niveau ? 6 : 4), niveau ? 5 : 3);
      return { type, h, id: `c-${h.flat().join('')}`, enonce: `Chaque petit cube mesure <b>1 cm³</b>. Quel est le volume de cette construction (en cm³) ?${dessin(cubes(h))}`, saisie: true, bonne: String(total(h)) };
    }
    if (type === 'escalier') { // deux rangées pleines : des cubes cachés derrière
      const n = entre(rnd, 3, 5), h = [Array.from({ length: n }, (_, i) => n - i), Array.from({ length: n }, (_, i) => n - i)];
      return { type, h, id: `e-${n}`, enonce: `Chaque petit cube mesure <b>1 cm³</b>. Cet escalier a deux rangées pleines (des cubes sont cachés). Quel est son volume (en cm³) ?${dessin(cubes(h))}`, saisie: true, bonne: String(total(h)) };
    }
    if (type === 'unite') {
      const [quoi, u] = choisir(rnd, UNITE);
      return { type, quoi, u, id: `u-${quoi}`, enonce: `Pour mesurer <b>${quoi}</b>, quelle unité choisis-tu ?`, choix: ['cm', 'cm²', 'cm³'], bonne: u };
    }
    if (type === 'vie') { const [q, choix, bonne, pourquoi] = choisir(rnd, VIE); return situation({ id: `v-${q}`, question: q, choix: melanger([...choix], rnd), bonne, pourquoi }); }
    if (type === 'comparer') {
      const a = rangee(rnd, entre(rnd, 3, 5), 4), b = rangee(rnd, entre(rnd, 3, 5), 4), va = total(a), vb = total(b);
      if (a.flat().join() === b.flat().join()) return null;
      const choix = ['A', 'B', 'Elles ont le même volume.'];
      return { type, va, vb, id: `co-${a.flat().join('')}-${b.flat().join('')}`, enonce: `Quelle construction a le plus grand volume ?<span class="dessin"><span class="fig-ab"><b>A</b>${cubes(a)}</span><span class="fig-ab"><b>B</b>${cubes(b)}</span></span>`, choix, bonne: va > vb ? 'A' : vb > va ? 'B' : choix[2] };
    }
    if (type === 'meme') { // quelle construction a le même volume ?
      const v = choisir(rnd, [8, 12, 16, 18, 24]), dims = [];
      for (let x = 1; x <= v; x++) for (let y = 1; y <= x; y++) for (let z = 1; z <= 4; z++) if (x * y * z === v && x <= 6 && y <= 3) dims.push([x, y, z]);
      if (dims.length < 2) return null;
      const [d1, d2] = melanger(dims, rnd), autres = [d2[0] + 1, d2[1], d2[2]], faux = [d2[0], d2[1], d2[2] + 1];
      const txt = ([x, y, z]) => `${z} couche${z > 1 ? 's' : ''} de ${x} × ${y} cubes`;
      if (new Set([txt(d2), txt(autres), txt(faux)]).size < 3) return null;
      return { type, v, d1, d2, id: `m-${d1.join('')}-${d2.join('')}`, enonce: `Un bloc de <b>${txt(d1)}</b> a un volume de ${v} cm³. Quel autre bloc (fait de cubes de 1 cm³) a <b>le même volume</b> ?`, choix: melanger([txt(d2), txt(autres), txt(faux)], rnd), bonne: txt(d2) };
    }
    if (type === 'estimer') {
      const [o, v] = choisir(rnd, OBJETS), cands = [...new Set([v, v * 100, v % 100 === 0 ? v / 100 : v * 10000])];
      return { type, o, id: `es-${o}`, enonce: `Quel est le volume le plus plausible pour <b>${o}</b> ?`, choix: melanger(cands.map((x) => `${espacer(x)} cm³`), rnd), bonne: `${espacer(v)} cm³` };
    }
    // Problèmes : ajouter ou enlever des cubes, des étages pareils.
    const qui = prenom(rnd), sorte = choisir(rnd, niveau === 0 ? ['ajoute'] : ['ajoute', 'etages', 'retire']);
    if (sorte === 'ajoute') { const a = entre(rnd, 8, 30), b = entre(rnd, 3, 15); return probleme({ id: `pb-a-${a}-${b}`, histoire: `${qui} a fait une construction de ${a} cubes de 1 cm³. ${il(qui)[0].toUpperCase() + il(qui).slice(1)} ajoute encore ${b} cubes.`, question: 'Quel est maintenant le volume de sa construction, en cm³ ?', calcul: `${a} + ${b}`, bonne: String(a + b), cherche: 'le volume total : chaque cube vaut 1 cm³, j\'additionne.', etapes: [`${a} + ${b} = ${a + b}`], phrase: `La construction mesure ${a + b} cm³.` }); }
    if (sorte === 'etages') { const n = entre(rnd, 3, 7), c = entre(rnd, 4, 12); return probleme({ id: `pb-e-${n}-${c}`, histoire: `${qui} construit une tour de ${n} étages. Chaque étage est fait de ${c} cubes de 1 cm³.`, question: 'Quel est le volume de la tour, en cm³ ?', calcul: `${n} × ${c}`, bonne: String(n * c), cherche: `${n} étages pareils de ${c} cubes : une multiplication.`, etapes: [`${n} × ${c} = ${n * c}`], phrase: `La tour mesure ${n * c} cm³.` }); }
    const a = entre(rnd, 20, 60), b = entre(rnd, 4, a - 5);
    return probleme({ id: `pb-r-${a}-${b}`, histoire: `Une construction a un volume de ${a} cm³. ${qui} retire ${b} cubes de 1 cm³.`, question: 'Quel est le volume de ce qui reste, en cm³ ?', calcul: `${a} − ${b}`, bonne: String(a - b), cherche: 'ce qui reste : j\'enlève les cubes retirés.', etapes: [`${a} − ${b} = ${a - b}`], phrase: `Il reste ${a - b} cm³.` });
  });
}

export function estJuste(q, r) { return q.choix ? r === q.bonne : lireNombre(String(r ?? '').replace(/cm\s*3$/i, 'cm³')) === lireNombre(q.bonne); }

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'compter') return `<p>Je compte les cubes colonne par colonne : ${q.h[0].join(' + ')} = <b>${q.bonne} cm³</b>.</p>`;
  if (q.type === 'escalier') return `<p>Une rangée : ${q.h[0].join(' + ')} = ${q.bonne / 2} cubes. Deux rangées pareilles : ${q.bonne / 2} × 2 = <b>${q.bonne} cm³</b>.</p>`;
  if (q.type === 'unite') return `<p>Une longueur se mesure en cm, une surface en cm² (des carrés), la place qu'occupe un objet en cm³ (des cubes). Ici : <b>${q.u}</b>.</p>`;
  if (q.type === 'comparer') return `<p>Je compte les cubes : A en a ${q.va}, B en a ${q.vb}. Réponse : <b>${q.bonne.replace(/\.$/, '')}</b>.</p>`;
  if (q.type === 'meme') return `<p>Le volume ne dépend pas de la forme : je compte les cubes couche par couche. Une couche de ${q.d2[0]} × ${q.d2[1]} = ${q.d2[0] * q.d2[1]} cubes ; ${q.d2[2]} couche${q.d2[2] > 1 ? 's' : ''} : ${q.d2[0] * q.d2[1]} × ${q.d2[2]} = ${q.v} cubes, comme le premier bloc. Réponse : <b>${q.bonne}</b>.</p>`;
  return `<p>Je pense à la taille réelle de l'objet (1 cm³ est un cube de 1 cm de côté, plus petit qu'un dé à jouer). Réponse : <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
