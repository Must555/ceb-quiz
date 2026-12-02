// P1 · Données et logique · « Trier et classer ; ensembles et tableaux »
// (référentiel FWB, 1re primaire, bloc 4.1, p. 34 : trier (a / n'a pas), classer selon 3 caractéristiques au plus,
// trouver le critère, ensembles disjoints, tableau à double entrée, question à réponse oui/non).
import { choisir, melanger, sansDoublon, entre } from '../../outils.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { jeton, ensembles, tableau2 } from '../../dessins-geo.js';
import { estJuste, dessin, situation } from './commun.js';

export { estJuste };

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Dans quel paquet ?', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'La règle du tri, le tableau', emoji: '1f680' },
  { nom: 'Défi', detail: 'Couleur, forme ou taille ? Compter dans le tableau', emoji: '1f3c6' },
];

const FORMES = ['carre', 'disque', 'triangle'], COUL = ['rouge', 'bleu', 'jaune'];
const NF = { carre: 'carrés', disque: 'disques', triangle: 'triangles' }, NF1 = { carre: 'carré', disque: 'disque', triangle: 'triangle' };
const NC = { rouge: 'rouges', bleu: 'bleus', jaune: 'jaunes' };
const objet = (rnd, fixe = {}) => ({ forme: choisir(rnd, FORMES), couleur: choisir(rnd, COUL), grand: rnd() < 0.5, ...fixe });
const valeur = (o, c) => (c === 'taille' ? (o.grand ? 'grand' : 'petit') : o[c]);
const NOM_CRIT = { couleur: 'La couleur', forme: 'La forme', taille: 'La taille' };

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['paquet', 'paquet', 'ou-va'], ['regle', 'tableau', 'ou-va', 'oui-non'], ['regle', 'total', 'tableau', 'oui-non']][niveau];
  return sansDoublon(deja, () => {
    const type = choisir(rnd, types);
    if (type === 'paquet') {
      // Classer par forme (ou couleur) : 3 paquets.
      const c = choisir(rnd, ['forme', 'couleur']), vals = c === 'forme' ? FORMES : COUL;
      const groupes = vals.map((v) => [c === 'forme' ? NF[v][0].toUpperCase() + NF[v].slice(1) : NC[v][0].toUpperCase() + NC[v].slice(1), Array.from({ length: 2 }, () => objet(rnd, { [c]: v, grand: true }))]);
      const n = objet(rnd, { grand: true });
      return { type, c, n, id: `p-${c}-${n.forme}-${n.couleur}`, enonce: `On range par ${c}. Dans quel paquet va cet objet ?${dessin(jeton(n))}${dessin(ensembles(groupes))}`, choix: groupes.map((g) => g[0]), bonne: groupes[vals.indexOf(n[c])][0] };
    }
    if (type === 'ou-va') {
      const c = choisir(rnd, ['forme', 'couleur']), v = choisir(rnd, c === 'forme' ? FORMES : COUL);
      const nom = c === 'forme' ? NF[v] : NC[v];
      const oui = Array.from({ length: 3 }, () => objet(rnd, { [c]: v, grand: true }));
      const non = Array.from({ length: 3 }, () => { let o; do { o = objet(rnd, { grand: true }); } while (o[c] === v); return o; });
      let n = objet(rnd, { grand: true });
      if (rnd() < 0.5) n = objet(rnd, { [c]: v, grand: true }); else while (n[c] === v) n = objet(rnd, { grand: true });
      const A = nom[0].toUpperCase() + nom.slice(1), B = c === 'forme' ? `Pas des ${nom}` : `Pas ${nom}`;
      return { type, c, v, n, id: `o-${c}-${v}-${n.forme}-${n.couleur}`, enonce: `Dans quel ensemble va cet objet ?${dessin(jeton(n))}${dessin(ensembles([[A, oui], [B, non]]))}`, choix: [A, B], bonne: n[c] === v ? A : B };
    }
    if (type === 'regle') {
      const crits = niveau === 2 ? ['couleur', 'forme', 'taille'] : ['couleur', 'forme'];
      const c = choisir(rnd, crits), autres = crits.filter((x) => x !== c);
      const vals = c === 'couleur' ? melanger([...COUL], rnd).slice(0, 2) : c === 'forme' ? melanger([...FORMES], rnd).slice(0, 2) : ['grand', 'petit'];
      const g = vals.map((v) => Array.from({ length: 3 }, () => { const o = objet(rnd); if (c === 'taille') o.grand = v === 'grand'; else o[c] = v; if (niveau < 2) o.grand = true; return o; }));
      // La règle doit être la seule qui sépare les deux ensembles.
      for (const a of autres) { const s0 = new Set(g[0].map((o) => valeur(o, a))), s1 = new Set(g[1].map((o) => valeur(o, a))); if ([...s0].every((x) => !s1.has(x))) return null; }
      return { type, c, id: `r-${c}-${g.flat().map((o) => o.forme[0] + o.couleur[0] + (o.grand ? 'G' : 'p')).join('')}`, enonce: `On a fait deux ensembles. Quelle est la règle de ce tri ?${dessin(ensembles([['?', g[0]], ['?', g[1]]]))}`, choix: crits.map((x) => NOM_CRIT[x]), bonne: NOM_CRIT[c] };
    }
    // Tableau à double entrée : couleurs (lignes) × formes (colonnes), nombre d'objets dans chaque case.
    const T = COUL.map(() => FORMES.map(() => entre(rnd, 0, niveau === 2 ? 6 : 5)));
    if (type === 'tableau') {
      const i = entre(rnd, 0, 2), j = entre(rnd, 0, 2);
      return { type, T, i, j, id: `t-${T.flat().join('')}-${i}${j}`, enonce: `Combien de <b>${NF[FORMES[j]]} ${NC[COUL[i]]}</b> ?${dessin(tableau2(COUL.map((c) => jeton({ forme: 'disque', couleur: c }) + c), FORMES.map((f) => jeton({ forme: f, couleur: 'jaune' }).replace(/#f6c445/g, 'var(--panel)') + NF1[f]), T))}`, consigneVoix: `Combien de ${NF[FORMES[j]]} ${NC[COUL[i]]} ? Regarde le tableau.`, saisie: true, bonne: String(T[i][j]) };
    }
    if (type === 'total') {
      const i = entre(rnd, 0, 2), tot = T[i].reduce((s, x) => s + x, 0);
      if (tot > 20) return null;
      return { type, T, i, id: `to-${T.flat().join('')}-${i}`, enonce: `Combien d'objets <b>${NC[COUL[i]]}</b> en tout ?${dessin(tableau2(COUL.map((c) => jeton({ forme: 'disque', couleur: c }) + c), FORMES.map((f) => NF1[f]), T))}`, consigneVoix: `Combien d'objets ${NC[COUL[i]]} en tout ? Regarde le tableau.`, saisie: true, bonne: String(tot) };
    }
    // Question oui / non posée à la classe.
    const q = choisir(rnd, ['As-tu un chat ?', 'Aimes-tu les épinards ?', 'Viens-tu à l\'école à pied ?', 'As-tu un frère ?', 'Sais-tu nager ?']);
    const oui = entre(rnd, 3, 12), non = entre(rnd, 3, 20 - oui);
    if (oui === non) return null;
    if (rnd() < 0.5) return probleme({ id: `on-${q}-${oui}-${non}`, histoire: `On a posé une question à tous les enfants de la classe : « ${q} » Oui : ${oui} enfants. Non : ${non} enfants.`, question: 'Combien d\'enfants ont répondu ?', calcul: `${oui} + ${non}`, bonne: String(oui + non), cherche: 'tous les enfants : ceux qui ont dit oui et ceux qui ont dit non.', etapes: [`${oui} + ${non} = ${oui + non}`], phrase: `${oui + non} enfants ont répondu.`, oui, non });
    return situation({ id: `onp-${q}-${oui}-${non}`, histoire: `On a posé une question à tous les enfants de la classe : « ${q} » Oui : ${oui} enfants. Non : ${non} enfants.`, question: 'Quelle réponse a été donnée le plus souvent ?', choix: ['Oui', 'Non'], bonne: oui > non ? 'Oui' : 'Non', pourquoi: `${Math.max(oui, non)} est plus grand que ${Math.min(oui, non)} : « ${oui > non ? 'oui' : 'non'} » a été dit le plus souvent.` });
  });
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'paquet') return `<p>On range par ${q.c}. Cet objet est ${q.c === 'forme' ? `un ${NF1[q.n.forme]}` : q.n.couleur} : il va dans le paquet <b>${q.bonne}</b>.</p>`;
  if (q.type === 'ou-va') return `<p>Je regarde seulement ${q.c === 'forme' ? 'la forme' : 'la couleur'} : cet objet ${q.n[q.c] === q.v ? 'est' : 'n\'est pas'} ${q.c === 'forme' ? `un ${NF1[q.v]}` : q.v}. Il va dans <b>${q.bonne}</b>.</p>`;
  if (q.type === 'regle') return `<p>Dans chaque ensemble, tous les objets ont la même ${q.c === 'couleur' ? 'couleur' : q.c === 'forme' ? 'forme' : 'taille'} : la règle, c'est <b>${q.bonne.toLowerCase()}</b>.</p>`;
  if (q.type === 'tableau') return `<p>Je prends la ligne « ${COUL[q.i]} » et la colonne « ${NF1[FORMES[q.j]]} ». Dans la case où elles se croisent : <b>${q.T[q.i][q.j]}</b>.</p>`;
  return `<p>J'additionne toute la ligne « ${COUL[q.i]} » : ${q.T[q.i].join(' + ')} = <b>${q.bonne}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
