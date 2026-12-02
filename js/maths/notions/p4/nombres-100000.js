// P4 · Nombres et calculs · « Les nombres jusqu'à 100 000 » (référentiel FWB, 4e primaire, bloc 3.1, p. 73-74).
// Exercices générés : 3 niveaux, 10 questions par série, jamais deux fois le même nombre dans une série.
import { enLettres, espacer, chiffre, RANGS, SIGLES } from '../../lettres.js';
import { lireNombre, choisirType } from '../../outils.js';
import { prenom, deuxPrenoms, probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Nombres jusqu\'à 9 999', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Nombres jusqu\'à 99 999', emoji: '1f680' },
  { nom: 'Défi', detail: 'Avec des zéros et des pièges', emoji: '1f3c6' },
];

const entre = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
const melanger = (t, rnd) => { for (let i = t.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [t[i], t[k]] = [t[k], t[i]]; } return t; };

export function tirerNombre(niveau, rnd = Math.random) {
  if (niveau === 0) return entre(rnd, 1000, 9999);
  if (niveau === 1) return entre(rnd, 10000, 99999);
  // Défi : 5 chiffres dont au moins un zéro après le premier chiffre.
  const c = [entre(rnd, 1, 9), entre(rnd, 0, 9), entre(rnd, 0, 9), entre(rnd, 0, 9), entre(rnd, 0, 9)];
  c[entre(rnd, 1, 4)] = 0;
  if (rnd() < 0.5) c[entre(rnd, 1, 4)] = 0;
  return Number(c.join(''));
}

// Trois nombres faux mais vraisemblables : zéros oubliés, zéro déplacé ou en trop (pièges), puis voisins.
export function troisAutres(n, pieges, rnd = Math.random) {
  const s = String(n);
  const piegesZero = pieges ? melanger([Number(s.replace(/0/g, '')), Number(s.replace(/0/, '')), Number(s.slice(0, -1)),
    Number(s.slice(0, 2) + '0' + s.slice(2, 4)), Number(s[0] + s.slice(2) + '0')], rnd) : [];
  const voisins = melanger([1, 10, 100, 1000, 10000].flatMap((p) => [n + p, n - p]), rnd);
  const autres = [];
  for (const x of [...piegesZero.slice(0, 2), ...voisins, ...piegesZero.slice(2)]) {
    if (Number.isInteger(x) && x > 0 && x <= 100000 && x !== n && !autres.includes(x)) autres.push(x);
    if (autres.length === 3) break;
  }
  return autres;
}

const grand = (t) => `<span class="grand">${t}</span>`;

// [début, unité, ajout (p = nombre ajouté), question]
const LIEUX = [
  ['Une ville compte', 'habitants', (p) => `Cette année, ${p} nouveaux habitants s'installent.`, 'Combien d\'habitants la ville compte-t-elle maintenant ?'],
  ['Le stade peut accueillir', 'spectateurs', (p) => `On construit ${p} places de plus.`, 'Combien de spectateurs le stade peut-il accueillir maintenant ?'],
  ['La bibliothèque de la ville possède', 'livres', (p) => `Elle achète ${p} nouveaux livres.`, 'Combien de livres possède-t-elle maintenant ?'],
  ['Une voiture coute', 'euros', (p) => `Avec les options, elle coute ${p} euros de plus.`, 'Quel est son nouveau prix, en euros ?'],
  ['Un camion a déjà roulé', 'kilomètres', (p) => `Ce mois-ci, il roule encore ${p} kilomètres.`, 'Combien de kilomètres a-t-il roulé en tout ?'],
];
// Problème : un grand nombre dans la vie de tous les jours.
function probleme1(niveau, rnd) {
  const [debut, unite, ajout, question] = LIEUX[Math.floor(rnd() * LIEUX.length)];
  const n = niveau === 1 ? 10000 + Math.floor(rnd() * 89999) : tirerNombre(2, rnd);
  if (rnd() < 0.5) {
    return probleme({ id: `pb-l-${n}`, histoire: `${debut} ${enLettres(n)} ${unite}.`, question: 'Écris ce nombre en chiffres.', bonne: espacer(n), lettres: n,
      cherche: 'le nombre écrit en chiffres.', etapes: [`Avant « mille » : ${Math.floor(n / 1000)} ; après « mille » : ${String(n % 1000).padStart(3, '0')}.`], phrase: `${espacer(n)} ${unite}.` });
  }
  const p = [10, 100, 1000][Math.floor(rnd() * 3)];
  if (n + p > 100000 || (unite === 'euros' && p === 10)) return null;
  return probleme({ id: `pb-p-${n}-${p}`, histoire: `${debut} ${espacer(n)} ${unite}. ${ajout(espacer(p))}`, question, calcul: `${n} + ${p}`, bonne: espacer(n + p),
    cherche: `le nombre ${/^[aeiouéh]/.test(unite) ? 'd\'' : 'de '}${unite} après en avoir ajouté ${espacer(p)}.`, etapes: [`Ajouter ${espacer(p)}, c'est ajouter 1 au rang des ${RANGS[String(p).length - 1]} (attention aux échanges si ce rang vaut 9).`, `${espacer(n)} + ${espacer(p)} = ${espacer(n + p)}`], phrase: `${espacer(n + p)} ${unite}.` });
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const veut = (t) => !deja.genres || deja.genres.has(t); // un seul type d'exercice (menu)
  if (niveau > 0 && veut('probleme') && (deja.genres || rnd() < 0.2)) { let q, essai = 0; do { q = probleme1(niveau, rnd); } while ((!q || deja.has(q.id)) && ++essai < 2000); if (!q) throw new Error('Aucune question n\'a pu être fabriquée'); deja.add(q.id); return q; }
  const types = [['chiffres', 'rang'], ['chiffres', 'rang', 'lettres'], ['chiffres', 'zeros', 'lettres']][niveau].filter(veut);
  if (!types.length) throw new Error('Aucune question n\'a pu être fabriquée');
  let n;
  do { n = tirerNombre(niveau, rnd); } while (deja.has(n));
  deja.add(n);
  const id = n;
  const type = choisirType(rnd, types);
  if (type === 'chiffres') return { type, id, n, enonce: `Écris ce nombre en chiffres :${grand(enLettres(n))}`, saisie: true, bonne: espacer(n) };
  if (type === 'rang') {
    const r = entre(rnd, 0, String(n).length - 1);
    return { type, id, n, r, enonce: `Dans ${grand(espacer(n))}quel est le chiffre des <b>${RANGS[r]}</b> ?`, saisie: true, bonne: String(chiffre(n, r)) };
  }
  if (type === 'lettres') {
    const choix = melanger([n, ...troisAutres(n, niveau === 2, rnd)], rnd);
    return { type, id, n, enonce: `Comment lit-on ${grand(`${espacer(n)} ?`)}`, choix: choix.map(enLettres), bonne: enLettres(n) };
  }
  const choix = melanger([n, ...troisAutres(n, true, rnd)], rnd);
  return { type, id, n, enonce: `Voici un nombre écrit en lettres :${grand(enLettres(n))}Quel est ce nombre en chiffres ?`, choix: choix.map((x) => espacer(x)), bonne: espacer(n) };
}

// Réponse tapée : on accepte « 45302 », « 45 302 », « 45.302 ».
const net = (x) => String(x).replace(/[\s  .]/g, '');
export const estJuste = (q, reponse) => (q.choix ? reponse === q.bonne : q.type === 'probleme' ? lireNombre(reponse) === lireNombre(q.bonne) : net(reponse) === net(q.bonne));

function tableauMini(n) {
  const rs = [5, 4, 3, 2, 1, 0].filter((r) => r < String(n).length);
  return `<span class="mini" style="grid-template-columns:repeat(${rs.length},auto)">${rs.map((r) => `<span class="t">${SIGLES[r]}</span>`).join('')}${rs.map((r) => `<span>${chiffre(n, r)}</span>`).join('')}</span>`;
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'rang') return `<p>Place le nombre dans le tableau, rang par rang, en partant de la droite :</p>${tableauMini(q.n)}<p>Le chiffre des ${RANGS[q.r]} est <b>${chiffre(q.n, q.r)}</b>.</p>`;
  const m = Math.floor(q.n / 1000), s = q.n % 1000;
  const avant = m === 1 ? 'on dit seulement « mille » : <b>1</b> dans la classe des mille' : `Avant « mille » : <b>${m}</b> (classe des mille)`;
  const apres = s === 0 ? 'Rien après « mille » : la classe des unités simples s\'écrit <b>000</b>' : `Après « mille » : <b>${String(s).padStart(3, '0')}</b> (classe des unités simples, toujours 3 chiffres)`;
  return `<p>${avant[0].toUpperCase()}${avant.slice(1)}. ${apres}.</p>${tableauMini(q.n)}<p><b>${espacer(q.n)}</b> se lit « ${enLettres(q.n)} ».</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'rang' ? '' : `${espacer(q.n)} = ${enLettres(q.n)}.`);
