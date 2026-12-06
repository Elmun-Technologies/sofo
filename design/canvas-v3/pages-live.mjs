import { P, BD, T, SV, icon, svc, pill, chip, poster, fallbackPoster, h, head, bento, btn, crumbs, checked, avatar, grid, row, col, scroller, desktop, mobile } from './lib.mjs';

const shelf = (title, keys, { link = ['See all', 'Catalog.dc.html'], sub = '', dark = false, n = 8, overline = '' } = {}) =>
  bento(`${head(title[0], title[1], { link, sub, dark, overline })}${grid(n, keys.map((k) => poster(k, { dark })).join(''), 14, 'margin-top: 18px')}`, { dark });
const shelfM = (title, keys, { dark = false } = {}) => bento(`${h(title[0], title[1], { size: 22, dark })}${scroller(keys.map((k) => `<div style="flex: none; width: 112px">${poster(k, { fs: 12, r: 12, plus: false, dark })}</div>`).join(''), 10, 'margin-top: 12px')}`, { pad: 16, r: 24, dark });
const svcRow = (sel = 0, dark = false) => `<div style="display: flex; gap: 6px; flex-wrap: wrap">${chip('All services', { on: sel === 0, dark })}${['netflix', 'prime', 'disney', 'max', 'cr'].map((k, i) => `<a href="#" style="height: 36px; padding: 0 12px 0 5px; border-radius: 12px; display: inline-flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 700; background: ${sel === i + 1 ? (dark ? '#ffffff' : '#111317') : dark ? '#25262c' : '#ffffff'}; color: ${sel === i + 1 ? (dark ? '#0d0e11' : '#ffffff') : dark ? '#e3e5e9' : '#111317'}; box-shadow: ${dark || sel === i + 1 ? 'none' : 'inset 0 0 0 1px #dfe1e6'}">${svc(k, 26, 8)}${SV[k].n}</a>`).join('')}</div>`;

// ---------------- LANGUAGE HUB ----------------
export function hubD() {
  return desktop({
    active: 'türkçe dublaj',
    main: `${crumbs(['Home', '<span lang="tr">Türkçe dublaj</span>'])}
<section style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`<p lang="en" style="margin: 0; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #1d4ed8">LANGUAGE GUIDE</p>
<h1 style="margin: 10px 0 0; font-size: 64px; font-weight: 300; letter-spacing: -0.045em; line-height: 0.98" lang="tr">Türkçe <b style="font-weight: 800">dublaj</b> rehberi</h1>
<p style="margin: 16px 0 0; font-size: 17px; line-height: 1.6; color: #2b2f37; max-width: 620px">Movies and series you can stream in Türkiye with Turkish audio — on Netflix, Prime Video, Disney+, HBO Max and Crunchyroll. A title is here only when the service itself lists the Turkish dub.</p>
<div style="display: flex; gap: 8px; margin-top: 22px">${btn('Browse all dubbed', { kind: 'dark', h: 48, icRight: 'right', href: 'Catalog.dc.html' })}${btn('<span lang="tr">Türkçe altyazı</span> guide', { kind: 'line', h: 48 })}</div>`, { pad: 32, bg: '#dbe6ff', style: 'grid-column: span 8' })}
${bento(`<div style="display: flex; flex-direction: column; gap: 14px; height: 100%">${h('How we', 'confirm a dub', { size: 26, dark: true })}
${[['1', 'The service lists Turkish audio for the title (or season).'], ['2', 'We record it with the date we checked — shown on every page.'], ['3', 'No list, no claim: “Not confirmed by the service”, never a guess.']].map(([n, t]) => `<div style="display: flex; gap: 12px; font-size: 14px; line-height: 1.5; color: #c7cad1"><span style="flex: none; width: 28px; height: 28px; border-radius: 50%; background: #2563eb; color: #ffffff; font-weight: 800; display: flex; align-items: center; justify-content: center">${n}</span>${t}</div>`).join('')}
<span style="flex: 1"></span>${checked('Last full check: today, 03:17', true)}</div>`, { dark: true, pad: 26, style: 'grid-column: span 4' })}
</section>
${svcRow(0)}
${shelf(['Just', 'dubbed'], ['moana', 'panda', 'coco', 'arcane', 'elemental', 'luca', 'soul', 'inside'], { sub: 'Turkish audio confirmed by the service in the last two weeks', overline: 'NEW DUB' })}
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`${head('Dubbed', 'movies', { link: ['All', 'Catalog.dc.html'], size: 26 })}${grid(4, ['robot', 'inside', 'mario', 'spider'].map((k) => poster(k)).join(''), 14, 'margin-top: 16px')}`, { style: 'grid-column: span 6' })}
${bento(`${head('Dubbed', 'series', { link: ['All', 'Catalog.dc.html'], size: 26 })}${grid(4, ['arcane', 'simpsons', 'rick', 'aot'].map((k) => poster(k, { tags: ['dub'] })).join(''), 14, 'margin-top: 16px')}`, { style: 'grid-column: span 6' })}
</div>
${bento(`${head('Anime', 'with Turkish audio', { dark: true, link: ['See all', 'Catalog.dc.html'] })}${grid(8, ['demon', 'aot', 'jjk', 'onepiece', 'spirited', 'arcane', 'rick', 'simpsons'].map((k) => poster(k, { dark: true, tags: ['dub'] })).join(''), 14, 'margin-top: 18px')}`, { dark: true })}
${bento(`${head('Dub', 'collections', { link: ['All lists', 'List.dc.html'] })}${grid(4, [['Pixar filmleri', BD.coco], ['Ghibli, dublajlı', BD.spirited], ['Kış tatili için', BD.encanto], ['Süper kahramanlar', BD.spider]].map(([n, im]) => `<a href="List.dc.html" class="pc" style="position: relative; display: block; height: 170px; border-radius: 20px; overflow: hidden; background: #0d0e11; color: #ffffff"><img src="${im}" alt="" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.55"><span style="position: absolute; left: 16px; bottom: 14px; right: 16px"><span lang="tr" style="display: block; font-size: 20px; font-weight: 800">${n}</span><span style="font-size: 12px; color: #c7cad1">Editor's list · <span lang="tr">türkçe dublaj</span></span></span></a>`).join(''), 14, 'margin-top: 18px')}`)}
${bento(`<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 24px"><div style="grid-column: span 4">${h('Turkish dub on', 'streaming, explained', { size: 26 })}</div><div style="grid-column: span 8; font-size: 15px; line-height: 1.7; color: #4b5263; columns: 2; column-gap: 28px"><p style="margin: 0 0 12px">Services add Turkish audio at different times: a new film may arrive with subtitles first and get its dub weeks later. We check every title daily, so the “Just dubbed” row shows those changes as they happen.</p><p style="margin: 0">Dubs can differ by season. A series page shows the languages for each season the service reports. If something looks wrong, every page has a “Something wrong?” link.</p></div></div>`, { pad: 28 })}`,
  });
}
export function hubM() {
  return mobile({
    tab: 'Catalogue',
    main: `${bento(`<p lang="en" style="margin: 0; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #1d4ed8">LANGUAGE GUIDE</p><h1 lang="tr" style="margin: 8px 0 0; font-size: 36px; font-weight: 300; letter-spacing: -0.04em; line-height: 1">Türkçe <b style="font-weight: 800">dublaj</b> rehberi</h1><p style="margin: 10px 0 0; font-size: 15px; line-height: 1.55; color: #2b2f37">Stream with Turkish audio — only when the service confirms the dub.</p><div style="margin-top: 12px">${checked('Checked today, 03:17')}</div>`, { pad: 18, r: 24, bg: '#dbe6ff' })}
${scroller(['All', 'Netflix', 'Prime Video', 'Disney+', 'HBO Max'].map((x, i) => chip(x, { on: i === 0, h: 36 })).join(''), 6, 'margin: 0 -10px; padding: 0 10px')}
${shelfM(['Just', 'dubbed'], ['moana', 'panda', 'coco', 'arcane', 'elemental'])}
${shelfM(['Dubbed', 'movies'], ['robot', 'inside', 'mario', 'spider'])}
${shelfM(['Dubbed', 'series'], ['arcane', 'simpsons', 'rick', 'aot'])}
${shelfM(['Anime', 'dubbed'], ['demon', 'aot', 'jjk', 'onepiece'], { dark: true })}
${bento(`${h('Dub', 'collections', { size: 22 })}<div style="display: flex; flex-direction: column; gap: 8px; margin-top: 12px">${[['Pixar filmleri', BD.coco], ['Ghibli, dublajlı', BD.spirited]].map(([n, im]) => `<a href="List-m.dc.html" style="position: relative; display: block; height: 100px; border-radius: 16px; overflow: hidden; background: #0d0e11; color: #ffffff"><img src="${im}" alt="" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.55"><span lang="tr" style="position: absolute; left: 14px; bottom: 12px; font-size: 18px; font-weight: 800">${n}</span></a>`).join('')}</div>`, { pad: 16, r: 24 })}`,
  });
}

// ---------------- COLLECTION ----------------
const LIST = [
  ['coco', 'Koko', 2017, 'A boy who dreams of music crosses into the Land of the Dead.', 'disney'],
  ['inside', 'Ters Yüz 2', 2024, 'Riley turns 13 — and new emotions move into headquarters.', 'disney'],
  ['soul', 'Soul', 2020, 'A jazz teacher gets a second chance to find what makes life worth it.', 'disney'],
  ['elemental', 'Elementler', 2023, 'Fire and water meet in a city where elements live together.', 'disney'],
  ['luca', 'Luca', 2021, 'A summer on the Italian Riviera with a secret under the surface.', 'disney'],
];
export function listD() {
  return desktop({
    active: 'Collections',
    main: `${crumbs(['Home', 'Collections', '<span lang="tr">Pixar filmleri</span>'])}
<section class="dk" style="position: relative; border-radius: 28px; overflow: hidden; background: #0d0e11; color: #ffffff; padding: 36px; min-height: 300px; display: flex; flex-direction: column; justify-content: flex-end">
<div style="position: absolute; inset: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); opacity: 0.45">${['coco', 'inside', 'soul', 'elemental', 'luca'].map((k) => `<img src="${P[k]}" alt="" style="width: 100%; height: 100%; object-fit: cover">`).join('')}</div>
<div style="position: absolute; inset: 0; background: linear-gradient(90deg, #0d0e11 30%, rgba(13,14,17,0.3))"></div>
<div style="position: relative; max-width: 720px; display: flex; flex-direction: column; gap: 12px">
<p lang="en" style="margin: 0; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #ff7a47">EDITOR'S LIST · UPDATED 6 DEC 2026</p>
<h1 lang="tr" style="margin: 0; font-size: 56px; font-weight: 300; letter-spacing: -0.045em; line-height: 1">Pixar filmleri <b style="font-weight: 800">türkçe dublaj</b></h1>
<p style="margin: 0; font-size: 16px; line-height: 1.6; color: #c7cad1">Every Pixar feature you can stream in Türkiye with Turkish audio, in our order of “watch this first”. Availability re-checked daily.</p>
<div style="display: flex; gap: 8px">${btn('Save list', { kind: 'orange', ic: 'bookmark', h: 46 })}${btn('Share', { kind: 'ghost', ic: 'share', h: 46 })}</div></div></section>
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px; align-items: start">
${bento(`<ol style="list-style: none; margin: 0; padding: 0">${LIST.map(([k, n, y, d, s], i) => `<li style="display: grid; grid-template-columns: 70px 110px 1fr auto; gap: 20px; align-items: center; padding: 18px 0; ${i ? 'border-top: 1px solid #eceef1' : ''}">
<span style="font-size: 64px; font-weight: 800; line-height: 1; color: transparent; -webkit-text-stroke: 2px #111317; letter-spacing: -0.06em; text-align: center">${i + 1}</span>
<a href="Title-film.dc.html" style="display: block; aspect-ratio: 2/3; border-radius: 14px; overflow: hidden"><img src="${P[k]}" alt="${n}" style="width: 100%; height: 100%; object-fit: cover; display: block"></a>
<span><a href="Title-film.dc.html" style="display: block; font-size: 22px; font-weight: 800; letter-spacing: -0.02em">${n}</a><span style="display: block; font-size: 13px; color: #5c6476; margin-top: 2px">${y} · Animation</span><span style="display: block; font-size: 15px; color: #2b2f37; margin-top: 8px; line-height: 1.5">${d}</span>
<span style="display: flex; align-items: center; gap: 8px; margin-top: 10px; font-size: 13px; font-weight: 600">${svc(s, 22)}${SV[s].n} · Subscription ${pill('dub', 10)}${checked('checked today')}</span></span>
${btn(`Watch on ${SV[s].n}`, { h: 44, icRight: 'arrow', kind: i === 0 ? 'orange' : 'line' })}</li>`).join('')}</ol>`, { style: 'grid-column: span 8' })}
<div style="grid-column: span 4; display: flex; flex-direction: column; gap: 16px">
${bento(`${h('All on', 'one service', { size: 24 })}<p style="margin: 10px 0 14px; font-size: 14px; line-height: 1.55; color: #4b5263">Every film in this list streams on Disney+ with <span lang="tr">türkçe dublaj</span>.</p><div style="display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 16px; background: #f6f7f9">${svc('disney', 44, 12)}<span style="flex: 1"><b>Disney+</b><span style="display: block; font-size: 12px; color: #4b5263">from ₺134.99/mo</span></span>${btn('Open', { h: 38, fs: 13, icRight: 'arrow' })}</div>`)}
${bento(`${h('More', 'lists', { size: 24 })}<div style="display: flex; flex-direction: column; gap: 10px; margin-top: 14px">${[['Ghibli, dublajlı', P.spirited], ['Kış tatili için', P.encanto], ['Süper kahramanlar', P.spider]].map(([n, im]) => `<a href="#" style="display: flex; gap: 12px; align-items: center"><img src="${im}" alt="" style="width: 46px; height: 68px; border-radius: 10px; object-fit: cover"><span lang="tr" style="font-size: 15px; font-weight: 700">${n}</span><span style="margin-left: auto">${icon('right', 16, '#111317')}</span></a>`).join('')}</div>`)}
</div></div>`,
  });
}
export function listM() {
  return mobile({
    back: 'Hub-dub-m.dc.html', title: 'Pixar filmleri', tab: 'Catalogue',
    main: `${bento(`<p lang="en" style="margin: 0; font-size: 10px; font-weight: 800; letter-spacing: 0.08em; color: #ff7a47">EDITOR'S LIST · 6 DEC</p><h1 lang="tr" style="margin: 8px 0 0; font-size: 32px; font-weight: 300; letter-spacing: -0.04em; line-height: 1">Pixar filmleri <b style="font-weight: 800">türkçe dublaj</b></h1><p style="margin: 10px 0 12px; font-size: 14px; line-height: 1.5; color: #c7cad1">Every Pixar film streaming in Türkiye with Turkish audio.</p><div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">${btn('Save list', { ic: 'bookmark', h: 44, full: true })}${btn('Share', { kind: 'ghost', ic: 'share', h: 44, full: true })}</div>`, { dark: true, pad: 18, r: 24 })}
${bento(`<ol style="list-style: none; margin: 0; padding: 0">${LIST.map(([k, n, y, d, s], i) => `<li style="display: grid; grid-template-columns: 30px 72px 1fr; gap: 12px; align-items: center; padding: 12px 0; ${i ? 'border-top: 1px solid #eceef1' : ''}"><span style="font-size: 34px; font-weight: 800; color: transparent; -webkit-text-stroke: 1.5px #111317">${i + 1}</span><img src="${P[k]}" alt="" style="width: 72px; aspect-ratio: 2/3; border-radius: 10px; object-fit: cover"><span><a href="Title-film-m.dc.html" style="display: block; font-size: 17px; font-weight: 800">${n}</a><span style="display: block; font-size: 12px; color: #5c6476">${y}</span><span style="display: flex; align-items: center; gap: 6px; margin-top: 6px; font-size: 12px; font-weight: 600">${svc(s, 20)}${SV[s].n}${pill('dub', 9)}</span></span></li>`).join('')}</ol>`, { pad: 14, r: 24 })}`,
  });
}

// ---------------- SERVICE ----------------
export function serviceD() {
  return desktop({
    main: `${crumbs(['Home', 'Platforms', 'Netflix'])}
<section class="dk" style="position: relative; border-radius: 28px; overflow: hidden; background: #0d0e11; color: #ffffff; padding: 32px; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 24px">
<img src="${BD.arcane}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.28">
<div style="position: relative; grid-column: span 7; display: flex; flex-direction: column; gap: 14px">${svc('netflix', 76, 22)}
<h1 style="margin: 0; font-size: 60px; font-weight: 300; letter-spacing: -0.045em; line-height: 1">Netflix <b style="font-weight: 800">in Türkiye</b></h1>
<p style="margin: 0; font-size: 16px; line-height: 1.6; color: #c7cad1; max-width: 560px">What's new, what's leaving and what has <span lang="tr">türkçe dublaj</span> on Netflix Türkiye — checked every day.</p>
<div style="display: flex; gap: 8px">${btn('Open Netflix', { icRight: 'arrow', h: 48 })}${btn('Add to my services', { kind: 'ghost', ic: 'plus', h: 48 })}</div></div>
<div style="position: relative; grid-column: span 5; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-content: end">${[['Plans', 'from ₺149.99/mo'], ['Ways to watch', 'Subscription'], ['Turkish audio', 'Listed per title'], ['Quality', 'up to 4K HDR']].map(([k, v]) => `<div style="background: rgba(23,24,28,0.85); border-radius: 18px; padding: 14px; box-shadow: inset 0 0 0 1px #25262c"><span style="display: block; font-size: 12px; color: #9aa0ab; font-weight: 700">${k}</span><span style="display: block; font-size: 17px; font-weight: 800; margin-top: 4px">${v}</span></div>`).join('')}</div>
</section>
<div style="display: flex; gap: 6px">${['All', 'Movies', 'Series', 'Anime', 'Kids'].map((x, i) => chip(x, { on: i === 0, h: 40 })).join('')}<span style="width: 1px; background: #dfe1e6; margin: 0 6px"></span>${chip('<span lang="tr">türkçe dublaj</span>', { dot: '#2563eb', h: 40 })}${chip('<span lang="tr">türkçe altyazı</span>', { dot: '#4b5263', h: 40 })}</div>
${bento(`${head('Top 10 on', 'Netflix today', { dark: true, link: ['Full chart', '#'] })}${grid(5, ['robot', 'arcane', 'spider', 'panda', 'mario'].map((k, i) => `<div style="padding-left: 26px">${poster(k, { rank: i + 1, dark: true })}</div>`).join(''), 18, 'margin-top: 18px')}`, { dark: true })}
${shelf(['New on', 'Netflix'], ['spider', 'aot', 'robot', 'mario', 'onepiece', 'panda', 'arcane', 'demon'], { sub: 'Arrived in the last 7 days', overline: 'THIS WEEK' })}
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`${head('Leaving', 'Netflix', { size: 26, link: ['All', 'NewLeaving.dc.html'] })}<div style="display: flex; flex-direction: column; gap: 10px; margin-top: 16px">${[['simpsons', 'Simpsonlar', '9 Dec', '3 days'], ['mario', 'Süper Mario Kardeşler', '14 Dec', '8 days'], ['spirited', 'Ruhların Kaçışı', '31 Dec', '25 days']].map(([k, n, d, l]) => `<a href="Title-film.dc.html" style="display: flex; gap: 12px; align-items: center; padding: 8px; border-radius: 16px; background: #f6f7f9"><img src="${P[k]}" alt="" style="width: 44px; height: 66px; border-radius: 9px; object-fit: cover"><span style="flex: 1"><span style="display: block; font-size: 15px; font-weight: 700">${n}</span><span style="display: block; font-size: 12px; color: #5c6476">Leaves on ${d}</span></span><span style="font-size: 12px; font-weight: 800; background: #fbbf24; border-radius: 999px; padding: 4px 10px">${l}</span></a>`).join('')}</div>`, { style: 'grid-column: span 5' })}
${bento(`${head('Dubbed on', 'Netflix', { size: 26, link: ['All', 'Catalog.dc.html'] })}${grid(5, ['robot', 'arcane', 'spider', 'panda', 'mario'].map((k) => poster(k, { fs: 13 })).join(''), 12, 'margin-top: 16px')}`, { style: 'grid-column: span 7' })}
</div>
${bento(`${head('Other', 'services', { size: 26 })}${grid(4, ['prime', 'disney', 'max', 'cr'].map((k) => `<a href="#" style="display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 18px; background: #f6f7f9">${svc(k, 44, 13)}<span style="font-size: 16px; font-weight: 800">${SV[k].n}</span><span style="margin-left: auto">${icon('right', 16, '#111317')}</span></a>`).join(''), 12, 'margin-top: 16px')}`)}`,
  });
}
export function serviceM() {
  return mobile({
    back: 'Catalogue-m.dc.html', title: 'Netflix', tab: 'Catalogue',
    main: `${bento(`${svc('netflix', 56, 16)}<h1 style="margin: 12px 0 0; font-size: 34px; font-weight: 300; letter-spacing: -0.04em">Netflix <b style="font-weight: 800">in Türkiye</b></h1><p style="margin: 8px 0 12px; font-size: 14px; color: #c7cad1">Plans from ₺149.99/mo · up to 4K</p><div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">${btn('Open Netflix', { icRight: 'arrow', h: 44, full: true })}${btn('My services', { kind: 'ghost', ic: 'plus', h: 44, full: true })}</div>`, { dark: true, pad: 18, r: 24 })}
${scroller(['All', 'Movies', 'Series', 'Anime', 'Kids'].map((x, i) => chip(x, { on: i === 0, h: 36 })).join(''), 6, 'margin: 0 -10px; padding: 0 10px')}
${bento(`${h('Top 10', 'today', { size: 22, dark: true })}${scroller(['robot', 'arcane', 'spider', 'panda'].map((k, i) => `<div style="flex: none; width: 128px; padding-left: 14px">${poster(k, { fs: 12, r: 12, plus: false, rank: i + 1, dark: true })}</div>`).join(''), 6, 'margin-top: 12px')}`, { dark: true, pad: 16, r: 24 })}
${shelfM(['New on', 'Netflix'], ['spider', 'aot', 'robot', 'mario', 'onepiece'])}
${shelfM(['Leaving', 'soon'], ['simpsons', 'mario', 'spirited'])}`,
  });
}

// ---------------- NEW & LEAVING ----------------
const EV = [
  ['Today', [['14:02', 'arcane', 'Arcane — Season 2', 'dub', '+ türkçe dublaj', 'netflix'], ['12:40', 'moana', 'Moana 2', 'nw', 'Added', 'disney'], ['09:15', 'luca', 'Luca', 'lv', 'Leaves 12 Dec', 'disney']]],
  ['Yesterday, 5 Dec', [['18:30', 'aot', 'Attack on Titan', 'nw', 'Added', 'netflix'], ['11:05', 'panda', 'Kung Fu Panda 4', 'dub', '+ türkçe dublaj', 'netflix'], ['08:47', 'rick', 'Rick and Morty — Season 7', 'sub', '+ altyazı', 'max']]],
  ['Thursday, 4 Dec', [['16:20', 'jjk', 'Jujutsu Kaisen', 'free', 'Now free with ads', 'cr'], ['10:02', 'simpsons', 'Simpsonlar', 'lv', 'Leaves 9 Dec', 'disney'], ['07:55', 'onepiece', 'One Piece', 'rm', 'Removed', 'prime']]],
];
const evPill = (t, label) => {
  const c = { dub: '#2563eb', nw: '#15803d', lv: '#b45309', sub: '#4b5263', free: '#7c3aed', rm: '#b91c1c' }[t];
  return `<span${t === 'dub' || t === 'sub' ? ' lang="tr"' : ''} style="font-size: 12px; font-weight: 800; color: #ffffff; background: ${c}; border-radius: 999px; padding: 4px 10px; white-space: nowrap">${label}</span>`;
};
export function newLeavingD() {
  return desktop({
    active: 'New & leaving',
    main: `${crumbs(['Home', 'New &amp; leaving'])}
<section style="display: flex; align-items: flex-end; justify-content: space-between; gap: 24px"><div>${h('New &amp;', 'leaving', { size: 52, tag: 'h1' })}<p style="margin: 10px 0 0; font-size: 15px; color: #4b5263">Every change on Türkiye's streaming services, as we detect it. Updated daily.</p></div>${checked('Last check: today, 03:17')}</section>
<div style="display: flex; align-items: center; gap: 8px">${['Everything', 'New', 'Leaving', 'Dub &amp; subtitles', 'Free'].map((x, i) => chip(x, { on: i === 0, h: 42 })).join('')}<span style="flex: 1"></span><span style="font-size: 13px; font-weight: 700; color: #4b5263">Service</span>${['netflix', 'prime', 'disney', 'max', 'cr'].map((k) => svc(k, 34, 10)).join('')}</div>
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px; align-items: start">
<div style="grid-column: span 8; display: flex; flex-direction: column; gap: 16px">${EV.map(([day, items]) => bento(`<h2 style="margin: 0 0 6px; font-size: 20px; font-weight: 800">${day}</h2>${items.map(([tm, k, n, t, l, s]) => `<a href="${k === 'arcane' || k === 'rick' || k === 'aot' || k === 'jjk' || k === 'onepiece' || k === 'simpsons' ? 'Title-series.dc.html' : 'Title-film.dc.html'}" style="display: grid; grid-template-columns: 52px 46px 1fr auto 34px; gap: 14px; align-items: center; padding: 10px 0; border-top: 1px solid #eceef1"><span style="font-size: 13px; color: #5c6476; font-weight: 700">${tm}</span><img src="${P[k]}" alt="" style="width: 46px; height: 68px; border-radius: 9px; object-fit: cover"><span style="font-size: 16px; font-weight: 700">${n}</span>${evPill(t, l)}${svc(s, 34, 10)}</a>`).join('')}`, { pad: 20 })).join('')}
<div style="display: flex; justify-content: center">${btn('Earlier changes', { kind: 'dark', h: 48, icRight: 'down' })}</div></div>
<div style="grid-column: span 4; display: flex; flex-direction: column; gap: 16px">
${bento(`<div style="display: flex; justify-content: space-between; align-items: center">${h('Last', 'chance', { size: 26, dark: true })}<span style="font-size: 12px; color: #9aa0ab">soonest first</span></div>${[['simpsons', 'Simpsonlar', 'Disney+', '3 days'], ['luca', 'Luca', 'Disney+', '6 days'], ['mario', 'Süper Mario Kardeşler', 'Netflix', '8 days'], ['spirited', 'Ruhların Kaçışı', 'Netflix', '25 days']].map(([k, n, s, d]) => `<a href="Title-film.dc.html" style="display: flex; gap: 12px; align-items: center; padding-top: 12px"><img src="${P[k]}" alt="" style="width: 44px; height: 66px; border-radius: 9px; object-fit: cover"><span style="flex: 1"><span style="display: block; font-size: 15px; font-weight: 700">${n}</span><span style="display: block; font-size: 12px; color: #9aa0ab">${s}</span></span><span style="font-size: 12px; font-weight: 800; color: #111317; background: #fbbf24; border-radius: 999px; padding: 4px 10px">${d}</span></a>`).join('')}`, { dark: true, pad: 20 })}
${bento(`${icon('send', 26, '#111317')}<div style="margin-top: 10px">${h('Get changes', 'on Telegram', { size: 24 })}</div><p style="margin: 8px 0 14px; font-size: 14px; line-height: 1.5; color: #2b2f37">Pick your services and languages — we message you when something arrives, leaves or gets dubbed.</p>${btn('Turn on alerts', { kind: 'dark', ic: 'bell', h: 46, full: true, href: 'MyList.dc.html' })}`, { bg: '#ff5a1f', pad: 22 })}
</div></div>`,
  });
}
export function newLeavingM() {
  return mobile({
    tab: 'Catalogue',
    main: `${h('New &amp;', 'leaving', { size: 34, tag: 'h1' })}${checked('Last check: today, 03:17')}
${scroller(['Everything', 'New', 'Leaving', 'Dub &amp; subs', 'Free'].map((x, i) => chip(x, { on: i === 0, h: 36 })).join(''), 6, 'margin: 0 -10px; padding: 0 10px')}
${EV.slice(0, 2).map(([day, items]) => bento(`<h2 style="margin: 0 0 4px; font-size: 17px; font-weight: 800">${day}</h2>${items.map(([tm, k, n, t, l, s]) => `<a href="Title-film-m.dc.html" style="display: grid; grid-template-columns: 42px 1fr 28px; gap: 10px; align-items: center; padding: 10px 0; border-top: 1px solid #eceef1"><img src="${P[k]}" alt="" style="width: 42px; height: 62px; border-radius: 8px; object-fit: cover"><span style="min-width: 0"><span style="display: block; font-size: 14px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${n}</span><span style="display: flex; gap: 6px; align-items: center; margin-top: 5px"><span style="font-size: 11px; color: #5c6476; font-weight: 700">${tm}</span>${evPill(t, l)}</span></span>${svc(s, 28, 8)}</a>`).join('')}`, { pad: 16, r: 24 })).join('')}
${bento(`${h('Last', 'chance', { size: 22, dark: true })}${scroller(['simpsons', 'luca', 'mario'].map((k, i) => `<div style="flex: none; width: 112px">${poster(k, { fs: 12, r: 12, plus: false, dark: true, tags: ['lv'], meta: ['3 days left', '6 days left', '8 days left'][i] })}</div>`).join(''), 10, 'margin-top: 12px')}`, { dark: true, pad: 16, r: 24 })}`,
  });
}

// ---------------- TRAILERS ----------------
const TR = [[BD.inside, 'Ters Yüz 2', 'Resmi fragman', 'TÜRKÇE', '2:24'], [BD.spider, 'Örümcek-Adam: Örümcek-Evrenine', 'Official trailer', 'ORIGINAL', '2:31'], [BD.panda, 'Kung Fu Panda 4', 'Resmi fragman', 'TÜRKÇE', '2:05'], [BD.encanto, 'Encanto', 'Teaser', 'TÜRKÇE', '1:30'], [BD.demon, 'Demon Slayer', 'Season trailer', 'ORIGINAL', '1:48'], [BD.coco, 'Koko', 'Resmi fragman', 'TÜRKÇE', '2:12'], [BD.spirited, 'Ruhların Kaçışı', 'Re-release trailer', 'ORIGINAL', '1:56'], [BD.arcane, 'Arcane', 'Season 2 trailer', 'TÜRKÇE', '2:40']];
const trCard = ([im, n, k, l, len], { fs = 15 } = {}) => `<a href="Title-film.dc.html" class="pc" style="display: block; min-width: 0"><span style="position: relative; display: block; aspect-ratio: 16/9; border-radius: 16px; overflow: hidden"><img src="${im}" alt="" style="width: 100%; height: 100%; object-fit: cover; display: block"><span style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(13,14,17,0.2)"><span style="width: 50px; height: 50px; border-radius: 50%; background: rgba(255,255,255,0.92); display: flex; align-items: center; justify-content: center">${icon('play', 18, '#111317')}</span></span><span lang="${l === 'TÜRKÇE' ? 'tr' : 'en'}" style="position: absolute; left: 8px; top: 8px; font-size: 10px; font-weight: 800; color: #ffffff; background: ${l === 'TÜRKÇE' ? '#2563eb' : '#4b5263'}; border-radius: 999px; padding: 3px 8px">${l}</span><span style="position: absolute; right: 8px; bottom: 8px; font-size: 11px; font-weight: 700; color: #ffffff; background: rgba(0,0,0,0.75); border-radius: 6px; padding: 2px 6px">${len}</span></span><span style="display: block; margin-top: 9px; font-size: ${fs}px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${n}</span><span style="display: block; font-size: ${fs - 2}px; color: #9aa0ab">${k}</span></a>`;
export function trailersD() {
  return desktop({
    active: 'Trailers',
    main: `${crumbs(['Home', 'Trailers'])}
<section class="dk" style="background: #0d0e11; color: #ffffff; border-radius: 28px; padding: 24px; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 20px">
<div style="grid-column: span 8"><div style="position: relative; aspect-ratio: 16/9; border-radius: 20px; overflow: hidden"><img src="${BD.robot}" alt="" style="width: 100%; height: 100%; object-fit: cover"><div style="position: absolute; inset: 0; background: rgba(13,14,17,0.35); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px"><a href="#" aria-label="Play trailer: Vahşi Robot" style="width: 84px; height: 84px; border-radius: 50%; background: #ff5a1f; display: flex; align-items: center; justify-content: center">${icon('play', 30, '#111317')}</a><span style="font-size: 13px; color: #e3e5e9; background: rgba(13,14,17,0.7); border-radius: 10px; padding: 6px 10px">Plays from YouTube. Nothing loads until you press play.</span></div></div></div>
<div style="grid-column: span 4; display: flex; flex-direction: column; gap: 12px; justify-content: center"><p lang="en" style="margin: 0; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #ff7a47">TRAILER OF THE WEEK</p><h1 style="margin: 0; font-size: 44px; font-weight: 300; letter-spacing: -0.04em; line-height: 1">Vahşi Robot <b style="font-weight: 800">resmi fragman</b></h1><p style="margin: 0; font-size: 15px; color: #c7cad1">Official Turkish trailer · 2:31 · DreamWorks</p><p style="margin: 0; font-size: 14px; color: #e3e5e9; background: rgba(255,255,255,0.08); border-radius: 12px; padding: 10px 12px">${icon('check', 13, '#34d399', 2.6)} Now streaming on <b>Netflix</b> with <span lang="tr">türkçe dublaj</span></p><div style="display: flex; gap: 8px">${btn('Watch on Netflix', { icRight: 'arrow', h: 46 })}${btn('Details', { kind: 'ghost', h: 46, href: 'Title-film.dc.html' })}</div></div>
</section>
<div style="display: flex; gap: 6px; align-items: center">${['Turkish first', 'Turkish only', 'Original', 'All languages'].map((x, i) => chip(x, { on: i === 0, h: 40 })).join('')}<span style="width: 1px; height: 26px; background: #dfe1e6; margin: 0 6px"></span>${['All', 'Now streaming', 'Coming soon'].map((x, i) => chip(x, { on: i === 0, h: 40 })).join('')}</div>
${bento(`${head('New', 'trailers', { dark: true, sub: 'Official uploads only — no fan edits, no re-cuts.' })}${grid(4, TR.map((t) => trCard(t)).join(''), 16, 'margin-top: 18px')}`, { dark: true })}
${bento(`${head('Trailers for', 'coming to digital', { link: ['Release tracker', 'Coming.dc.html'] })}${grid(4, TR.slice(4).map((t) => trCard(t).replace('color: #9aa0ab', 'color: #5c6476')).join(''), 16, 'margin-top: 18px')}`)}`,
  });
}
export function trailersM() {
  return mobile({
    tab: 'Catalogue',
    main: `${bento(`<div style="position: relative; aspect-ratio: 16/9; border-radius: 16px; overflow: hidden"><img src="${BD.robot}" alt="" style="width: 100%; height: 100%; object-fit: cover"><span style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center"><span style="width: 60px; height: 60px; border-radius: 50%; background: #ff5a1f; display: flex; align-items: center; justify-content: center">${icon('play', 22, '#111317')}</span></span></div><p lang="en" style="margin: 12px 0 4px; font-size: 10px; font-weight: 800; letter-spacing: 0.08em; color: #ff7a47">TRAILER OF THE WEEK</p><h1 style="margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.03em">Vahşi Robot</h1><p style="margin: 4px 0 12px; font-size: 13px; color: #c7cad1">Resmi fragman · Netflix · <span lang="tr">dublaj</span> ✓</p>${btn('Watch on Netflix', { icRight: 'arrow', h: 46, full: true })}`, { dark: true, pad: 14, r: 24 })}
${scroller(['Turkish first', 'Original', 'Coming soon'].map((x, i) => chip(x, { on: i === 0, h: 36 })).join(''), 6, 'margin: 0 -10px; padding: 0 10px')}
${bento(col(TR.slice(0, 4).map((t) => trCard(t, { fs: 14 })).join(''), 16), { dark: true, pad: 14, r: 24 })}`,
  });
}

// ---------------- COMING TO DIGITAL ----------------
const COMING = [
  ['December 2026', [['moana', 'Moana 2', '~ 18 Dec', 'In cinemas since 28 Nov', 'disney', 'Studio window (~ 6 weeks)'], ['soul', 'Wicked: For Good', '~ 23 Dec', 'In cinemas since 21 Nov', 'prime', 'Rent/buy date announced by Universal'], ['elemental', 'Zootropolis 2', '~ 30 Dec', 'In cinemas since 26 Nov', 'disney', 'Estimate from past Disney titles']]],
  ['January 2027', [['spider', 'Spider-Man: Beyond the Spider-Verse', '~ Jan', 'In cinemas Dec 2026', 'netflix', 'Netflix pay-1 deal (Sony)'], ['panda', 'The Bad Guys 2', '~ 14 Jan', 'In cinemas since 1 Oct', 'netflix', 'Universal → Netflix window'], ['encanto', 'Elio', '15 Jan', 'Confirmed by Disney+', 'disney', 'Official date']]],
];
export function comingD() {
  return desktop({
    active: 'Coming to digital',
    main: `${crumbs(['Home', 'Coming to digital'])}
<section style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`${h('Coming to', 'digital', { size: 56, tag: 'h1' })}<p style="margin: 14px 0 0; font-size: 16px; line-height: 1.6; color: #2b2f37; max-width: 620px">Films in cinemas now and when they should reach streaming in Türkiye. A “~” date is our estimate — the source is always named. Confirmed dates have no “~”.</p>`, { pad: 32, style: 'grid-column: span 8' })}
${bento(`${icon('bell', 28, '#111317')}<div style="margin-top: 12px">${h('Tell me when', "it's streaming", { size: 26 })}</div><p style="margin: 8px 0 14px; font-size: 14px; color: #2b2f37">One alert per film, on Telegram. No spam.</p>${btn('Turn on alerts', { kind: 'dark', h: 46, full: true, href: 'MyList.dc.html' })}`, { bg: '#ff5a1f', pad: 26, style: 'grid-column: span 4' })}
</section>
${COMING.map(([m, items]) => bento(`<div style="display: flex; align-items: baseline; gap: 14px"><h2 style="margin: 0; font-size: 30px; font-weight: 300; letter-spacing: -0.035em">${m.split(' ')[0]} <b style="font-weight: 800">${m.split(' ')[1]}</b></h2></div>
${grid(3, items.map(([k, n, d, st, s, src]) => `<article style="display: grid; grid-template-columns: 110px 1fr; gap: 16px; padding: 14px; border-radius: 22px; background: #f6f7f9"><img src="${P[k]}" alt="" style="width: 110px; aspect-ratio: 2/3; border-radius: 14px; object-fit: cover"><div style="display: flex; flex-direction: column; gap: 6px"><span style="align-self: flex-start; font-size: 22px; font-weight: 800; letter-spacing: -0.02em; color: ${d.startsWith('~') ? '#111317' : '#15803d'}">${d}</span><h3 style="margin: 0; font-size: 17px; font-weight: 800">${n}</h3><span style="font-size: 13px; color: #4b5263">${st}</span><span style="display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700">${svc(s, 22)}Expected on ${SV[s].n}</span><span style="font-size: 12px; color: #4b5263; display: flex; gap: 5px; align-items: flex-start">${icon('info', 13, '#4b5263')}Source: ${src}</span><a href="#" style="margin-top: auto; font-size: 13px; font-weight: 800; color: #b93a0c; display: inline-flex; align-items: center; gap: 5px">${icon('bell', 14, '#b93a0c')}Alert me</a></div></article>`).join(''), 14, 'margin-top: 18px')}`)).join('')}`,
  });
}
export function comingM() {
  return mobile({
    tab: 'Catalogue',
    main: `${h('Coming to', 'digital', { size: 34, tag: 'h1' })}<p style="margin: 0; font-size: 14px; color: #4b5263; line-height: 1.5">“~” = our estimate, source named. Confirmed dates have no “~”.</p>
${COMING.map(([m, items]) => bento(`<h2 style="margin: 0 0 4px; font-size: 20px; font-weight: 800">${m}</h2>${items.map(([k, n, d, st, s, src]) => `<a href="Title-film-m.dc.html" style="display: grid; grid-template-columns: 64px 1fr; gap: 12px; padding: 10px 0; border-top: 1px solid #eceef1"><img src="${P[k]}" alt="" style="width: 64px; aspect-ratio: 2/3; border-radius: 10px; object-fit: cover"><span style="display: flex; flex-direction: column; gap: 3px"><span style="font-size: 18px; font-weight: 800">${d}</span><span style="font-size: 15px; font-weight: 700">${n}</span><span style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #4b5263">${svc(s, 18)}${SV[s].n} · ${src}</span></span></a>`).join('')}`, { pad: 16, r: 24 })).join('')}`,
  });
}

// ---------------- FRANCHISE ----------------
const PARTS = [
  ['Örümcek-Adam: Örümcek-Evrenine Geçiş', 'Into the Spider-Verse', 2018, 'Part 1 of 3', null, 'netflix', 'Streaming · dub ✓'],
  ['Örümcek-Adam: Örümcek-Evrenine', 'Across the Spider-Verse', 2023, 'Part 2 of 3', 'spider', 'netflix', 'Streaming · dub ✓'],
  ['Spider-Man: Beyond the Spider-Verse', 'Beyond the Spider-Verse', 2027, 'Part 3 of 3', null, null, 'In cinemas 2027 · not on streaming yet'],
];
export function franchiseD() {
  return desktop({
    active: 'Collections',
    main: `${crumbs(['Home', 'Franchises', 'Spider-Verse'])}
<section class="dk" style="position: relative; border-radius: 28px; overflow: hidden; background: #0d0e11; color: #ffffff; padding: 36px">
<img src="${BD.spider}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.4">
<div style="position: absolute; inset: 0; background: linear-gradient(90deg, #0d0e11 35%, rgba(13,14,17,0.2))"></div>
<div style="position: relative; max-width: 640px; display: flex; flex-direction: column; gap: 12px"><p lang="en" style="margin: 0; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #ff7a47">WATCH ORDER</p><h1 style="margin: 0; font-size: 56px; font-weight: 300; letter-spacing: -0.045em; line-height: 1">Spider-Verse <b style="font-weight: 800">in order</b></h1>
<p style="margin: 0; font-size: 16px; color: #e3e5e9; background: rgba(255,255,255,0.08); border-radius: 14px; padding: 12px 14px">${icon('check', 14, '#34d399', 2.6)} Parts 1–2 stream on <b>Netflix</b> in Türkiye with <span lang="tr">türkçe dublaj</span>. Part 3 is not out yet.</p>
<div style="display: flex; gap: 8px">${chip('Release order', { on: true, dark: true, h: 40 })}${chip('Story order', { dark: true, h: 40 })}</div></div></section>
${bento(`<ol style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column">${PARTS.map(([n, o, y, part, k, s, st], i) => `<li style="display: grid; grid-template-columns: 56px 130px 1fr auto; gap: 22px; align-items: center; padding: 18px 0; ${i ? 'border-top: 1px solid #eceef1' : ''}">
<span style="display: flex; flex-direction: column; align-items: center; gap: 4px"><span style="width: 46px; height: 46px; border-radius: 50%; background: ${s ? '#111317' : '#e3e5e9'}; color: ${s ? '#ffffff' : '#4b5263'}; font-size: 20px; font-weight: 800; display: flex; align-items: center; justify-content: center">${i + 1}</span></span>
<span style="display: block">${k ? `<img src="${P[k]}" alt="" style="width: 130px; aspect-ratio: 2/3; object-fit: cover; border-radius: 14px; display: block">` : fallbackPoster(o, { sub: String(y) })}</span>
<span><span style="font-size: 12px; font-weight: 800; color: #4b5263">${part} · ${y}</span><a href="Title-film.dc.html" style="display: block; font-size: 22px; font-weight: 800; letter-spacing: -0.02em; margin-top: 4px">${n}</a><span style="display: block; font-size: 13px; color: #5c6476">${o}</span><span style="display: flex; align-items: center; gap: 8px; margin-top: 10px; font-size: 13px; font-weight: 700">${s ? svc(s, 24) : icon('cal', 18, '#4b5263')}${st}</span></span>
${s ? btn('Watch on Netflix', { h: 44, icRight: 'arrow', kind: i === 0 ? 'orange' : 'line' }) : btn('Alert me', { kind: 'dark', ic: 'bell', h: 44 })}</li>`).join('')}</ol>`)}
${shelf(['More', 'animated franchises'], ['panda', 'inside', 'mario', 'moana', 'coco', 'elemental', 'soul', 'robot'])}`,
  });
}
export function franchiseM() {
  return mobile({
    back: 'Main.dc.html', title: 'Spider-Verse', tab: 'Catalogue',
    main: `${bento(`<p lang="en" style="margin: 0; font-size: 10px; font-weight: 800; letter-spacing: 0.08em; color: #ff7a47">WATCH ORDER</p><h1 style="margin: 6px 0 10px; font-size: 32px; font-weight: 300; letter-spacing: -0.04em">Spider-Verse <b style="font-weight: 800">in order</b></h1><p style="margin: 0; font-size: 14px; color: #e3e5e9">${icon('check', 13, '#34d399', 2.6)} Parts 1–2 on <b>Netflix</b> with <span lang="tr">dublaj</span></p>`, { dark: true, pad: 18, r: 24 })}
${bento(PARTS.map(([n, o, y, part, k, s, st], i) => `<div style="display: grid; grid-template-columns: 34px 76px 1fr; gap: 12px; align-items: center; padding: 12px 0; ${i ? 'border-top: 1px solid #eceef1' : ''}"><span style="width: 32px; height: 32px; border-radius: 50%; background: ${s ? '#111317' : '#e3e5e9'}; color: ${s ? '#ffffff' : '#4b5263'}; font-weight: 800; display: flex; align-items: center; justify-content: center">${i + 1}</span><span style="display: block">${k ? `<img src="${P[k]}" alt="" style="width: 76px; aspect-ratio: 2/3; object-fit: cover; border-radius: 10px; display: block">` : fallbackPoster(o, { r: 10 }).replace('font-size: 15px', 'font-size: 10px').replace('width: 30px; height: 30px', 'width: 20px; height: 20px').replace('font-size: 21px', 'font-size: 14px')}</span><span><span style="font-size: 11px; font-weight: 800; color: #4b5263">${part} · ${y}</span><span style="display: block; font-size: 15px; font-weight: 800; margin-top: 2px">${n}</span><span style="display: flex; align-items: center; gap: 6px; margin-top: 6px; font-size: 12px; font-weight: 600">${s ? svc(s, 18) : ''}${st}</span></span></div>`).join(''), { pad: 14, r: 24 })}`,
  });
}

// ---------------- PERSON ----------------
const WORK = [['robot', 'Vahşi Robot', '2024', 'Roz (voice)'], ['spider', 'Örümcek-Adam: Örümcek-Evrenine', '2023', 'Cameo'], ['elemental', 'Elementler', '2023', 'Voice'], ['moana', 'Moana 2', '2024', 'Voice'], ['inside', 'Ters Yüz 2', '2024', 'Voice'], ['coco', 'Koko', '2017', 'Voice']];
export function personD() {
  return desktop({
    main: `${crumbs(['Home', 'People', "Lupita Nyong'o"])}
<section style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`<div style="display: flex; gap: 28px; align-items: center">${avatar('LN', 180, '#ffe3d6', '#b93a0c')}<div style="display: flex; flex-direction: column; gap: 10px"><p lang="en" style="margin: 0; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #b93a0c">ACTOR</p><h1 style="margin: 0; font-size: 56px; font-weight: 800; letter-spacing: -0.045em; line-height: 1">Lupita Nyong'o</h1><p style="margin: 0; font-size: 15px; color: #4b5263">Born 1 March 1983 · Mexico City</p><p style="margin: 0; font-size: 15px; line-height: 1.6; color: #2b2f37; max-width: 620px">Kenyan-Mexican actor. Known for voice and screen roles in animation and drama.</p></div></div>`, { pad: 32, style: 'grid-column: span 8' })}
${bento(`${h('Where to watch', 'her work', { size: 26, dark: true })}<div style="display: flex; flex-direction: column; gap: 10px; margin-top: 16px">${[['netflix', 'Vahşi Robot and more'], ['disney', 'Animated features'], ['prime', 'Rent / buy']].map(([k, t]) => `<a href="#" style="display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 14px; background: #17181c">${svc(k, 36, 10)}<span><b>${SV[k].n}</b><span style="display: block; font-size: 12px; color: #9aa0ab">${t}</span></span><span style="margin-left: auto">${icon('right', 16, '#ffffff')}</span></a>`).join('')}</div>`, { dark: true, pad: 24, style: 'grid-column: span 4' })}
</section>
<div style="display: flex; gap: 6px; align-items: center">${['All', 'Acting', 'Voice'].map((x, i) => chip(x, { on: i === 0, h: 40 })).join('')}<span style="width: 1px; height: 26px; background: #dfe1e6; margin: 0 6px"></span>${chip('Streaming now', { h: 40, dot: '#15803d' })}${chip('<span lang="tr">türkçe dublaj</span>', { h: 40, dot: '#2563eb' })}</div>
${bento(`${head('Known', 'for', { size: 28 })}${grid(6, WORK.map(([k, n, y, r]) => poster(k, { name: n, meta: `${y} · ${r}` })).join(''), 16, 'margin-top: 18px')}`)}
${bento(`${head('Full', 'filmography', { size: 28 })}<ol style="list-style: none; margin: 12px 0 0; padding: 0">${WORK.map(([k, n, y, r]) => `<li style="display: grid; grid-template-columns: 70px 1fr 220px auto; gap: 16px; align-items: center; padding: 12px 0; border-top: 1px solid #eceef1"><span style="font-size: 15px; font-weight: 800; color: #4b5263">${y}</span><span><a href="Title-film.dc.html" style="font-size: 16px; font-weight: 700">${n}</a><span style="display: block; font-size: 13px; color: #5c6476">${r}</span></span><span style="display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600">${svc(T[k].s, 22)}${SV[T[k].s].n}${pill(T[k].t[0], 10)}</span>${icon('right', 16, '#111317')}</li>`).join('')}</ol>`)}`,
  });
}
export function personM() {
  return mobile({
    back: 'Title-film-m.dc.html', title: "Lupita Nyong'o", tab: 'Home',
    main: `${bento(`<div style="display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px">${avatar('LN', 110, '#ffe3d6', '#b93a0c')}<h1 style="margin: 4px 0 0; font-size: 30px; font-weight: 800; letter-spacing: -0.04em">Lupita Nyong'o</h1><p style="margin: 0; font-size: 13px; color: #4b5263">Actor · born 1983</p></div>`, { pad: 20, r: 24 })}
${scroller(['All', 'Streaming now', 'dublaj'].map((x, i) => chip(x, { on: i === 0, h: 36 })).join(''), 6, 'margin: 0 -10px; padding: 0 10px')}
${bento(`${h('Known', 'for', { size: 22 })}${grid(3, WORK.map(([k, n, y]) => poster(k, { name: n, meta: y, fs: 12, r: 12, plus: false })).join(''), 10, 'margin-top: 12px')}`, { pad: 14, r: 24 })}`,
  });
}

// ---------------- KIDS ----------------
export function kidsD() {
  return desktop({
    active: 'Kids',
    main: `${crumbs(['Home', 'Kids'])}
<section style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`<p lang="en" style="margin: 0; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #15803d">FOR FAMILIES</p><h1 style="margin: 10px 0 0; font-size: 60px; font-weight: 300; letter-spacing: -0.045em; line-height: 1">Kids' films, <b style="font-weight: 800">dubbed</b></h1><p style="margin: 14px 0 18px; font-size: 16px; line-height: 1.6; color: #2b2f37; max-width: 600px">Cartoons and family films with Turkish audio, sorted by age. Age ratings come from the official rating, never our guess.</p>
<div style="display: flex; gap: 8px; flex-wrap: wrap">${['All ages', '0–6', '7+', '13+'].map((x, i) => chip(x, { on: i === 1, h: 44, fs: 14 })).join('')}<a href="#" role="switch" aria-checked="true" style="height: 44px; padding: 0 14px; border-radius: 14px; background: #ffffff; font-size: 14px; font-weight: 700; display: inline-flex; align-items: center; gap: 10px">Dubbed only<span style="width: 36px; height: 22px; border-radius: 11px; background: #15803d; position: relative"><span style="position: absolute; right: 3px; top: 3px; width: 16px; height: 16px; border-radius: 50%; background: #ffffff"></span></span></a></div>`, { pad: 32, bg: '#d9f2e3', style: 'grid-column: span 8' })}
<a href="Title-film.dc.html" class="pc dk" style="grid-column: span 4; position: relative; border-radius: 28px; overflow: hidden; background: #0d0e11; color: #ffffff; min-height: 300px; display: block"><img src="${BD.encanto}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover"><span style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(13,14,17,0) 35%, #0d0e11)"></span><span style="position: absolute; left: 20px; right: 20px; bottom: 18px; display: flex; flex-direction: column; gap: 6px"><span style="display: flex; gap: 5px">${pill('dub')}${pill('lv')}</span><span style="font-size: 30px; font-weight: 800; letter-spacing: -0.03em">Encanto</span><span style="font-size: 13px; color: #c7cad1">Leaves Disney+ on 12 Dec · 7+</span></span></a>
</section>
${shelf(['Animated films', 'for little ones'], ['moana', 'encanto', 'coco', 'luca', 'elemental', 'panda', 'mario', 'robot'], { sub: 'Rated 0+ or 7+ · Turkish audio confirmed' })}
${shelf(['Family', 'favourites'], ['inside', 'soul', 'spirited', 'simpsons', 'robot', 'panda', 'mario', 'coco'], { sub: 'Rated 7+ · great for the whole family' })}
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`${h('Free', 'for kids', { size: 28 })}<p style="margin: 8px 0 16px; font-size: 14px; color: #4b5263">Legal, free with ads — no subscription.</p>${grid(4, ['mario', 'panda', 'simpsons', 'spirited'].map((k) => poster(k, { tags: ['free', 'dub'] })).join(''), 12)}`, { style: 'grid-column: span 7' })}
${bento(`${icon('shield', 30, '#15803d')}<div style="margin-top: 10px">${h('Parents,', 'good to know', { size: 26 })}</div><ul style="margin: 12px 0 0; padding-left: 18px; font-size: 14px; line-height: 1.7; color: #2b2f37"><li>Age ratings: RTÜK, then US/GB/DE ratings from TMDB.</li><li>“Dubbed” = the service lists Turkish audio.</li><li>Use the service's own kids profile for parental controls.</li></ul>`, { style: 'grid-column: span 5' })}
</div>`,
  });
}
export function kidsM() {
  return mobile({
    tab: 'Catalogue',
    main: `${bento(`<p lang="en" style="margin: 0; font-size: 10px; font-weight: 800; letter-spacing: 0.08em; color: #15803d">FOR FAMILIES</p><h1 style="margin: 6px 0 12px; font-size: 34px; font-weight: 300; letter-spacing: -0.04em; line-height: 1">Kids' films, <b style="font-weight: 800">dubbed</b></h1><div style="display: flex; gap: 6px; flex-wrap: wrap">${['All', '0–6', '7+', '13+'].map((x, i) => chip(x, { on: i === 1, h: 36 })).join('')}</div>`, { pad: 18, r: 24, bg: '#d9f2e3' })}
${shelfM(['For little', 'ones'], ['moana', 'encanto', 'coco', 'luca', 'elemental'])}
${shelfM(['Family', 'favourites'], ['inside', 'soul', 'simpsons', 'robot'])}
${shelfM(['Free', 'for kids'], ['mario', 'panda', 'spirited'])}`,
  });
}

export function groups({ D, Mo, F, rows }) {
  return [
    { id: 'hubs', name: 'Hubs, lists & services', rows: rows(
      { title: 'Language hub (türkçe dublaj / altyazı)', boards: [D('Hub-dub.dc.html', 'Language hub — desktop', hubD), Mo('Hub-dub-m.dc.html', 'Language hub — mobile', hubM)] },
      { title: 'Collection', boards: [D('List.dc.html', 'Collection — desktop', listD), Mo('List-m.dc.html', 'Collection — mobile', listM)] },
      { title: 'Service page', boards: [D('Service.dc.html', 'Service (Netflix) — desktop', serviceD), Mo('Service-m.dc.html', 'Service — mobile', serviceM)] },
      { title: 'Franchise / watch order', boards: [D('Franchise.dc.html', 'Franchise — desktop', franchiseD), Mo('Franchise-m.dc.html', 'Franchise — mobile', franchiseM)] },
    ) },
    { id: 'live', name: 'New, coming & trailers', rows: rows(
      { title: 'New & leaving', boards: [D('NewLeaving.dc.html', 'New & leaving — desktop', newLeavingD), Mo('NewLeaving-m.dc.html', 'New & leaving — mobile', newLeavingM)] },
      { title: 'Coming to digital', boards: [D('Coming.dc.html', 'Coming to digital — desktop', comingD), Mo('Coming-m.dc.html', 'Coming to digital — mobile', comingM)] },
      { title: 'Trailers', boards: [D('Trailers.dc.html', 'Trailers — desktop', trailersD), Mo('Trailers-m.dc.html', 'Trailers — mobile', trailersM)] },
    ) },
    { id: 'people', name: 'Kids & people', rows: rows(
      { title: 'Kids', boards: [D('Kids.dc.html', 'Kids — desktop', kidsD), Mo('Kids-m.dc.html', 'Kids — mobile', kidsM)] },
      { title: 'Person (noindex)', boards: [D('Person.dc.html', 'Person — desktop', personD), Mo('Person-m.dc.html', 'Person — mobile', personM)] },
    ) },
  ];
}
