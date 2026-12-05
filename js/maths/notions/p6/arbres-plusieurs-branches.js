// P6 · Données et logique · « Arbres à plusieurs branches ; ensembles »
// (référentiel FWB, 6e primaire, bloc 4.1 : trier (a ou n'a pas) et classer ; arbre à plusieurs branches, critères
// successifs ; trois ensembles avec intersections). Nouveau en 6e : trier ou classer ?, l'arbre à plusieurs branches,
// compter les possibilités (chaque choix va avec chaque autre). Exercices repris de 5e (trois ensembles) et de 4e
// (arbre à trois questions).
import { choisir, melanger, entre } from '../../outils.js';
import { arbre6 } from '../../dessins-p6geo.js';
import { dessin, situation } from '../p4/geo.js';
import * as P4 from '../p4/trier-trois-criteres.js';
import * as P5 from '../p5/trois-ensembles-croisent.js';
import { lecon } from './geo6.js';

export const SANS_PROBLEME = true;
export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Trier ou classer, lire un chemin', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le critère, les trois ensembles', emoji: '1f680' },
  { nom: 'Défi', detail: 'Compter les possibilités', emoji: '1f3c6' },
];
// [nom, pattes, vole, plumes]
const ANIMAUX = [
  ['le serpent', 0, false, false], ['le poisson', 0, false, false], ['l\'escargot', 0, false, false],
  ['le pigeon', 2, true, true], ['l\'aigle', 2, true, true], ['le canard', 2, true, true], ['l\'autruche', 2, false, true], ['le manchot', 2, false, true],
  ['le chat', 4, false, false], ['le chien', 4, false, false], ['le cheval', 4, false, false], ['le lapin', 4, false, false], ['la vache', 4, false, false],
  ['l\'abeille', 6, true, false], ['le papillon', 6, true, false], ['la mouche', 6, true, false], ['la fourmi', 6, false, false],
  ['l\'araignée', 8, false, false],
];
const pattes = (n) => `${n} patte${n > 1 ? 's' : ''}`;
// Arbre : 1re question « Combien de pattes ? » ; 2e question « Vole-t-il ? » seulement si les deux réponses existent.
function arbreAnimaux(liste) {
  const ns = [...new Set(liste.map((a) => a[1]))].sort((a, b) => a - b), feuilles = [];
  const branches = ns.map((n) => {
    const ici = liste.filter((a) => a[1] === n), v = ici.filter((a) => a[2]), nv = ici.filter((a) => !a[2]);
    if (v.length && nv.length) return { t: pattes(n), sous: [['oui', v, true], ['non', nv, false]].map(([t, g, vole]) => { feuilles.push([n, vole]); return { t, f: String(feuilles.length) }; }) };
    feuilles.push([n, null]); return { t: pattes(n), f: String(feuilles.length) };
  });
  return { branches, feuilles };
}
const CRITERES = [
  ['« Vole-t-il ? »', (a) => a[2]], ['« A-t-il 4 pattes ? »', (a) => a[1] === 4], ['« A-t-il des plumes ? »', (a) => a[3]], ['« A-t-il 6 pattes ? »', (a) => a[1] === 6],
];
const TRI = [
  ['On sépare les jetons en « rouges » et « pas rouges ».', 'trier'], ['On sépare les nombres pairs des nombres impairs.', 'trier'],
  ['On sépare les animaux qui volent de ceux qui ne volent pas.', 'trier'], ['On sépare les élèves qui portent des lunettes des autres.', 'trier'],
  ['On range les livres selon leur couleur : rouge, bleu, vert ou jaune.', 'classer'], ['On range les élèves selon leur moyen de transport : à pied, à vélo, en bus, en voiture.', 'classer'],
  ['On range les animaux selon leur nombre de pattes : 0, 2, 4, 6 ou 8.', 'classer'], ['On range les élèves selon leur saison de naissance : hiver, printemps, été, automne.', 'classer'],
];
const CHOIX = [
  ['entrées', 'plats', 'Au restaurant, on choisit une entrée, puis un plat.', 'menus', 'Chacune', 'chacun'],
  ['t-shirts', 'shorts', 'Pour le sport, Lucas choisit un t-shirt, puis un short.', 'tenues', 'Chacun', 'chacun'],
  ['parfums de glace', 'sortes de cornet', 'Chez le glacier, Emma choisit un parfum, puis une sorte de cornet.', 'glaces', 'Chacun', 'chacune'],
  ['couleurs de vélo', 'couleurs de casque', 'Théo choisit la couleur de son vélo, puis celle de son casque.', 'choix', 'Chacune', 'chacune'],
];
const propres = {
  trier: (niveau, rnd) => { const [d, r] = choisir(rnd, TRI); return situation({ id: `t-${d}`, question: `${d} Est-ce trier ou classer ?`, choix: ['trier', 'classer'], bonne: r, pourquoi: r === 'trier' ? 'Il y a deux groupes : ceux qui ont la propriété, et ceux qui ne l\'ont pas. C\'est trier.' : 'Il y a plusieurs groupes, un pour chaque réponse. C\'est classer.' }); },
  chemin: (niveau, rnd) => {
    const liste = melanger([...ANIMAUX], rnd).slice(0, niveau === 0 ? 7 : 9), { branches, feuilles } = arbreAnimaux(liste);
    if (branches.length < 3 || !branches.some((b) => b.sous)) return null;
    const a = choisir(rnd, liste), k = feuilles.findIndex(([n, v]) => n === a[1] && (v === null || v === a[2])) + 1;
    return { type: 'chemin', a: a[0], n: a[1], vole: a[2], double: feuilles[k - 1][1] !== null, id: `c-${a[0]}-${feuilles.map((f) => f.join('')).join('|')}`, enonce: `Dans quel bout de branche va <b>${a[0]}</b> ?${dessin(arbre6(['Combien de pattes ?', 'Vole-t-il ?'], branches))}`, choix: feuilles.map((_, i) => String(i + 1)), bonne: String(k) };
  },
  groupes: (niveau, rnd) => {
    const liste = melanger([...ANIMAUX], rnd).slice(0, 9), { branches, feuilles } = arbreAnimaux(liste);
    if (branches.length < 3 || !branches.some((b) => b.sous)) return null;
    const vide = branches.map((b) => (b.sous ? { ...b, sous: b.sous.map((s) => ({ ...s, f: '' })) } : { ...b, f: '' }));
    return { type: 'groupes', id: `g-${feuilles.map((f) => f.join('')).join('|')}`, enonce: `On trie des animaux avec cet arbre. Combien de groupes y a-t-il au bout des branches ?${dessin(arbre6(['Combien de pattes ?', 'Vole-t-il ?'], vide))}`, saisie: true, bonne: feuilles.length };
  },
  critere: (niveau, rnd) => {
    const [nom, f] = choisir(rnd, CRITERES), oui = melanger(ANIMAUX.filter(f), rnd).slice(0, 3), non = melanger(ANIMAUX.filter((a) => !f(a)), rnd).slice(0, 3);
    if (oui.length < 2) return null;
    const groupe = [...oui, ...non], faux = CRITERES.filter(([n, g]) => n !== nom && !groupe.every((a) => g(a) === f(a)) && !groupe.every((a) => g(a) !== f(a)));
    if (faux.length < 2) return null;
    const deux = melanger(faux, rnd).slice(0, 2).map((c) => c[0]);
    return situation({ id: `k-${nom}-${groupe.map((a) => a[0]).join()}`, question: `D'un côté : ${oui.map((a) => a[0]).join(', ')}. De l'autre : ${non.map((a) => a[0]).join(', ')}. Quel est le critère ?`, choix: melanger([nom, ...deux], rnd), bonne: nom, pourquoi: `Les animaux du premier groupe répondent « oui » à la question ${nom}. Ceux de l'autre répondent « non ».` });
  },
  possibilites: (niveau, rnd) => {
    const [x, y, phrase, quoi, ch1, ch2] = choisir(rnd, CHOIX), a = entre(rnd, 2, niveau === 2 ? 5 : 4), b = entre(rnd, 2, 3);
    return { type: 'possibilites', a, b, x, y, quoi, ch1, ch2, id: `p-${x}-${a}-${b}`, enonce: `${phrase} Il y a ${a} ${x} et ${b} ${y}. ${quoi === 'choix' ? 'Combien de choix différents Théo peut-il faire ?' : `Combien de ${quoi} différent${quoi === 'glaces' || quoi === 'tenues' ? 'e' : ''}s peut-on faire ?`}`, saisie: true, bonne: a * b };
  },
};
export const { creerQuestion, estJuste, explication, bravo, texte } = lecon({
  propres,
  repris: { zone: [P5, 0, 'zone'], seul: [P5, 0, 'seul'], et: [P5, 1, 'et'], mais: [P5, 2, 'mais'], arbre: [P4, [1, 1, 2], 'arbre'] },
  plan: [['trier', 'chemin', 'zone', 'seul', 'chemin'], ['critere', 'chemin', 'et', 'groupes', 'arbre', 'possibilites'], ['possibilites', 'mais', 'critere', 'groupes', 'arbre', 'possibilites']],
  explication: (q) => {
    if (q.type === 'chemin') return `<p>D'abord, ${q.a} a ${pattes(q.n)} : je suis la branche « ${pattes(q.n)} ». ${q.double ? `Ensuite, est-ce que cet animal vole ? ${q.vole ? 'Oui' : 'Non'} : je suis la branche « ${q.vole ? 'oui' : 'non'} ». ` : 'Cette branche ne se sépare pas. '}J'arrive au bout <b>${q.bonne}</b>.</p>`;
    if (q.type === 'groupes') return `<p>Chaque bout de branche est un groupe. Je compte les bouts, tout à droite : il y en a <b>${q.bonne}</b>.</p>`;
    return `<p>Je fais un arbre. ${q.ch1} des ${q.a} ${q.x} ouvre ${q.b} branches, une pour ${q.ch2} des ${q.y}. ${q.a} fois ${q.b} branches : ${q.a} × ${q.b} = <b>${q.bonne}</b>.</p><p>Additionner ${q.a} + ${q.b} serait faux : chaque choix va avec chaque autre.</p>`;
  },
});
