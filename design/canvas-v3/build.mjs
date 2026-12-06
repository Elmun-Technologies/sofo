// node build.mjs [groupId...]  → writes ../project/*.dc.html (+ canvas.json for the given groups so far)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { doc } from './lib.mjs';
import { GROUPS } from './groups.mjs';

const require = createRequire('/home/user/sofo/package.json');
const { chromium } = require('playwright');
const OUT = path.resolve(import.meta.dirname, '../project');
const want = process.argv.slice(2);

const browser = await chromium.launch();
const page = await browser.newPage();
const sizes = JSON.parse(fs.existsSync(path.join(import.meta.dirname, 'sizes.json')) ? fs.readFileSync(path.join(import.meta.dirname, 'sizes.json'), 'utf8') : '{}');

for (const g of GROUPS) {
  for (const r of g.rows) {
    for (const a of r.boards) {
      if (want.length && !want.includes(g.id)) continue;
      const body = a.render();
      // Measure the real height at the artboard width (fixed-size boards keep theirs).
      let hgt = a.h;
      if (!a.fixed) {
        await page.setViewportSize({ width: a.w, height: 900 });
        await page.setContent(`<!doctype html><html><head><style>body{margin:0}</style></head><body>${body.replace(/<\/?x-dc>|<\/?helmet>/g, '')}</body></html>`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(150);
        hgt = Math.ceil(await page.evaluate(() => document.body.scrollHeight));
      }
      sizes[a.file] = { w: a.w, h: hgt };
      fs.writeFileSync(path.join(OUT, a.file), doc({ title: a.title, w: a.w, h: hgt, body }));
      console.log(a.file, a.w, hgt);
    }
  }
}
await browser.close();
fs.writeFileSync(path.join(import.meta.dirname, 'sizes.json'), JSON.stringify(sizes, null, 1));
