// node index.mjs groupId... → ../project/canvas.json listing home + the given groups (published so far)
import fs from 'node:fs';
import path from 'node:path';
import { GROUPS } from './groups.mjs';
import { NOTES } from './notes.mjs';
const sizes = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'sizes.json'), 'utf8'));
const ids = process.argv.slice(2);
const c = { v: 3, createdOnFiles: { v: 1, at: '2026-12-05T19:00:00Z' }, title: 'Sofo — v3 page designs', launch: { view: 'canvas', page: 'home' },
  pages: [{ id: 'home', name: 'Home' }], boards: {
    'Main.dc.html': { x: 0, y: 0, w: 1440, h: 4600, title: 'Home v3 — desktop', expand: 'fill', page: 'home' },
    'Mobile.dc.html': { x: 1520, y: 0, w: 390, h: 5000, title: 'Home v3 — mobile', page: 'home' } },
  order: ['Main.dc.html', 'Mobile.dc.html'], notes: {}, designSystems: [] };
for (const g of GROUPS.filter((g) => ids.includes(g.id))) {
  c.pages.push({ id: g.id, name: g.name });
  let y = 0;
  g.rows.forEach((r, ri) => {
    let x = 0, mh = 0;
    c.notes[`${g.id}-r${ri}`] = { x: 0, y: y, text: r.title, kind: 'title1', maxW: 2400, page: g.id };
    const top = y + 300;
    for (const b of r.boards) {
      const s = sizes[b.file];
      c.boards[b.file] = { x, y: top, w: s.w, h: s.h, title: b.title, page: g.id, ...(s.w >= 1200 && !b.fixed ? { expand: 'fill' } : {}) };
      c.order.push(b.file);
      x += s.w + 80; mh = Math.max(mh, s.h);
    }
    if (NOTES[r.title]) c.notes[`${g.id}-n${ri}`] = { x, y: top, w: 360, text: NOTES[r.title], fill: 'yellow' === 'x' ? 'gray' : 'orange', size: 's', page: g.id };
    y = top + mh + 120;
  });
}
fs.writeFileSync(path.resolve(import.meta.dirname, '../project/canvas.json'), JSON.stringify(c));
console.log('boards', Object.keys(c.boards).length, 'pages', c.pages.length);
