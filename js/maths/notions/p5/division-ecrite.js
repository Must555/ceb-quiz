// P5 · Nombres et calculs · « Division écrite (diviseur d'un chiffre) »
// (référentiel FWB, 5e primaire, bloc 3.2, p. 89-90 : algorithme écrit de la division de nombres naturels dont le
// diviseur a un seul chiffre ; dividende, diviseur, quotient, reste ; vérification par l'opération réciproque).
import { entre, choisir, melanger, sansDoublon, lireNombre, grand, choisirType } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: '3 chiffres, divisions exactes', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Quotient et reste, vérifier', emoji: '1f680' },
  { nom: 'Défi', detail: '4 chiffres, zéros au quotient, le reste', emoji: '1f3c6' },
];
// Étapes de la division posée : combien de fois ? je multiplie, je soustrais, j'abaisse.
export function etapesDivision(n, d) {
  const s = String(n), etapes = [];
  let i = 0, cur = Number(s[0]);
  while (cur < d && i < s.length - 1) { i++; cur = cur * 10 + Number(s[i]); }
  for (;;) {
    const q = Math.floor(cur / d), r = cur - q * d;
    etapes.push({ cur, q, r, abaisse: s[i + 1] ?? null });
    if (i === s.length - 1) break;
    i++; cur = r * 10 + Number(s[i]);
  }
  return etapes;
}
const texteEtapes = (n, d) => etapesDivision(n, d).map((e, k) => `${k ? `J'abaisse le ${String(e.cur).slice(-1)} → ${espacer(e.cur)}. ` : ''}${espacer(e.cur)} : ${d} → ${e.q} (${e.q} × ${d} = ${e.q * d}, reste ${e.r})`);
function tirer(niveau, rnd) {
  const d = entre(rnd, 2, 9);
  if (niveau === 0) { const q = entre(rnd, Math.ceil(100 / d), Math.floor(999 / d)); return [q * d, d]; } // exacte, 3 chiffres
  if (niveau === 1) return [entre(rnd, 100, 999), d];
  let n = entre(rnd, 1000, 9999);
  if (rnd() < 0.5) { const q = entre(rnd, 1, 9) * 100 + entre(rnd, 1, 9); n = q * d + entre(rnd, 0, d - 1); } // un zéro au quotient : 624 : 3 = 208
  return n >= 100 ? [n, d] : null;
}
// « Que faire du reste ? » (situation à arrondir au nombre supérieur) : nombres déjà ≤ 100, valable aux deux variantes.
function situationReste(rnd) {
  const p = choisir(rnd, [3, 4]), eleves = entre(rnd, 4, 9) * p + entre(rnd, 1, p - 1), q = Math.floor(eleves / p);
  const choix = melanger([String(q), String(q + 1), String(q - 1)], rnd);
  return { type: 'situation', id: `s-${eleves}-${p}`, enonce: `<span class="histoire">${eleves} élèves partent en excursion. Chaque voiture emmène ${p} élèves.</span> <b>Combien de voitures faut-il pour emmener tout le monde ?</b>`, choix, bonne: String(q + 1), pourquoi: `${eleves} : ${p} = ${q} reste ${eleves - q * p}. ${q} voitures sont pleines, mais il reste ${eleves - q * p} élève${eleves - q * p > 1 ? 's' : ''} : il faut une voiture de plus, donc ${q + 1} voitures.` };
}
// « 142 reste 5 », « 142 r 5 », « 142, reste 5 », « 3.230 reste 1 » ; pas « 142,5 » (ce serait un nombre décimal).
const lireQR = (t) => { const m = String(t ?? '').trim().replace(/[.!]+$/, '').replace(/(\d)[\s  .](?=\d{3}\b)/g, '$1').match(/^(\d+)\s*,?\s*(?:reste|r|et\s+reste)\s*:?\s*(\d+)$/i); return m ? [Number(m[1]), Number(m[2])] : null; };

// Variante « avec les tables » : les divisions des tables de multiplication, dividende jusqu'à 100
// (demande d'une institutrice : diviser à partir des multiplications dont le résultat va jusqu'à 100).
export const NIVEAUX_TABLES = [
  { nom: 'Découverte', detail: 'Divisions des tables, sans reste (56 : 7)', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Le nombre caché (… : 7 = 8), petits problèmes', emoji: '1f680' },
  { nom: 'Défi', detail: 'Avec un reste (59 : 7 = 8 reste 3)', emoji: '1f3c6' },
];
export const VARIANTES = [
  { id: 'grands', nom: 'Grands nombres', niveaux: NIVEAUX },
  { id: 'tables', nom: 'Avec les tables (jusqu\'à 100)', niveaux: NIVEAUX_TABLES },
];
const OBJETS_T = [['billes', 'sachets'], ['images', 'enveloppes'], ['crayons', 'pots'], ['biscuits', 'assiettes'], ['cartes', 'paquets']];
function creerTables(niveau, deja, rnd) {
  // Mêmes 6 types qu'en « Grands nombres » (menu « un seul type d'exercice »), adaptés aux tables (≤ 100) :
  // t-exacte « Divisions exactes », t-reste « Quotient et reste », t-cache « Divisions à trou »,
  // t-verifier « Vérifier une division », t-partage « Que faire du reste ? », t-probleme « Problèmes ».
  const types = [
    ['t-exacte', 't-exacte', 't-exacte', 't-probleme'],
    ['t-cache', 't-cache', 't-exacte', 't-probleme'],
    ['t-reste', 't-reste', 't-reste', 't-partage', 't-verifier', 't-probleme'],
  ][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), d = entre(rnd, 2, 10), q = entre(rnd, 2, 10);
    if (type === 't-partage') return situationReste(rnd); // que faire du reste ? (situation, déjà ≤ 100)
    if (type === 't-exacte') return { type, n: d * q, d, q, id: `te-${d * q}-${d}`, enonce: `Calcule (pense à la table de ${d}) :${grand(`${d * q} : ${d}`)}`, saisie: true, bonne: String(q) };
    if (type === 't-reste') {
      if (d === 10 || q === 10) return null;
      const r = entre(rnd, 1, d - 1), n = d * q + r;
      if (n > 100) return null;
      return { type: 'qr', tables: true, n, d, id: `tr-${n}-${d}`, enonce: `Calcule :${grand(`${n} : ${d}`)}Écris le quotient et le reste, par exemple : <b>8 reste 3</b>.`, saisie: true, texte: true, bonne: `${q} reste ${r}` };
    }
    if (type === 't-verifier') {
      if (d === 10 || q === 10) return null;
      const r = entre(rnd, 1, d - 1), n = d * q + r;
      if (n > 100) return null;
      const bon = `${q} × ${d} + ${r}`;
      return { type: 'verifier', n, d, q, r, id: `tv-${n}-${d}`, enonce: `${grand(`${n} : ${d} = ${q} reste ${r}`)}Quel calcul permet de vérifier ?`, choix: melanger([bon, `${q} × ${r} + ${d}`, `${q} + ${d} × ${r}`], rnd), bonne: bon };
    }
    if (type === 't-cache') {
      const sorte = rnd() < 0.5 ? 'dividende' : 'diviseur';
      return { type, sorte, n: d * q, d, q, id: `tc-${sorte}-${d * q}-${d}`, enonce: `Quel nombre manque ?${grand(sorte === 'dividende' ? `… : ${d} = ${q}` : `${d * q} : … = ${q}`)}`, saisie: true, bonne: String(sorte === 'dividende' ? d * q : d) };
    }
    // Petit problème de partage (avec ou sans reste au Défi).
    if (d < 3) return null;
    const [objs, boites] = choisir(rnd, OBJETS_T), qui = prenom(rnd), r = niveau === 2 && rnd() < 0.5 ? entre(rnd, 1, d - 1) : 0, n = d * q + r;
    if (n > 100) return null;
    return probleme({ id: `tpb-${n}-${d}-${objs}`, histoire: `${qui} a ${n} ${objs}. ${maj(il(qui))} les range dans des ${boites}, ${d} par ${boites.replace(/s$/, '')}.`, question: r ? `Combien de ${boites} peut-${il(qui)} remplir complètement ?` : `Combien de ${boites} remplit-${il(qui)} ?`, calcul: `${n} : ${d}`, bonne: String(q), cherche: `combien de fois ${d} dans ${n} : une division.`, etapes: r ? [`Dans la table de ${d}, le plus grand résultat qui ne dépasse pas ${n} est ${d} × ${q} = ${d * q}.`, `${n} − ${d * q} = ${r} : il reste ${r} ${objs}, pas assez pour remplir une autre ${boites.replace(/s$/, '')}.`] : [`Dans la table de ${d}, je trouve ${d} × ${q} = ${n}.`, `Donc ${n} : ${d} = ${q}.`], phrase: `${maj(il(qui))} remplit ${q} ${boites}${r ? ` ; il reste ${r} ${objs}` : ''}.` });
  });
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  if (deja.variante === 'tables') return creerTables(niveau, deja, rnd);
  const types = [['quotient', 'quotient', 'reste-possible', 'trou', 'probleme'], ['qr', 'qr', 'verifier', 'reste-possible', 'trou', 'probleme', 'partage'], ['qr', 'quotient', 'verifier', 'partage', 'trou', 'probleme', 'qr']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types), nd = tirer(niveau, rnd);
    if (!nd) return null;
    let [n, d] = nd;
    if (type === 'quotient') { if (niveau > 0) n -= n % d; return { type, n, d, id: `q-${n}-${d}`, enonce: `Pose et calcule (la division tombe juste) :${grand(`${espacer(n)} : ${d}`)}`, saisie: true, bonne: espacer(n / d) }; }
    if (type === 'qr') return { type, n, d, id: `r-${n}-${d}`, enonce: `Pose et calcule :${grand(`${espacer(n)} : ${d}`)}Écris le quotient et le reste, par exemple : <b>142 reste 5</b>.`, saisie: true, texte: true, bonne: `${espacer(Math.floor(n / d))} reste ${n % d}` };
    if (type === 'trou') { // division à trou : le dividende (opération inverse : ×) ou le diviseur (combien de fois ?)
      const q = niveau === 2 ? entre(rnd, 112, 999) : entre(rnd, Math.max(12, Math.ceil(100 / d)), Math.floor(999 / d)), reste = niveau === 2 && rnd() < 0.5 ? entre(rnd, 1, d - 1) : 0, sorte = niveau > 0 && !reste && rnd() < 0.5 ? 'diviseur' : 'dividende', nn = q * d + reste;
      const ecrit = sorte === 'dividende' ? `… : ${d} = ${espacer(q)}${reste ? ` reste ${reste}` : ''}` : `${espacer(nn)} : … = ${espacer(q)}`;
      return { type, sorte, n: nn, d, q, reste, id: `t-${sorte}-${nn}-${d}`, enonce: `Quel nombre manque ?${grand(ecrit)}`, saisie: true, bonne: sorte === 'dividende' ? espacer(nn) : String(d) };
    }
    if (type === 'verifier') {
      const q = Math.floor(n / d), r = n % d || 1, nn = q * d + r, bon = `${espacer(q)} × ${d} + ${r}`;
      return { type, n: nn, d, q, r, id: `v-${nn}-${d}`, enonce: `${grand(`${espacer(nn)} : ${d} = ${espacer(q)} reste ${r}`)}Quel calcul permet de vérifier ?`, choix: melanger([bon, `${espacer(q)} × ${r} + ${d}`, `${espacer(q)} + ${d} × ${r}`], rnd), bonne: bon };
    }
    if (type === 'reste-possible') {
      const restes = melanger([entre(rnd, 0, d - 1), d, d + entre(rnd, 1, 3)], rnd), bon = restes.find((x) => x < d);
      return { type, d, id: `p-${d}`, enonce: `On divise un nombre par <b>${d}</b>. Quel reste est possible ?`, choix: restes.map(String), bonne: String(bon) };
    }
    if (type === 'partage') return situationReste(rnd); // que faire du reste ? (situation)
    // Problème : partage exact.
    const qui = prenom(rnd), q = entre(rnd, 12, niveau === 0 ? 99 : 250), n2 = q * d;
    return probleme({ id: `pb-${n2}-${d}`, histoire: `${qui} range ${espacer(n2)} photos dans un album. ${maj(il(qui))} en met ${d} par page.`, question: 'Combien de pages remplit-' + il(qui) + ' ?', calcul: `${n2} : ${d}`, bonne: espacer(q), cherche: `combien de fois ${d} dans ${espacer(n2)} : une division.`, etapes: texteEtapes(n2, d), phrase: `${maj(il(qui))} remplit ${espacer(q)} pages.` });
  });
}
const maj = (s) => s[0].toUpperCase() + s.slice(1);
// Trouver un petit facteur caché (g × … = p) : j'arrondis g et j'essaie.
export function essais(g, k, p) {
  const r = g < 100 ? g : Math.round(g / 10) * 10, avant = k > 2 ? `${espacer(r)} × ${k - 1} = ${espacer(r * (k - 1))}, c'est trop petit ; ` : '';
  return `${r !== g ? `J'arrondis ${espacer(g)} à ${espacer(r)} et j'essaie` : 'J\'essaie'} : ${avant}${espacer(r)} × ${k} = ${espacer(r * k)}, c'est ${r === g ? 'juste' : `proche de ${espacer(p)}`}.`;
}

export function estJuste(q, r) {
  if (q.choix) return String(r) === q.bonne;
  if (q.type === 'qr') { const x = lireQR(r); if (!x && q.n % q.d === 0) return lireNombre(r) === q.n / q.d; return !!x && x[0] === Math.floor(q.n / q.d) && x[1] === q.n % q.d; }
  return lireNombre(r) === lireNombre(q.bonne);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 't-exacte') return `<p>Dans la table de ${q.d}, je trouve ${q.d} × ${q.q} = ${q.n}. Donc ${q.n} : ${q.d} = <b>${q.q}</b>.</p>`;
  if (q.type === 't-cache') return q.sorte === 'dividende' ? `<p>J'utilise la multiplication : ${q.d} × ${q.q} = ${q.n}. Donc ${q.n} : ${q.d} = ${q.q}. Le nombre caché est <b>${q.n}</b>.</p>` : `<p>Je cherche le nombre qui, multiplié par ${q.q}, donne ${q.n}. ${q.d} × ${q.q} = ${q.n}. Donc ${q.n} : ${q.d} = ${q.q}. Le nombre caché est <b>${q.d}</b>.</p>`;
  if (q.type === 'qr' && q.tables) { const qq = Math.floor(q.n / q.d), r = q.n % q.d; return `<p>Je cherche, dans la table de ${q.d}, le plus grand résultat qui ne dépasse pas ${q.n}. C'est ${q.d} × ${qq} = ${q.d * qq}.</p><p>Il reste ${q.n} − ${q.d * qq} = ${r}. Le reste est plus petit que ${q.d} : c'est bon. Donc ${q.n} : ${q.d} = <b>${qq} reste ${r}</b>.</p>`; }
  if (q.type === 'reste-possible') return `<p>Le reste est toujours <b>plus petit que le diviseur</b> (${q.d}) : sinon, le diviseur y allait encore une fois. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'trou') return q.sorte === 'dividende'
    ? `<p>Je fais l'opération inverse : quotient × diviseur${q.reste ? ' + reste' : ''} = dividende. ${espacer(q.q)} × ${q.d}${q.reste ? ` + ${q.reste}` : ''} = <b>${q.bonne}</b>.</p>`
    : `<p>Je cherche combien de fois ${espacer(q.q)} dans ${espacer(q.n)} : ${espacer(q.q)} × … = ${espacer(q.n)}. ${essais(q.q, q.d, q.n)} Je vérifie : ${espacer(q.q)} × ${q.d} = ${espacer(q.n)}. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'verifier') return `<p>Quotient × diviseur + reste = dividende : ${espacer(q.q)} × ${q.d} + ${q.r} = ${espacer(q.q * q.d)} + ${q.r} = ${espacer(q.n)}. Réponse : <b>${q.bonne}</b>.</p>`;
  const qq = Math.floor(q.n / q.d), r = q.n % q.d;
  return `<p>À chaque étape : combien de fois ? je multiplie, je soustrais, j'abaisse.</p><ol class="etapes-calc">${texteEtapes(q.n, q.d).map((x) => `<li>${x}</li>`).join('')}</ol><p>Quotient <b>${espacer(qq)}</b>${q.type === 'qr' ? `, reste <b>${r}</b>` : ''}. Je vérifie : ${espacer(qq)} × ${q.d}${r ? ` + ${r}` : ''} = ${espacer(q.n)}.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
