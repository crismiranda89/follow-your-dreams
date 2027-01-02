// The menu of a piece of furniture, as a sheet at the bottom of the page. Same outside as the headset's menu (house-game/quest/site/menu.js), so grab.js can use either.
import * as THREE from '../lib/three.module.min.js';
import { t } from './words.js';
const $ = id => document.getElementById(id);
export const P = { move: 'M12 3v18M3 12h18M12 3 9 6m3-3 3 3M12 21l-3-3m3 3 3-3M3 12l3-3m-3 3 3 3M21 12l-3-3m3 3-3 3', rotate: 'M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500', colour: 'M12 3c3.500 4.500 6 7.300 6 11a6 6 0 0 1-12 0c0-3.700 2.500-6.500 6-11Z', swap: 'M4 8h15m0 0-4-4m4 4-4 4M20 16H5m0 0 4-4m-4 4 4 4', size: 'M3 8.500h18v7H3zM7 8.500v3M11 8.500v4M15 8.500v3M19 8.500v4', home: 'M4 11.500 12 5l8 6.500M6.500 10v9h11v-9', remove: 'M5 7h14M9.500 7V4.500h5V7M7 7l1 13h8l1-13', close: 'm6 6 12 12M18 6 6 18', back: 'M20 12H5m0 0 6-6m-6 6 6 6', done: 'm5 12.500 4.500 4.500L19 7',
  chair: 'M7 3v18M7 12h10v9M7 8h0', sofa: 'M7 12V6h10v6M4 11v7h16v-7M4 15h16M6 18v2M18 18v2', plant: 'M8 14h8l-1.500 6h-5L8 14ZM12 14V7m0 5C8 12 6 10 5.500 7M12 11c3 0 5-2 6-5', table: 'M3 9h18M6 9v10M18 9v10', stool: 'M7 8h10M8.500 8 7 20M15.500 8 17 20M7.800 14h8.400', rug: 'M4 8h16v8H4zM8 12l4-2.500L16 12l-4 2.500L8 12Z', lamp: 'M9 4h6l2.500 6h-11L9 4ZM12 10v10M8.500 20h7', pendant: 'M12 3v6M5.500 16C6 7 18 7 18.500 16h-13ZM10 19h4', unit: 'M3 9h18v8H3zM12 9v8M6 17v3M18 17v3', vase: 'M9 4h6c-1 4 3.500 5 3.500 9 0 3-1.500 5-3 7h-7c-1.500-2-3-4-3-7C5.500 9 10 8 9 4Z' };
export class Menu {
  constructor() { this.mesh = new THREE.Object3D(); this.mat = {}; this.items = []; this.open = false; this.view = null; this.at = new THREE.Vector3(); this.key = ''; }
  show(title, items) {
    this.items = items; this.open = true; const key = document.documentElement.lang + title + items.map(i => i.n + i.on).join(); if (key === this.key) return; this.key = key;
    $('what').textContent = t(title); $('acts').replaceChildren(...items.map((it, i) => {
      const b = document.createElement('button'); b.type = 'button'; if (it.on !== undefined) b.setAttribute('aria-pressed', !!it.on); b.innerHTML = it.dab ? `<i style="background:${it.dab}"></i>` : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[it.i] || P.done}"/></svg>`;
      const s = document.createElement('span'); s.textContent = t(it.n); b.append(s); b.onclick = () => { window.TRACK?.('3d-' + (title === 'Colour' ? 'colour' : title === 'Swap it for' ? 'swap-to' : it.n.toLowerCase().replace(/[^a-z]+/g, '-'))); this.items[i].f(); }; return b;
    })); $('sheet').hidden = false; document.body.classList.add('menu');
  }
  hide() { this.open = false; this.key = ''; $('sheet').hidden = true; document.body.classList.remove('menu'); }
  heat() { } place() { } hit() { return null; }
}
