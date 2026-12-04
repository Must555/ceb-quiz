// Outils communs des grandeurs de 3e primaire : mesures en nombres entiers (jamais de virgule en P3),
// euros et centimes (« 2 € 50 c »), heures (« 8 h 15 ») et durées (« 1 h 15 min »), lecture des réponses tapées.
import { lireNombre } from '../../outils.js';
import { espacer } from '../../lettres.js';
import { UNITES, grandeurDe } from '../p4/grandeurs.js';

export { UNITES };
// Exposant d'une unité par rapport à la plus petite unité de sa grandeur (mm, ml, mg).
export const exp = (u) => UNITES[grandeurDe(u)][u];
// v (en plus petite unité) écrit en u, toujours entier en P3 : « 300 cm », « 2 m », « 1 500 g ».
export const en = (v, u) => v / 10 ** exp(u);
export const mes = (v, u) => `${espacer(en(v, u))} ${u}`;
// « 1 m 35 cm », « 2 kg 300 g », « 1 l 50 cl » (deuxième partie omise si 0).
export const deux = (v, u1, u2) => { const a = Math.floor(v / 10 ** exp(u1)), b = (v % 10 ** exp(u1)) / 10 ** exp(u2); return `${espacer(a)} ${u1}${b ? ` ${espacer(b)} ${u2}` : ''}`; };
// La réponse tapée vaut-elle v en u ? Une unité tapée doit être celle demandée (« 300 cm » refusé si on attend des m).
export function egal(reponse, v, u) {
  const s = String(reponse ?? '').trim();
  const tapee = s.match(/[\d\s]\s*([a-zA-Z]+)\.?$/)?.[1]?.toLowerCase();
  if (tapee && grandeurDe(tapee) && tapee !== u) return false;
  const r = lireNombre(s.replace(/\s*[a-zA-Z]+\.?$/, ''));
  return r !== null && !Number.isNaN(r) && r * 10 ** exp(u) === v;
}

// ------------------------------------------------------------ euros et centimes (c = nombre de centimes)
export const eu = (c) => { const e = Math.floor(c / 100), r = c % 100; return e && r ? `${espacer(e)} € ${r} c` : e ? `${espacer(e)} €` : `${r} c`; };
// Lit « 4 € 50 c », « 4€50 », « 4 euros 50 », « 450 c », « 4 € », « 80 c », « 4,50 » ; renvoie des centimes ou null.
export function lireEuros(reponse) {
  const s = String(reponse ?? '').trim().toLowerCase().replace(/euros?/g, '€').replace(/centimes?|cents?/g, 'c').replace(/\s+/g, ' ');
  let m = s.match(/^(\d+) ?€ ?(\d{1,2}) ?c?$/);
  if (m) return Number(m[1]) * 100 + Number(m[2]);
  m = s.match(/^(\d+) ?€$/); if (m) return Number(m[1]) * 100;
  m = s.match(/^(\d+) ?c$/); if (m) return Number(m[1]);
  m = s.match(/^(\d+)[,.](\d{2})( ?€)?$/); if (m) return Number(m[1]) * 100 + Number(m[2]);
  return null;
}

// ------------------------------------------------------------ heures et durées (en minutes)
export const hm = (t) => { const h = Math.floor(t / 60) % 24, m = t % 60; return `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}`; };
export const ecr = (t) => `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
export const dur = (d) => { const h = Math.floor(d / 60), m = d % 60; return h && m ? `${h} h ${m} min` : h ? `${h} h` : `${m} min`; };
// Lit « 45 min », « 45 », « 1 h 15 min », « 1 h 15 », « 75 minutes », « 1 h » ; renvoie des minutes ou null.
export function lireDuree(reponse) {
  const s = String(reponse ?? '').trim().toLowerCase().replace(/minutes?|mn/g, 'min').replace(/heures?/g, 'h').replace(/\s+/g, ' ');
  let m = s.match(/^(\d+) ?h ?(\d{1,2}) ?(min)?$/); if (m) return Number(m[1]) * 60 + Number(m[2]);
  m = s.match(/^(\d+) ?h$/); if (m) return Number(m[1]) * 60;
  m = s.match(/^(\d+) ?(min)?$/); if (m) return Number(m[1]);
  return null;
}
// L'heure dite autrement : « 8 h et quart », « 8 h et demie », « 9 h moins le quart ».
export const dite = (t) => { const h = Math.floor(t / 60) % 24, m = t % 60, n = (h + 1) % 24; return m === 0 ? `${h} h pile` : m === 15 ? `${h} h et quart` : m === 30 ? `${h} h et demie` : m === 45 ? `${n} h moins le quart` : hm(t); };
