// P5 · Grandeurs et mesures · « Préfixes et conversions »
// (référentiel FWB, 5e primaire, bloc 2.2, p. 84 : préfixes déci, centi, milli, kilo, hecto, déca ; conversions
// significatives de longueurs, masses et capacités, avec ou sans abaques ; décimaux jusqu'au millième).
// Les mesures sont gardées en nombres entiers de la plus petite unité (mm, mg, ml).
import { entre, choisir, melanger, sansDoublon, lireNombre, choisirType } from '../../outils.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { UNITES5, mesure5, nombreEn5, egalEn5, decimalesEn } from './grandeurs5.js';
import { espacer } from '../../lettres.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'Les préfixes, convertir sans virgule', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Avec une virgule, comparer', emoji: '1f680' },
  { nom: 'Défi', detail: 'Mesures en deux unités, ranger', emoji: '1f3c6' },
];
const PREFIXES = [['kilo', '1 000 fois l\'unité'], ['hecto', '100 fois l\'unité'], ['déca', '10 fois l\'unité'], ['déci', 'un dixième de l\'unité'], ['centi', 'un centième de l\'unité'], ['milli', 'un millième de l\'unité']];
const NOM = { longueur: 'm', masse: 'g', capacite: 'l' };
const signeHtml = (x) => x.replace('<', '&lt;').replace('>', '&gt;');
// Une grandeur et deux unités ; v (plus petite unité) écrit avec au plus 3 décimales dans les deux, au plus 100 000.
function tirer(rnd, niveau) {
  const g = choisir(rnd, ['longueur', 'masse', 'capacite']), us = Object.keys(UNITES5[g]);
  const i = entre(rnd, 0, us.length - 2), j = entre(rnd, i + 1, Math.min(us.length - 1, i + (niveau ? 3 : 2)));
  const [de, vers] = niveau === 0 || rnd() < 0.5 ? [us[i], us[j]] : [us[j], us[i]]; // Découverte : vers une plus petite unité (pas de virgule)
  const k = UNITES5[g][de];
  // Découverte : un nombre entier dans l'unité de départ ; ensuite : une virgule (2,5 kg ; 35 cl).
  const v = niveau === 0 ? entre(rnd, 2, 60) * 10 ** k : k >= 1 ? entre(rnd, 11, 999) * 10 ** (k - choisir(rnd, [1, 2, 3].filter((x) => x <= k))) : entre(rnd, 11, 999);
  if (decimalesEn(v, de) > 3 || decimalesEn(v, vers) > 3 || Number(nombreEn5(v, de).replace(/\s/g, '').replace(',', '.')) > 100000 || Number(nombreEn5(v, vers).replace(/\s/g, '').replace(',', '.')) > 100000) return null;
  return { g, de, vers, v };
}

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['prefixe', 'convertir', 'convertir', 'probleme'], ['convertir', 'convertir', 'comparer', 'prefixe', 'probleme'], ['convertir', 'deux', 'comparer', 'ranger', 'probleme']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'prefixe') {
      const [p, sens] = choisir(rnd, PREFIXES), g = choisir(rnd, ['longueur', 'masse', 'capacite']), u = `${p === 'déca' ? 'da' : p === 'déci' ? 'd' : p[0]}${NOM[g]}`;
      if (!(u in UNITES5[g])) return null; // le « hg » existe, le « hl » aussi, mais pas le « kl »
      return { type, p, u, g, id: `p-${u}`, enonce: `Dans <b>${u}</b>, que veut dire le préfixe « <b>${p}</b> » ?`, choix: melanger(PREFIXES.map(([, s]) => s).filter((s) => s !== sens), rnd).slice(0, 3).concat(sens).sort(), bonne: sens };
    }
    if (type === 'convertir') {
      const t = tirer(rnd, niveau);
      if (!t) return null;
      return { type, ...t, id: `c-${t.v}-${t.de}-${t.vers}`, enonce: `Convertis :<span class="grand">${mesure5(t.v, t.de)} = … ${t.vers}</span>`, saisie: true, bonne: nombreEn5(t.v, t.vers) };
    }
    if (type === 'deux') { // 1 m 4 cm = … m ; 2 kg 50 g = … kg
      const [g, grande, petite, d] = choisir(rnd, [['longueur', 'm', 'cm', 2], ['longueur', 'km', 'm', 3], ['masse', 'kg', 'g', 3], ['capacite', 'l', 'cl', 2]]);
      const a = entre(rnd, 1, 9), b = entre(rnd, 1, 10 ** d - 1);
      if (b % 10 === 0 && rnd() < 0.7) return null;
      const v = a * 10 ** UNITES5[g][grande] + b * 10 ** UNITES5[g][petite];
      return { type, g, a, b, grande, petite, v, vers: grande, id: `d-${a}-${grande}-${b}-${petite}`, enonce: `Écris en <b>${grande}</b>, avec une virgule :<span class="grand">${a} ${grande} ${espacer(b)} ${petite} = … ${grande}</span>`, saisie: true, bonne: nombreEn5(v, grande) };
    }
    if (type === 'comparer') {
      const t = tirer(rnd, 1);
      if (!t) return null;
      const delta = choisir(rnd, [0, 10 ** UNITES5[t.g][t.vers], -(10 ** UNITES5[t.g][t.vers]), Math.round(t.v / 2)]), w = t.v + delta;
      if (w <= 0 || decimalesEn(w, t.vers) > 3) return null;
      const sg = t.v < w ? '<' : t.v > w ? '>' : '=';
      return { type, ...t, w, id: `cp-${t.v}-${t.de}-${w}-${t.vers}`, enonce: `Quel signe faut-il mettre ?<span class="grand">${mesure5(t.v, t.de)} … ${mesure5(w, t.vers)}</span>`, choix: ['<', '>', '='], bonne: sg };
    }
    if (type === 'ranger') {
      const g = choisir(rnd, ['longueur', 'masse', 'capacite']), us = Object.keys(UNITES5[g]).filter((u) => UNITES5[g][u] >= 1);
      const base = 10 ** UNITES5[g][NOM[g]], vs = melanger([entre(rnd, 11, 29) * base / 10, entre(rnd, 101, 299) * base / 100, entre(rnd, 1001, 2999) * base / 1000], rnd).map(Math.round);
      if (new Set(vs).size < 3) return null;
      const ecr = vs.map((v) => mesure5(v, choisir(rnd, us.filter((u) => decimalesEn(v, u) <= 3 && Math.floor(v / 10 ** UNITES5[g][u]) < 10000))));
      const ordre = vs.map((v, i) => [v, ecr[i]]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).join(' < ');
      const faux1 = [...ecr].sort((a, b) => parseFloat(a.replace(/\s/g, '').replace(',', '.')) - parseFloat(b.replace(/\s/g, '').replace(',', '.'))).join(' < ');
      const faux2 = vs.map((v, i) => [v, ecr[i]]).sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(' < ');
      if (new Set([ordre, faux1, faux2]).size < 3) return null;
      return { type, vs, ecr, g, id: `r-${vs.join('-')}`, enonce: 'Quel rangement est juste, du plus petit au plus grand ?', choix: melanger([ordre, faux1, faux2], rnd), bonne: ordre };
    }
    // Problèmes : recette (g et kg), trajet (km et m), boisson (cl et l).
    const qui = prenom(rnd), sorte = choisir(rnd, ['recette', 'trajet', 'boisson']);
    if (sorte === 'recette') { const a = entre(rnd, 2, 8) * 50, b = entre(rnd, 2, 8) * 25; return probleme({ id: `pb-r-${a}-${b}`, histoire: `Pour un gâteau, ${qui} pèse ${a} g de farine et ${b} g de sucre.`, question: 'Combien de grammes en tout ?', calcul: `${a} + ${b}`, bonne: String(a + b), cherche: 'la masse totale, en grammes.', etapes: [`${a} + ${b} = ${a + b}`, `${a + b} g = ${nombreEn5((a + b) * 1000, 'kg')} kg`], phrase: `${a + b} g en tout (${nombreEn5((a + b) * 1000, 'kg')} kg).` }); }
    if (sorte === 'trajet') { const a = entre(rnd, 2, 9), b = entre(rnd, 1, 9) * 100; return probleme({ id: `pb-t-${a}-${b}`, histoire: `${qui} fait ${a} km à vélo, puis ${b} m à pied jusqu'à l'école.`, question: 'Quelle distance parcourt-' + il(qui) + ' en tout, en mètres ?', calcul: `${a} × 1000 + ${b}`, bonne: espacer(a * 1000 + b), implicites: [1000], cherche: `la distance en mètres : ${a} km = ${espacer(a * 1000)} m.`, etapes: [`${a} × 1 000 = ${espacer(a * 1000)}`, `${espacer(a * 1000)} + ${b} = ${espacer(a * 1000 + b)}`], phrase: `${qui} parcourt ${espacer(a * 1000 + b)} m.` }); }
    const n = entre(rnd, 2, 6), c = choisir(rnd, [25, 33, 50]);
    return probleme({ id: `pb-b-${n}-${c}`, histoire: `${qui} achète ${n} canettes de ${c} cl de jus.`, question: 'Combien de centilitres de jus en tout ?', calcul: `${n} × ${c}`, bonne: String(n * c), cherche: `${n} canettes de ${c} cl : une multiplication.`, etapes: [`${n} × ${c} = ${n * c}`, `${n * c} cl = ${nombreEn5(n * c * 10, 'l')} l`], phrase: `${n * c} cl de jus (${nombreEn5(n * c * 10, 'l')} l).` });
  });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'probleme') return lireNombre(r) === lireNombre(q.bonne);
  return egalEn5(r, q.v, q.vers);
}

export function explication(q) {
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'prefixe') return `<p>Les préfixes : kilo = 1 000, hecto = 100, déca = 10, déci = un dixième, centi = un centième, milli = un millième. « ${q.p} » veut dire <b>${q.bonne}</b> : 1 ${q.u} = ${q.p === 'kilo' ? `1 000 ${NOM[q.g]}` : q.p === 'hecto' ? `100 ${NOM[q.g]}` : q.p === 'déca' ? `10 ${NOM[q.g]}` : q.p === 'déci' ? `0,1 ${NOM[q.g]}` : q.p === 'centi' ? `0,01 ${NOM[q.g]}` : `0,001 ${NOM[q.g]}`}.</p>`;
  const us = Object.keys(UNITES5[q.g]), ab = `<table class="abaque"><tr>${us.map((u) => `<th>${u}</th>`).join('')}</tr><tr>${us.map((u, i) => { const k = UNITES5[q.g][u], c = i === 0 ? Math.floor(q.v / 10 ** k) : Math.floor(q.v / 10 ** k) % 10; const kd = UNITES5[q.g][q.de ?? q.petite], kv = UNITES5[q.g][q.vers]; return `<td>${(q.v >= 10 ** k || k <= Math.max(kd, kv)) && k >= Math.min(kd, kv) ? c : ''}</td>`; }).join('')}</tr></table>`;
  if (q.type === 'comparer') return `<p>J'écris les deux mesures dans la même unité : ${mesure5(q.v, q.vers)} et ${mesure5(q.w, q.vers)}. Donc ${mesure5(q.v, q.de)} <b>${signeHtml(q.bonne)}</b> ${mesure5(q.w, q.vers)}.</p>`;
  if (q.type === 'ranger') return `<p>J'écris toutes les mesures dans la même unité : ${q.vs.map((v) => mesure5(v, NOM[q.g])).join(' ; ')}. Réponse : <b>${q.bonne}</b>.</p>`;
  if (q.type === 'deux') return `<p>${q.a} ${q.grande} ${espacer(q.b)} ${q.petite} : les ${q.petite} vont après la virgule, ${q.petite === 'cm' || q.petite === 'cl' ? 'sur 2 chiffres' : 'sur 3 chiffres'}. Réponse : <b>${q.bonne} ${q.grande}</b>.</p><div class="m-defile">${ab}</div>`;
  return `<p>Dans l'abaque, chaque colonne vaut 10 fois celle de droite. Je place ${mesure5(q.v, q.de)} (le chiffre des unités dans la colonne ${q.de}), puis je lis en ${q.vers} : <b>${mesure5(q.v, q.vers)}</b>.</p><div class="m-defile">${ab}</div>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'convertir' ? `${mesure5(q.v, q.de)} = ${mesure5(q.v, q.vers)}.` : '');
