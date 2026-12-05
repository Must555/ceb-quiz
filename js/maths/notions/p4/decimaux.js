// P4 · Nombres et calculs · « Dixièmes, centièmes, millièmes ; la droite graduée »
// (référentiel FWB, 4e primaire, bloc 3.1, p. 73-74 : partie non entière jusqu'aux millièmes ; placer des nombres
// limités au dixième sur une droite graduée ou dans un tableau de 0 à 10 ; encadrer un décimal à l'unité près ;
// bloc 2.4, p. 71 : 1/10, 1/100, 1/1000).
// Les décimaux sont manipulés en entiers de millièmes pour éviter les erreurs d'arrondi.
import { espacer } from '../../lettres.js';
import { entre, choisir, melanger, sansDoublon, lireNombre, fmt, grand, tableau, choisirType } from '../../outils.js';
import { prenom, deuxPrenoms, probleme, explicationProbleme, il } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Les dixièmes', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Dixièmes et centièmes', emoji: '1f680' },
  { nom: 'Défi', detail: 'Jusqu\'aux millièmes, avec des zéros', emoji: '1f3c6' },
];

const NOMS = ['dixième', 'centième', 'millième'];
const pl = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
// Nombre en millièmes → écriture « 12,345 » (sans zéros inutiles à droite).
export function ecrire(m) {
  let k = 3, v = m;
  while (k > 0 && v % 10 === 0) { v /= 10; k--; }
  return fmt(v, k);
}
const chiffreDec = (m, i) => Math.floor(m / 10 ** (2 - i)) % 10; // i = 0 dixièmes, 1 centièmes, 2 millièmes
const frac = (num, den) => `<span class="frac"><span>${num}</span><span>${espacer(den)}</span></span>`;

// Un décimal selon le niveau : [unités, chiffres après la virgule]
function tirer(niveau, rnd, zeros = false) {
  const u = entre(rnd, 0, niveau === 0 ? 9 : 99);
  const nb = niveau === 0 ? 1 : niveau === 1 ? entre(rnd, 1, 2) : entre(rnd, 2, 3);
  const d = Array.from({ length: nb }, () => entre(rnd, 0, 9));
  d[nb - 1] = entre(rnd, 1, 9); // le dernier chiffre n'est jamais 0
  if (zeros && nb > 1) d[0] = 0;
  return u * 1000 + d.reduce((s, c, i) => s + c * 10 ** (2 - i), 0);
}

// Tableau U, d, c, m : colonnes jusqu'au dernier chiffre utile (2,4 → U d ; 4,07 → U d c).
function tableauDec(m) {
  const u = Math.floor(m / 1000);
  const nbDec = Math.max(1, (ecrire(m).split(',')[1] ?? '').length);
  const cols = [...(u >= 10 ? ['D'] : []), 'U', ...['d', 'c', 'm'].slice(0, nbDec)];
  const val = [...(u >= 10 ? [Math.floor(u / 10)] : []), u % 10, ...[0, 1, 2].slice(0, nbDec).map((i) => chiffreDec(m, i))];
  return tableau(cols, val);
}
const legende = (m) => `<p>Dans le tableau (${m >= 10000 ? 'D = dizaines, ' : ''}U = unités, d = dixièmes, c = centièmes, m = millièmes) :</p>`;

// Droite graduée de a à a + 1, partagée en dixièmes ; flèche sur le k-ième trait.
function droiteSvg(a, k) {
  const x = (i) => 20 + i * 36;
  const traits = Array.from({ length: 11 }, (_, i) => `<line x1="${x(i)}" y1="${i % 5 === 0 ? 30 : 36}" x2="${x(i)}" y2="56" stroke="currentColor" stroke-width="${i % 10 === 0 ? 3 : 2}"/>`).join('');
  return `<svg class="droite" viewBox="0 0 400 96" role="img" aria-label="Droite graduée de ${a} à ${a + 1}, partagée en 10 parts égales ; une flèche montre un trait.">
<line x1="10" y1="46" x2="390" y2="46" stroke="currentColor" stroke-width="2"/>${traits}
<text x="${x(0)}" y="82" text-anchor="middle" font-size="20" font-weight="700" fill="currentColor">${a}</text><text x="${x(10)}" y="82" text-anchor="middle" font-size="20" font-weight="700" fill="currentColor">${a + 1}</text>
<path d="M${x(k)} 26 l-9 -16 h18 z" fill="#e0a40f"/></svg>`;
}

// Mesures de la vie courante : (prénom, mesure écrite) → phrase.
const MESURES = [
  [(q, m) => `${q} a couru ${m} de kilomètre.`, 'km'],
  [(q, m) => `${q} a acheté un ruban de ${m} de mètre.`, 'm'],
  [(q, m) => `${q} a versé ${m} de litre d'eau dans l'arrosoir.`, 'l'],
  [(q, m) => `Le sac de pommes de terre de ${q} pèse ${m} de kilogramme.`, 'kg'],
];
function probleme4(niveau, rnd) {
  const qui = prenom(rnd);
  if (rnd() < 0.5) {
    // « 2 km et 7 dixièmes de km » → 2,7 ; au Défi : des centièmes, parfois sans dixièmes (1,05).
    const [phrase, u] = MESURES[Math.floor(rnd() * MESURES.length)];
    const e = entre(rnd, 1, 9);
    const cent = niveau === 2;
    const d = cent ? (rnd() < 0.5 ? 0 : entre(rnd, 1, 9)) : entre(rnd, 1, 9);
    const c = cent ? entre(rnd, 1, 9) : 0;
    const m = e * 1000 + d * 100 + c * 10;
    const parts = [d ? `${d} dixième${d > 1 ? 's' : ''}` : null, c ? `${c} centième${c > 1 ? 's' : ''}` : null].filter(Boolean);
    const mesure = `${e} ${u}${parts.length === 2 ? `, ${parts[0]} et ${parts[1]}` : ` et ${parts[0]}`}`;
    return probleme({ id: `pb-m-${m}-${u}`, histoire: phrase(qui, mesure), question: `Écris cette mesure avec une virgule, en ${u}.`, calcul: `${e} + (${d} : 10) + (${c} : 100)`, implicites: [0, 10, 100], k: 3, bonne: ecrire(m),
      cherche: `la mesure écrite avec une virgule, en ${u}.`, etapes: [`${e} unité${e > 1 ? 's' : ''}, puis la virgule.`, `${d} au rang des dixièmes${cent ? `, ${c} au rang des centièmes` : ''}${d === 0 ? ' (aucun dixième : j\'écris 0)' : ''}.`], phrase: `${ecrire(m)} ${u}.` });
  }
  // Un gâteau partagé en 10 parts égales (au Défi : une tablette de 100 carrés).
  const den = niveau === 2 ? 100 : 10;
  const num = entre(rnd, 1, den === 10 ? 9 : 99);
  if (num % 10 === 0 && den === 100) return null;
  const quoi = den === 10 ? ['Un gâteau est partagé en 10 parts égales.', 'parts'] : ['Une grande tablette de chocolat a 100 carrés égaux.', 'carrés'];
  return probleme({ id: `pb-f-${num}-${den}`, histoire: `${quoi[0]} ${qui} et ${il(qui) === 'elle' ? 'ses amies' : 'ses amis'} en mangent ${num}.`, question: `Quelle partie ${den === 10 ? 'du gâteau' : 'de la tablette'} a été mangée ? Écris-la avec une virgule.`, calcul: `${num} : ${den}`, k: 3, bonne: ecrire((num * 1000) / den),
    cherche: `la partie mangée (${num} ${num > 1 ? quoi[1] : quoi[1].replace(/s$/, '')} sur ${den}), écrite avec une virgule.`, etapes: [`${num} sur ${den}, c'est ${num}/${den} : ${num} ${den === 10 ? 'dixième' : 'centième'}${num > 1 ? 's' : ''}.`, den === 100 && num < 10 ? `${num} centième${num > 1 ? 's' : ''} : le ${num} va au rang des centièmes ; il n'y a aucun dixième, j'écris 0 au rang des dixièmes → ${ecrire(num * 10)}.` : `${num}/${den} = ${ecrire((num * 1000) / den)}`], phrase: `${ecrire((num * 1000) / den)} (${num}/${den}).` });
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['ecrire', 'rang', 'fraction', 'droite', 'encadrer'], ['ecrire', 'rang', 'fraction', 'droite', 'decomposer', 'probleme'], ['ecrire', 'rang', 'fraction', 'decomposer', 'encadrer', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'probleme') return probleme4(niveau, rnd);
    if (type === 'ecrire') {
      const m = tirer(niveau, rnd, niveau === 2 && rnd() < 0.6);
      const u = Math.floor(m / 1000);
      const parts = [0, 1, 2].map((i) => [i, chiffreDec(m, i)]).filter(([, c]) => c > 0).map(([i, c]) => pl(c, NOMS[i]));
      const mots = [u ? pl(u, 'unité') : null, ...parts].filter(Boolean);
      const txt = mots.length > 1 ? `${mots.slice(0, -1).join(', ')} et ${mots.at(-1)}` : mots[0];
      return { type, id: `ecr-${m}`, m, enonce: `Écris ce nombre en chiffres :${grand(txt)}`, saisie: true, bonne: ecrire(m), k: 3 };
    }
    if (type === 'rang') {
      const m = tirer(Math.max(1, niveau), rnd);
      const nbDec = ecrire(m).split(',')[1]?.length ?? 1;
      const i = entre(rnd, 0, Math.min(nbDec, niveau + 1) - 1);
      return { type, id: `rang-${m}-${i}`, m, i, enonce: `Dans ${grand(ecrire(m))}quel est le chiffre des <b>${NOMS[i]}s</b> ?`, saisie: true, bonne: String(chiffreDec(m, i)), k: 0 };
    }
    if (type === 'fraction') {
      const den = niveau === 0 ? 10 : choisir(rnd, niveau === 1 ? [10, 100] : [100, 1000]);
      const num = niveau === 2 ? choisir(rnd, [entre(rnd, 1, 9), entre(rnd, 11, 99)]) : entre(rnd, 1, den - 1);
      if (num % 10 === 0) return null;
      const m = (num * 1000) / den;
      const versFraction = niveau > 0 && rnd() < 0.5;
      if (versFraction) {
        // Distracteurs plus petits que 1 (fractions de P4) : autre dénominateur, ou numérateur « miroir ».
        const cand = [den < 1000 && `${num}/${den * 10}`, den < 100 && `${num}/${den * 100}`, den > 10 && num < den / 10 && `${num}/${den / 10}`, `${den - num}/${den}`, num < 10 && den >= 100 && `${num * 10}/${den}`, den > 10 && num >= 10 && num % 10 !== Math.floor(num / 10) && `${num % 10}${Math.floor(num / 10)}/${den}`];
        const choix = [...new Set([`${num}/${den}`, ...cand.filter(Boolean)])].slice(0, 4);
        if (choix.length < 4) return null;
        return { type: 'fraction-qcm', id: `fq-${num}-${den}`, m, num, den, enonce: `Quelle fraction est égale à ${grand(`${ecrire(m)} ?`)}`, choix: melanger(choix, rnd), bonne: `${num}/${den}` };
      }
      return { type, id: `fr-${num}-${den}`, m, num, den, enonce: `Écris en nombre décimal :${grand(frac(num, den))}`, saisie: true, bonne: ecrire(m), k: 3 };
    }
    if (type === 'droite') {
      const a = entre(rnd, 0, 9);
      const k = entre(rnd, 1, 9);
      return { type, id: `dr-${a}-${k}`, m: a * 1000 + k * 100, a, trait: k, enonce: `Quel nombre la flèche montre-t-elle ?${droiteSvg(a, k)}`, saisie: true, bonne: ecrire(a * 1000 + k * 100), k: 3, papier: `Sur une droite graduée de ${a} à ${a + 1}, partagée en 10 parts égales, la flèche est sur le ${k === 1 ? '1er' : `${k}e`} trait après ${a}. Quel nombre montre-t-elle ?` };
    }
    if (type === 'encadrer') {
      const m = tirer(niveau, rnd);
      if (m % 1000 === 0) return null;
      const u = Math.floor(m / 1000);
      const avant = rnd() < 0.5;
      return { type, id: `enc-${m}-${avant}`, m, enonce: `Encadre à l'unité près :${grand(avant ? `… &lt; ${ecrire(m)} &lt; ${u + 1}` : `${u} &lt; ${ecrire(m)} &lt; …`)}`, saisie: true, bonne: String(avant ? u : u + 1), k: 0 };
    }
    // decomposer : 5 + 0,3 + 0,08 = ? ou 4,07 = 4 + … ?
    const m = tirer(niveau, rnd, niveau === 2);
    const u = Math.floor(m / 1000);
    const morceaux = [0, 1, 2].map((i) => chiffreDec(m, i) * 10 ** (2 - i)).filter((x) => x > 0);
    if (rnd() < 0.5) {
      const somme = [...(u ? [u] : []), ...morceaux.map((x) => ecrire(x))];
      if (somme.length < 2) return null;
      return { type, id: `dec-${m}`, m, enonce: `Quel nombre est égal à :${grand(somme.join(' + '))}`, saisie: true, bonne: ecrire(m), k: 3 };
    }
    if (!u) return null;
    return { type: 'reste', id: `reste-${m}`, m, enonce: `Complète :${grand(`${ecrire(m)} = ${u} + …`)}`, saisie: true, bonne: ecrire(m - u * 1000), k: 3 };
  });
}

export function estJuste(q, reponse) {
  if (q.choix) return reponse === q.bonne;
  const v = lireNombre(reponse, q.k);
  return v != null && !Number.isNaN(v) && v === lireNombre(q.bonne, q.k);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  const m = q.m;
  const base = `${legende(m)}${tableauDec(m)}`;
  if (q.type === 'rang') return `${base}<p>Le chiffre des ${NOMS[q.i]}s est <b>${chiffreDec(m, q.i)}</b> : c'est le ${['1er', '2e', '3e'][q.i]} chiffre après la virgule.</p>`;
  if (q.type === 'fraction' || q.type === 'fraction-qcm') return `<p>${frac(q.num, q.den)}, c'est ${pl(q.num, NOMS[String(q.den).length - 2])}.</p>${base}<p>${frac(q.num, q.den)} = <b>${ecrire(m)}</b>.</p>`;
  if (q.type === 'droite') return `<p>Entre ${q.a} et ${q.a + 1}, il y a 10 parts égales : chaque trait ajoute 1 dixième (0,1).</p><p>La flèche est ${q.trait} trait${q.trait > 1 ? 's' : ''} après ${q.a}, donc ${q.a} + ${ecrire(q.trait * 100)} = <b>${ecrire(m)}</b>.</p>`;
  if (q.type === 'encadrer') return `<p>${ecrire(m)} est entre deux nombres entiers qui se suivent : <b>${Math.floor(m / 1000)}</b> &lt; ${ecrire(m)} &lt; <b>${Math.floor(m / 1000) + 1}</b>.</p>`;
  return `${base}<p><b>${ecrire(m)}</b> = ${[...(m >= 1000 ? [Math.floor(m / 1000)] : []), ...[0, 1, 2].map((i) => chiffreDec(m, i) * 10 ** (2 - i)).filter((x) => x > 0).map((x) => ecrire(x))].join(' + ')}${/,0/.test(ecrire(m)) ? ' ; le 0 garde la place d\'un rang vide.' : '.'}</p>`;
}

export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'rang' ? '' : q.type === 'encadrer' ? `${Math.floor(q.m / 1000)} < ${ecrire(q.m)} < ${Math.floor(q.m / 1000) + 1}.` : `${ecrire(q.m)}${q.num ? ` = ${q.num}/${espacer(q.den)}` : ''}.`);

// Fiche papier : la droite graduée reste en dessin (SVG) ; les fractions s'impriment aussi.
export const texte = (q) => q.enonce;
