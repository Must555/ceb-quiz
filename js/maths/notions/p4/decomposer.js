// P4 · Nombres et calculs · « Décomposer et recomposer les nombres » (référentiel FWB, 4e primaire, bloc 3.1, p. 74).
// Nombres jusqu'à 100 000 : décomposition additive (40 000 + 5 000 + 300 + 2), par rangs (4 DM + 5 UM + 3 C + 2 U),
// terme manquant, et au niveau Défi : rangs « qui débordent » (15 C = 1 UM + 5 C) et « combien de centaines en tout ».
import { espacer, chiffre, SIGLES, RANGS } from '../../lettres.js';
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, tableau, choisirType } from '../../outils.js';
import { prenom, deuxPrenoms, probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Recomposer dans l\'ordre', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Dans le désordre, avec des trous', emoji: '1f680' },
  { nom: 'Défi', detail: 'Échanges et « combien en tout »', emoji: '1f3c6' },
];

const rangs = (n) => [4, 3, 2, 1, 0].filter((r) => r < String(n).length);
// Termes non nuls, du plus grand rang au plus petit : [[r, chiffre], …]
const termes = (n) => rangs(n).map((r) => [r, chiffre(n, r)]).filter(([, c]) => c > 0);
export const decompositionAdditive = (n) => termes(n).map(([r, c]) => espacer(c * 10 ** r)).join(' + ');
export const decompositionRangs = (n) => termes(n).map(([r, c]) => `${c} ${SIGLES[r]}`).join(' + ');

function tirer(niveau, rnd) {
  if (niveau === 0) return entre(rnd, 1, 2) === 1 ? entre(rnd, 1000, 9999) : entre(rnd, 10000, 99999);
  const c = [entre(rnd, 1, 9), entre(rnd, 0, 9), entre(rnd, 0, 9), entre(rnd, 0, 9), entre(rnd, 0, 9)];
  if (niveau === 2 || rnd() < 0.5) c[entre(rnd, 1, 4)] = 0; // des rangs vides
  return Number(c.join(''));
}

const tableauNombre = (n) => tableau(rangs(n).map((r) => SIGLES[r]), rangs(n).map((r) => chiffre(n, r)));

function probleme2(niveau, rnd) {
  const qui = prenom(rnd);
  if (rnd() < 0.5) {
    // Billets et pièces : a × 100 € + b × 10 € + c × 1 € (au Défi, plus de 9 billets de 10 €).
    const a = entre(rnd, 1, 9), b = niveau === 2 ? entre(rnd, 10, 19) : entre(rnd, 1, 9), c = entre(rnd, 1, 9);
    const t = a * 100 + b * 10 + c;
    return probleme({ id: `pb-b-${a}-${b}-${c}`, histoire: `${qui} paie un vélo au prix exact avec ${a} billet${a > 1 ? 's' : ''} de 100 €, ${b} billet${b > 1 ? 's' : ''} de 10 € et ${c} pièce${c > 1 ? 's' : ''} de 1 €.`, question: 'Combien coute le vélo, en euros ?', calcul: `(${a} × 100) + (${b} × 10) + ${c}`, bonne: espacer(t),
      cherche: 'la somme de tous les billets et de toutes les pièces.', etapes: [`${a} × 100 = ${a * 100} ; ${b} × 10 = ${b * 10}`, `${a * 100} + ${b * 10} + ${c} = ${espacer(t)}`], phrase: `le vélo coute ${espacer(t)} €.` });
  }
  // Boites de 100 : combien de boites pleines ? (le nombre de centaines « en tout »)
  const n = entre(rnd, 1201, 9899);
  if (n % 100 === 0) return null;
  const boites = Math.floor(n / 100);
  return probleme({ id: `pb-c-${n}`, histoire: `Une usine a fabriqué ${espacer(n)} crayons. Elle les range par boites de 100 crayons.`, question: 'Combien de boites pleines peut-elle remplir ?', calcul: `(${n} − ${n % 100}) : 100`, implicites: [n % 100], bonne: String(boites),
    cherche: `combien de centaines il y a en tout dans ${espacer(n)}.`, etapes: [`1 millier = 10 centaines. Pour compter les centaines en tout, je cache les deux derniers chiffres : ${espacer(n).replace(/\d\d$/, '')}|${String(n % 100).padStart(2, '0')}.`, `Il y a ${boites} centaines en tout dans ${espacer(n)}, donc ${boites} boites de 100, et il reste ${n % 100} crayon${n % 100 > 1 ? 's' : ''}.`], phrase: `${boites} boites pleines (il reste ${n % 100} crayon${n % 100 > 1 ? 's' : ''}).` });
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['additive', 'rangs'], ['additive', 'rangs', 'qcm', 'manquant', 'probleme'], ['manquant', 'echange', 'combien', 'qcm', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'probleme') return probleme2(niveau, rnd);
    const n = tirer(niveau, rnd);
    if (type === 'additive' || type === 'rangs') {
      const t = termes(n).map(([r, c]) => (type === 'additive' ? espacer(c * 10 ** r) : `${c} ${SIGLES[r]}`));
      const ordre = niveau === 0 ? t : melanger([...t], rnd);
      return { type, id: `${type}-${n}`, n, enonce: `Quel nombre est égal à :${grand(ordre.join(' + '))}`, saisie: true, bonne: espacer(n) };
    }
    if (type === 'manquant') {
      const t = termes(n);
      const k = entre(rnd, 0, t.length - 1);
      const [r, c] = t[k];
      const affiche = t.map(([rr, cc], i) => (i === k ? '…' : espacer(cc * 10 ** rr))).join(' + ');
      return { type, id: `manquant-${n}-${r}`, n, r, enonce: `Complète :${grand(`${espacer(n)} = ${affiche}`)}`, saisie: true, bonne: espacer(c * 10 ** r) };
    }
    if (type === 'qcm') {
      const bonne = decompositionAdditive(n);
      const t = termes(n);
      // Pièges : un terme d'un rang trop petit, une classe oubliée (tout divisé par 10), un terme d'un rang trop grand.
      // Un terme glissé d'un rang ; refusé s'il tombe sur le rang d'un autre terme (distracteur trop facile).
      const decale = (k, d) => {
        const rs = t.map(([r], i) => (i === k ? r + d : r));
        if (new Set(rs).size < rs.length) return null;
        return t.map(([, c], i) => espacer(c * 10 ** rs[i])).join(' + ');
      };
      const autres = new Set();
      for (let k = t.length - 1; k >= 0 && autres.size < 2; k--) if (t[k][0] >= 1) autres.add(decale(k, -1));
      autres.add(t.map(([r, c]) => espacer(c * 10 ** Math.max(0, r - 1))).join(' + '));
      for (let k = 0; k < t.length && autres.size < 4; k++) if (t[k][0] <= 3) autres.add(decale(k, 1));
      autres.delete(bonne);
      autres.delete(null);
      const choix = melanger([bonne, ...[...autres].slice(0, 3)], rnd);
      if (choix.length < 4) return creerQuestion(niveau, new Set(), rnd); // nombre trop simple : on en prend un autre
      return { type, id: `qcm-${n}`, n, enonce: `Quelle est la bonne décomposition de ${grand(`${espacer(n)} ?`)}`, choix, bonne };
    }
    if (type === 'echange') {
      // Un rang « déborde » : 3 UM + 15 C + 4 U (15 centaines = 1 UM + 5 C).
      const r = entre(rnd, 1, 3);
      const gros = entre(rnd, 11, 19);
      const haut = entre(rnd, 1, r === 3 ? 8 : 9); // jamais plus de 100 000
      const bas = entre(rnd, 1, 9);
      const valeur = haut * 10 ** (r + 1) + gros * 10 ** r + bas * 10 ** (r - 1);
      const parts = [`${haut} ${SIGLES[r + 1]}`, `${gros} ${SIGLES[r]}`, `${bas} ${SIGLES[r - 1]}`];
      return { type, id: `echange-${haut}-${gros}-${bas}-${r}`, n: valeur, r, gros, enonce: `Quel nombre est égal à :${grand(parts.join(' + '))}`, saisie: true, bonne: espacer(valeur) };
    }
    // « combien » : combien de centaines (ou de dizaines, ou d'unités de mille) en tout ?
    const r = entre(rnd, 1, 3);
    const total = Math.floor(n / 10 ** r);
    return { type, id: `combien-${n}-${r}`, n, r, enonce: `Combien y a-t-il ${/^[aeiouéu]/.test(RANGS[r]) ? 'd\'' : 'de '}<b>${RANGS[r]}</b> en tout dans ${grand(`${espacer(n)} ?`)}`, saisie: true, bonne: espacer(total) };
  });
}

export function estJuste(q, reponse) {
  if (q.choix) return reponse === q.bonne;
  return lireNombre(reponse) === lireNombre(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'echange') {
    const r = q.r, plus = Math.floor(q.gros / 10), reste = q.gros % 10;
    return `<p>${q.gros} ${SIGLES[r]}, c'est ${plus} ${SIGLES[r + 1]} et ${reste} ${SIGLES[r]} : 10 ${RANGS[r]} font 1 ${RANGS[r + 1].replace(/s\b/g, '')}.</p>${tableauNombre(q.n)}<p>Le nombre est <b>${espacer(q.n)}</b>.</p>`;
  }
  if (q.type === 'combien') {
    const total = Math.floor(q.n / 10 ** q.r);
    return `<p>Pour compter les ${RANGS[q.r]} <b>en tout</b>, on prend tous les chiffres à partir du rang des ${RANGS[q.r]}, vers la gauche :</p>${tableauNombre(q.n)}<p>Dans ${espacer(q.n)}, il y a <b>${espacer(total)}</b> ${RANGS[q.r]} en tout (le <b>chiffre</b> des ${RANGS[q.r]} est seulement ${chiffre(q.n, q.r)}).</p>`;
  }
  return `<p>Place chaque chiffre à son rang dans le tableau :</p>${tableauNombre(q.n)}<p>${espacer(q.n)} = ${decompositionAdditive(q.n)} = ${decompositionRangs(q.n)}.</p>${/0/.test(String(q.n).slice(1)) ? '<p>Un rang vide s\'écrit avec un <b>0</b>.</p>' : ''}`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'combien' ? `Il y a bien ${q.bonne} ${RANGS[q.r]} en tout.` : `${espacer(q.n)} = ${decompositionAdditive(q.n)}.`);
