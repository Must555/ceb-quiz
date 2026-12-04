// P6 · Grandeurs et mesures · « Are, hectare, centiare »
// (référentiel FWB, 6e primaire, bloc 2.2, p. 98-99 : mesures agraires are, hectare, centiare ; conversions ; estimer).
// Mesures en mm² entiers (outils de grandeurs6.js) ; 1 ha = 100 a = 10 000 m² ; 1 a = 100 ca ; 1 ca = 1 m².
import { entre, choisir, melanger, sansDoublon, grand, choisirType, lireNombre } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { prenom, il, probleme, explicationProbleme } from '../../contextes.js';
import { situation } from '../p4/geo.js';
import { mesure6, nombreEn6, egalEn6 } from './grandeurs6.js';

export const NIVEAUX = [
  { nom: 'Découverte', detail: 'ha, a, ca : des nombres entiers', emoji: '1f331' },
  { nom: 'Entrainement', detail: 'Avec les m², des nombres décimaux', emoji: '1f680' },
  { nom: 'Défi', detail: 'Mesures en deux unités, comparer, problèmes', emoji: '1f3c6' },
];
const M2 = 1e6; // 1 m² en mm²
const E = { ha: 1e4 * M2, a: 100 * M2, ca: M2, 'm²': M2 };
const e = espacer;
// Aires vraisemblables : [objet, nombre, bonne unité].
const OBJETS = [['une chambre', 12, 'm²'], ['une salle de classe', 60, 'm²'], ['un terrain de football', 70, 'a'], ['le jardin d\'une maison', 4, 'a'], ['une grande ferme', 150, 'ha'], ['un parc de la ville', 25, 'ha'], ['un appartement', 85, 'm²']];

export function creerQuestion(niveau, deja = new Set(), rnd = Math.random) {
  const types = [['convertir', 'convertir', 'unite', 'convertir', 'probleme'], ['convertir', 'convertir', 'unite', 'comparer', 'probleme'], ['complexe', 'convertir', 'comparer', 'probleme', 'complexe']][niveau];
  return sansDoublon(deja, () => {
    const type = choisirType(rnd, types);
    if (type === 'convertir') {
      const [u1, u2] = choisir(rnd, niveau === 0 ? [['ha', 'a'], ['a', 'ca'], ['a', 'm²'], ['ca', 'a'], ['a', 'ha']] : [['ha', 'm²'], ['m²', 'a'], ['m²', 'ha'], ['ha', 'a'], ['a', 'ha'], ['a', 'm²']]);
      // Découverte : réponse entière ; ensuite : la mesure de départ ou la réponse peut être décimale.
      const v = niveau === 0 ? (E[u1] > E[u2] ? entre(rnd, 2, 30) * E[u1] : entre(rnd, 1, 30) * E[u2]) : choisir(rnd, [entre(rnd, 101, 999) * E.a, entre(rnd, 11, 99) * 50 * M2, entre(rnd, 2, 40) * E.ha + entre(rnd, 1, 99) * E.a]);
      return { type, v, u1, u2, id: `c-${v}-${u1}-${u2}`, enonce: `Convertis :${grand(`${mesure6(v, u1)} = … ${u2}`)}`, saisie: true, bonne: nombreEn6(v, u2) };
    }
    if (type === 'unite') {
      const [obj, n, u] = choisir(rnd, OBJETS);
      return situation({ id: `u-${obj}`, question: `Quelle est l'aire la plus vraisemblable pour ${obj} ?`, choix: ['m²', 'a', 'ha'].map((x) => `${n} ${x}`), bonne: `${n} ${u}`, pourquoi: `${u === 'm²' ? `${n} m²` : `${n} ${u} = ${mesure6(n * E[u], 'm²')}`} : ${u === 'm²' ? `c'est la bonne taille. ${n} a feraient ${e(n * 100)} m², beaucoup trop.` : u === 'a' ? `c'est la bonne taille. ${n} m², c'est trop petit ; ${n} ha (${e(n * 10000)} m²), beaucoup trop grand.` : `c'est la bonne taille. ${n} a (${e(n * 100)} m²) serait bien trop petit.`}` });
    }
    if (type === 'comparer') { // le plus grand : 3 ha ou 280 a ?
      const a = entre(rnd, 2, 9) * E.ha, b = (entre(rnd, 2, 9) * 100 + choisir(rnd, [-30, -20, 20, 40])) * E.a;
      if (a === b) return null;
      const [ga, gb] = rnd() < 0.5 ? [mesure6(a, 'ha'), mesure6(b, 'a')] : [mesure6(b, 'a'), mesure6(a, 'ha')];
      return { type, a, b, id: `co-${a}-${b}`, enonce: `Quel terrain est le plus grand ?`, choix: melanger([ga, gb], rnd), bonne: a > b ? mesure6(a, 'ha') : mesure6(b, 'a') };
    }
    if (type === 'complexe') { // « 2 ha 35 a = … a » ou « … m² »
      const h = entre(rnd, 1, 12), a = entre(rnd, 1, 99), u = choisir(rnd, ['a', 'm²']), v = h * E.ha + a * E.a;
      return { type, v, h, a, u, id: `x-${h}-${a}-${u}`, enonce: `Convertis :${grand(`${h} ha ${a} a = … ${u}`)}`, saisie: true, bonne: nombreEn6(v, u) };
    }
    return pb(rnd);
  });
}

function pb(rnd) {
  const qui = prenom(rnd), s = choisir(rnd, ['champ', 'champs', 'terrain']);
  if (s === 'champ') {
    const L = choisir(rnd, [200, 250, 300, 400, 500]), l = choisir(rnd, [100, 120, 150, 200]);
    if ((L * l) % 10000) return null;
    return probleme({ id: `pb-c-${L}-${l}`, histoire: `Le champ de l'oncle de ${qui} est un rectangle de ${L} m sur ${l} m.`, question: 'Quelle est son aire, en hectares ?', calcul: `(${L} × ${l}) : 10 000`, implicites: [10000], bonne: String((L * l) / 10000), cherche: 'l\'aire en m², puis en hectares (1 ha = 10 000 m²).', etapes: [`${L} × ${l} = ${e(L * l)} m²`, `${e(L * l)} : 10 000 = ${(L * l) / 10000} ha`], phrase: `Le champ mesure ${(L * l) / 10000} ha.` });
  }
  if (s === 'champs') {
    const t = [choisir(rnd, [2.5, 1.5, 3, 4]), choisir(rnd, [2, 5, 6]), choisir(rnd, [0.5, 1, 1.5])], ec = t.map((x) => String(x).replace('.', ','));
    const tot = t.reduce((a, b) => a + b, 0);
    return probleme({ id: `pb-s-${t.join('-')}`, histoire: `Un agriculteur a trois champs : ${ec[0]} ha, ${ec[1]} ha et ${ec[2]} ha.`, question: 'Quelle est l\'aire de tous ses champs, en ares ?', calcul: `(${ec[0]} + ${ec[1]} + ${ec[2]}) × 100`, implicites: [100], bonne: e(tot * 100), cherche: 'le total en hectares, puis en ares (1 ha = 100 a).', etapes: [`${ec.join(' + ')} = ${String(tot).replace('.', ',')} ha`, `${String(tot).replace('.', ',')} × 100 = ${e(tot * 100)} a`], phrase: `Ses champs mesurent ${e(tot * 100)} a.` });
  }
  const a = entre(rnd, 3, 9), p = choisir(rnd, [80, 100, 120, 150, 200]); // prix vraisemblable d'un terrain à bâtir en Belgique
  return probleme({ id: `pb-t-${a}-${p}`, histoire: `Les parents de ${qui} achètent un terrain de ${a} a. Il coute ${p} € le m².`, question: 'Combien coute le terrain, en euros ?', calcul: `(${a} × 100) × ${p}`, implicites: [100], bonne: e(a * 100 * p), cherche: 'l\'aire en m² (1 a = 100 m²), puis le prix.', etapes: [`${a} a = ${a * 100} m²`, `${a * 100} × ${p} = ${e(a * 100 * p)} €`], phrase: `Le terrain coute ${e(a * 100 * p)} €.` });
}

export function estJuste(q, r) {
  if (q.choix) return r === q.bonne;
  if (q.type === 'probleme') return lireNombre(r, 3) === lireNombre(q.bonne, 3);
  const u = q.type === 'convertir' ? q.u2 : q.u;
  return egalEn6(r, q.v, u);
}

export function explication(q) {
  if (q.type === 'situation') return `<p>${q.pourquoi}</p>`;
  if (q.type === 'probleme') return explicationProbleme(q);
  if (q.type === 'comparer') return `<p>J'écris les deux mesures dans la même unité : ${mesure6(q.a, 'a')} et ${mesure6(q.b, 'a')}. Le plus grand terrain mesure <b>${q.bonne}</b>.</p>`;
  if (q.type === 'complexe') return `<p>${q.h} ha = ${e(q.h * 100)} a ; ${e(q.h * 100)} a + ${q.a} a = ${mesure6(q.v, 'a')}${q.u === 'm²' ? ` ; 1 a = 100 m², donc ${mesure6(q.v, 'm²')}` : ''}. Réponse : <b>${q.bonne} ${q.u}</b>.</p>`;
  const grand2 = E[q.u1] > E[q.u2], f = grand2 ? E[q.u1] / E[q.u2] : E[q.u2] / E[q.u1];
  return `<p>1 ${grand2 ? q.u1 : q.u2} = ${e(f)} ${grand2 ? q.u2 : q.u1}. ${grand2 ? `Je multiplie par ${e(f)}` : `Je divise par ${e(f)}`} : ${mesure6(q.v, q.u1)} = <b>${mesure6(q.v, q.u2)}</b>.</p>`;
}
export const bravo = (q) => (q.type === 'probleme' ? q.phrase : q.type === 'situation' ? q.pourquoi : '');
