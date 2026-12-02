// P5 · Grandeurs et mesures · « Les aires : m², dm², cm², mm² »
// (référentiel FWB, 5e primaire, bloc 2.2, p. 82-84 : unités d'aire m², dm², cm², mm² ; choisir l'estimation la plus
// plausible ; conversions significatives d'aires, avec ou sans abaque).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, probleme, explicationProbleme } from '../../contextes.js';
import { mesure5, egalEn5, nombreEn5, uniteOk } from './grandeurs5.js';
import { carre100 } from '../../dessins-p5.js';
import { carre } from '../p4/grandeurs.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Choisir l\'unité, 1 dm² = 100 cm²', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Convertir, comparer, estimer', emoji: '1f680' },
  { nom: 'Défi', detail: 'm² en cm², virgules, problèmes', emoji: '1f3c6' },
];
// « de » + objet : « de la classe », « du sol », « d'une carte », « de l'écran ».
const de = (o) => o.replace(/^le /, 'du ').replace(/^(une?) /, 'd\'$1 ').replace(/^(la |l')/, 'de $1');
const signeHtml = (x) => x.replace('<', '&lt;').replace('>', '&gt;');
const U = ['m²', 'dm²', 'cm²', 'mm²'], E = { 'm²': 6, 'dm²': 4, 'cm²': 2, 'mm²': 0 };
// Objets de tous les jours et leur aire plausible (en mm²) ; trois fausses estimations (× 100, : 100, autre unité).
const OBJETS = [
  ['un timbre', 'cm²', 6 * 100], ['une carte à jouer', 'cm²', 50 * 100], ['l\'écran d\'un téléphone', 'cm²', 80 * 100],
  ['une feuille de cahier', 'dm²', 6 * 10000], ['un set de table', 'dm²', 12 * 10000], ['la couverture d\'un livre', 'dm²', 5 * 10000],
  ['le sol de la classe', 'm²', 60 * 1000000], ['une porte', 'm²', 2 * 1000000], ['un terrain de basket', 'm²', 420 * 1000000],
  ['l\'ongle du petit doigt', 'mm²', 40], ['une tête d\'épingle', 'mm²', 2], ['une touche de clavier', 'mm²', 150],
];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['unite', 'unite', 'carre', 'convertir', 'probleme'], ['convertir', 'convertir', 'comparer', 'estimer', 'unite', 'probleme'], ['convertir', 'comparer', 'estimer', 'convertir', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'unite') {
      // Propositions sans ambiguïté : pas l'unité juste plus petite (600 mm² pour un timbre serait juste aussi).
      const [o, u] = choisir(rnd, OBJETS), i = U.indexOf(u);
      let autres = U.filter((w, j) => j !== i && j !== i + 1);
      if (autres.length > 2) autres = autres.filter((w, j) => U.indexOf(w) !== i - 1);
      return { type, o, u, id: `u-${o}`, enonce: `Pour mesurer l'aire <b>${de(o)}</b>, quelle unité choisis-tu ?`, choix: U.filter((w) => w === u || autres.includes(w)), bonne: u };
    }
    if (type === 'carre') { // le carré de 1 dm² : combien de cm² colorié ?
      const k = choisir(rnd, [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 25, 45, 75]);
      return { type, k, id: `c-${k}`, enonce: `Ce carré mesure <b>1 dm²</b> ; chaque petit carré mesure 1 cm². Quelle est l'aire de la partie coloriée (en cm²) ?<span class="dessin">${carre100(k)}</span>`, saisie: true, bonne: String(k) };
    }
    if (type === 'convertir') {
      // v en mm² ; de → vers. Découverte : une unité plus petite ; Entrainement : dans les deux sens ;
      // Défi : deux unités plus loin (m² → cm²) ou avec une virgule (2,5 m² = 250 dm² ; 350 cm² = 3,5 dm²).
      const i = entre(rnd, 0, 2), sorte = niveau === 0 ? 'bas' : niveau === 1 ? choisir(rnd, ['bas', 'haut']) : choisir(rnd, ['loin', 'virgule-bas', 'virgule-haut']);
      let de, vers, v;
      if (sorte === 'bas') { de = U[i]; vers = U[i + 1]; v = entre(rnd, 2, 40) * 10 ** E[de]; }
      if (sorte === 'haut') { de = U[i + 1]; vers = U[i]; v = entre(rnd, 2, 40) * 10 ** E[vers]; }
      if (sorte === 'loin') { if (i === 2) return null; de = U[i]; vers = U[i + 2]; v = entre(rnd, 2, 9) * 10 ** E[de]; }
      if (sorte === 'virgule-bas') { de = U[i]; vers = U[i + 1]; const x = entre(rnd, 11, 99); if (x % 10 === 0) return null; v = x * 10 ** (E[de] - 1); } // 2,5 m² = 250 dm²
      if (sorte === 'virgule-haut') { de = U[i + 1]; vers = U[i]; const x = entre(rnd, 11, 99); if (x % 10 === 0) return null; v = x * 10 ** (E[vers] - 1); } // 250 dm² = 2,5 m²
      return { type, v, de, vers, id: `v-${v}-${de}-${vers}`, enonce: `Convertis :<span class="grand">${mesure5(v, de)} = … ${vers}</span>`, saisie: true, bonne: nombreEn5(v, vers) };
    }
    if (type === 'comparer') {
      const i = entre(rnd, 0, 2), a = entre(rnd, 2, 9), petite = U[i + 1], grande = U[i];
      const b = choisir(rnd, [a * 100, a * 10, a * 100 + choisir(rnd, [-50, 50]), a * 1000]);
      const va = a * 10 ** E[grande], vb = b * 10 ** E[petite];
      const sg = va < vb ? '<' : va > vb ? '>' : '=';
      return { type, va, vb, a, b, grande, petite, id: `cp-${a}-${grande}-${b}`, enonce: `Quel signe faut-il mettre ?<span class="grand">${a} ${grande} … ${espacer(b)} ${petite}</span>`, choix: ['<', '>', '='], bonne: sg };
    }
    if (type === 'estimer') {
      const [o, , v] = choisir(rnd, OBJETS);
      const ecrire = (x) => mesure5(x, [...U].find((w) => Number.isInteger(x / 10 ** E[w])));
      const cands = [...new Set([v, v * 100, Number.isInteger(v / 100) ? v / 100 : v * 10000].map(ecrire))];
      if (cands.length < 3) return null;
      return { type, o, id: `e-${o}`, enonce: `Quelle est l'aire la plus plausible <b>${de(o)}</b> ?`, choix: melanger(cands, rnd), bonne: ecrire(v) };
    }
    // Problèmes : carrelage, peinture (aires en m², dm² ; un seul calcul ou deux).
    const qui = prenom(rnd), sorte = choisir(rnd, niveau === 0 ? ['carreaux'] : ['carreaux', 'murs', 'reste']);
    if (sorte === 'carreaux') { const n = entre(rnd, 3, 9); return probleme({ id: `pb-c-${n}`, histoire: `${qui} pose des carreaux de 1 dm² sur un mur de la salle de bain. Il en faut 100 pour couvrir 1 m². Le mur à carreler mesure ${n} m².`, question: 'Combien de carreaux faut-il ?', calcul: `${n} × 100`, bonne: String(n * 100), cherche: 'combien de dm² dans le mur : 1 m² = 100 dm².', etapes: [`${n} × 100 = ${n * 100}`], phrase: `Il faut ${n * 100} carreaux.` }); }
    if (sorte === 'murs') { const a = entre(rnd, 8, 15), b = entre(rnd, 8, 15); return probleme({ id: `pb-m-${a}-${b}`, histoire: `${qui} repeint deux murs de sa chambre. Le premier mesure ${a} m², le second ${b} m². Un pot de peinture couvre 10 m².`, question: 'Combien de m² faut-il peindre en tout ?', calcul: `${a} + ${b}`, bonne: String(a + b), cherche: 'l\'aire totale : j\'additionne les deux murs.', etapes: [`${a} + ${b} = ${a + b}`], phrase: `Il faut peindre ${a + b} m².` }); }
    const t = entre(rnd, 20, 40), p = entre(rnd, 5, t - 5);
    return probleme({ id: `pb-r-${t}-${p}`, histoire: `Le jardin de ${qui} mesure ${t} m². Le potager en occupe ${p} m² ; le reste est de la pelouse.`, question: 'Quelle est l\'aire de la pelouse, en m² ?', calcul: `${t} − ${p}`, bonne: String(t - p), cherche: 'ce qui reste : j\'enlève l\'aire du potager.', etapes: [`${t} − ${p} = ${t - p}`], phrase: `La pelouse mesure ${t - p} m².` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'convertir') return egalEn5(carre(r), q.v, q.vers);
  return uniteOk(carre(r), q.type === 'carre' ? ['cm²'] : ['m²', 'carreau']) && lireNombre(carre(r)) === lireNombre(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'unite') return `<p>Je choisis l'unité qui donne un nombre facile à lire : petit objet → cm² ou mm², feuille → dm², pièce ou terrain → m². Pour l'aire ${de(q.o)} : <b>${q.u}</b>.</p>`;
  if (q.type === 'carre') return `<p>Le carré de 1 dm² contient 10 rangées de 10 petits carrés de 1 cm² : 1 dm² = 100 cm². ${q.k >= 10 ? `${Math.floor(q.k / 10)} rangée${q.k >= 20 ? 's' : ''} de 10${q.k % 10 ? ` et ${q.k % 10} cases` : ''} : ` : ''}<b>${q.k} cm²</b> sont coloriés.</p>`;
  if (q.type === 'convertir') {
    const n = (E[q.de] - E[q.vers]) / 2, sens = n > 0 ? `je multiplie par ${espacer(100 ** n)}` : `je divise par ${espacer(100 ** -n)}`;
    return `<p>D'une unité d'aire à la suivante, c'est × 100 (1 m² = 100 dm², 1 dm² = 100 cm², 1 cm² = 100 mm²). De ${q.de} à ${q.vers}, ${sens} : ${mesure5(q.v, q.de)} = <b>${mesure5(q.v, q.vers)}</b>.</p>`;
  }
  if (q.type === 'comparer') return `<p>J'écris les deux aires dans la même unité : ${q.a} ${q.grande} = ${espacer(q.a * 100)} ${q.petite}. Je compare ${espacer(q.a * 100)} et ${espacer(q.b)} : ${q.a} ${q.grande} <b>${signeHtml(q.bonne)}</b> ${espacer(q.b)} ${q.petite}.</p>`;
  return `<p>Je pense à la taille réelle ${de(q.o)} : <b>${q.bonne}</b>. Les autres sont beaucoup trop grandes ou trop petites (100 fois, ou plus).</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'convertir' ? `${mesure5(q.v, q.de)} = ${mesure5(q.v, q.vers)}.` : '');
