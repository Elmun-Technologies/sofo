import { P, BD, T, SV, icon, svc, pill, chip, poster, h, head, bento, btn, crumbs, checked, avatar, grid, row, col, scroller, desktop, mobile } from './lib.mjs';

const ALL = ['robot', 'inside', 'moana', 'spider', 'panda', 'mario', 'elemental', 'soul', 'coco', 'encanto', 'luca', 'spirited', 'arcane', 'demon', 'aot', 'jjk', 'onepiece', 'rick', 'simpsons'];
const MOVIES = ['robot', 'inside', 'moana', 'spider', 'panda', 'mario', 'elemental', 'soul', 'coco', 'encanto', 'luca', 'spirited', 'robot', 'inside', 'moana'];
const box = (on) => `<span style="flex: none; width: 20px; height: 20px; border-radius: 6px; background: ${on ? '#111317' : '#ffffff'}; box-shadow: inset 0 0 0 ${on ? 0 : 1.5}px #b8bcc6; display: flex; align-items: center; justify-content: center">${on ? icon('check', 13, '#ffffff', 3) : ''}</span>`;
const radio = (on) => `<span style="flex: none; width: 20px; height: 20px; border-radius: 50%; box-shadow: inset 0 0 0 ${on ? 6 : 1.5}px ${on ? '#111317' : '#b8bcc6'}; background: #ffffff"></span>`;
const opt = (label, on, { r = false, lead = '' } = {}) => `<a href="#" role="${r ? 'radio' : 'checkbox'}" aria-checked="${on}" style="display: flex; align-items: center; gap: 10px; min-height: 34px; font-size: 14px; font-weight: ${on ? 700 : 500}">${r ? radio(on) : box(on)}${lead}${label}</a>`;
const fgroup = (title, inner, open = true) => `<details ${open ? 'open' : ''} style="border-top: 1px solid #eceef1; padding: 14px 0"><summary style="display: flex; justify-content: space-between; align-items: center; font-size: 15px; font-weight: 800">${title}${icon('down', 16, '#111317')}</summary><div style="display: flex; flex-direction: column; gap: 2px; margin-top: 8px">${inner}</div></details>`;

function filterPanel() {
  return `<div style="display: flex; justify-content: space-between; align-items: center"><h2 style="margin: 0; font-size: 18px; font-weight: 800">Filters</h2><a href="#" style="font-size: 13px; font-weight: 700; color: #b93a0c">Clear all</a></div>
<a href="#" role="switch" aria-checked="true" style="display: flex; align-items: center; justify-content: space-between; margin: 14px 0; padding: 12px; border-radius: 14px; background: #fff1eb; font-size: 14px; font-weight: 700">Only my services<span style="width: 40px; height: 24px; border-radius: 12px; background: #ff5a1f; position: relative"><span style="position: absolute; right: 3px; top: 3px; width: 18px; height: 18px; border-radius: 50%; background: #ffffff"></span></span></a>
${fgroup('Audio language', [opt('<span lang="tr">Türkçe dublaj</span>', true, { r: true, lead: '<span style="width: 8px; height: 8px; border-radius: 50%; background: #2563eb"></span>' }), opt('<span lang="tr">Türkçe altyazı</span>', false, { r: true, lead: '<span style="width: 8px; height: 8px; border-radius: 50%; background: #4b5263"></span>' }), opt('Any language', false, { r: true })].join(''))}
${fgroup('Service', ['netflix', 'prime', 'disney', 'max', 'cr'].map((k, i) => opt(SV[k].n, i === 0 || i === 2, { lead: svc(k, 22, 6) })).join(''))}
${fgroup('How to watch', [['Subscription', true], ['Free', false], ['Free with ads', false], ['Rent', false], ['Buy', false]].map(([l, on]) => opt(l, on)).join(''))}
${fgroup('Genre', `<div style="display: flex; flex-wrap: wrap; gap: 6px; padding-top: 4px">${['Animation', 'Family', 'Adventure', 'Comedy', 'Action', 'Drama', 'Fantasy', 'Sci-Fi', 'Documentary'].map((g, i) => chip(g, { on: i < 2, h: 32, fs: 12 })).join('')}</div>`)}
${fgroup('Release year', `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px"><label style="font-size: 12px; font-weight: 700; color: #4b5263">From<input value="2015" aria-label="From year" style="display: block; width: 100%; box-sizing: border-box; margin-top: 4px; height: 40px; border-radius: 12px; border: 0; box-shadow: inset 0 0 0 1px #dfe1e6; padding: 0 10px; font: inherit; font-size: 14px"></label><label style="font-size: 12px; font-weight: 700; color: #4b5263">To<input value="2026" aria-label="To year" style="display: block; width: 100%; box-sizing: border-box; margin-top: 4px; height: 40px; border-radius: 12px; border: 0; box-shadow: inset 0 0 0 1px #dfe1e6; padding: 0 10px; font: inherit; font-size: 14px"></label></div>`)}
${fgroup('Age rating', `<div style="display: flex; flex-wrap: wrap; gap: 6px">${['All', '7+', '13+', '16+', '18+'].map((g, i) => chip(g, { on: i === 1, h: 32, fs: 12 })).join('')}</div>`, false)}
${fgroup('Original language', '', false)}
${fgroup('Quality', '', false)}`;
}
const tiles = [['Animation', BD.robot], ['Family', BD.encanto], ['Adventure', BD.spider], ['Comedy', BD.panda], ['Fantasy', BD.spirited], ['Drama', BD.coco], ['Action', BD.arcane], ['Anime', BD.demon]];

export function catalogD() {
  return desktop({
    active: 'Movies',
    main: `${crumbs(['Home', 'Movies'])}
<section style="display: flex; align-items: flex-end; justify-content: space-between; gap: 24px">
<div>${h('Movies', 'to stream in Türkiye', { size: 48, tag: 'h1' })}<p style="margin: 10px 0 0; font-size: 15px; color: #4b5263; max-width: 640px">Every film on Netflix, Prime Video, Disney+, HBO Max and Crunchyroll in Türkiye — with the audio and subtitle languages each service confirms.</p></div>
<div style="display: flex; gap: 6px">${chip('Movies', { on: true, h: 40 })}${chip('Series', { h: 40 })}${chip('Anime', { h: 40 })}${chip('Kids', { h: 40 })}</div>
</section>
${grid(8, tiles.map(([n, im]) => `<a href="#" class="pc" style="position: relative; display: block; height: 112px; border-radius: 20px; overflow: hidden; background: #0d0e11; color: #ffffff"><img src="${im}" alt="" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.6"><span style="position: absolute; left: 14px; bottom: 12px; font-size: 16px; font-weight: 800">${n}</span></a>`).join(''), 12)}
<div style="display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 16px; align-items: start">
${bento(filterPanel(), { pad: 20, tag: 'aside', label: 'Filters' })}
<div style="display: flex; flex-direction: column; gap: 16px; min-width: 0">
${bento(`<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">
${['türkçe dublaj', 'Netflix', 'Disney+', 'Subscription', 'Animation', 'Family', '7+'].map((x) => `<a href="#" style="height: 34px; padding: 0 10px 0 12px; border-radius: 10px; background: #111317; color: #ffffff; font-size: 13px; font-weight: 700; display: inline-flex; align-items: center; gap: 6px"${x.startsWith('türkçe') ? ' lang="tr"' : ''}>${x}${icon('x', 13, '#ffffff', 2.6)}</a>`).join('')}
<span style="flex: 1"></span>
<span style="font-size: 13px; color: #4b5263; font-weight: 600">Sort:</span>${['Popular', 'Newest on service', 'Rating', 'Year', 'A–Z'].map((s, i) => `<a href="#" style="font-size: 13px; font-weight: 700; padding: 6px 10px; border-radius: 9px; ${i === 0 ? 'background: #f1f2f4' : 'color: #4b5263'}">${s}</a>`).join('')}
</div>`, { pad: 14, r: 20 })}
${bento(grid(5, MOVIES.map((k) => poster(k)).join(''), 18) + `<div style="display: flex; justify-content: center; margin-top: 26px">${btn('Show more', { kind: 'dark', h: 48, icRight: 'down' })}</div>`, { pad: 22 })}
${bento(`<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 24px"><div style="grid-column: span 5">${h('Animated films with', '<span lang="tr">türkçe dublaj</span>', { size: 26 })}</div><p style="grid-column: span 7; margin: 0; font-size: 15px; line-height: 1.65; color: #4b5263">This page lists animated family films you can stream in Türkiye with Turkish audio. A film appears only when the service itself confirms the dub; we check every title daily and show the date. Prices are for rent or buy; subscriptions are listed as included.</p></div>`, { pad: 26 })}
</div></div>`,
  });
}
export function catalogM() {
  return mobile({
    tab: 'Catalogue',
    main: `${crumbs(['Home', 'Movies'])}
<div>${h('Movies', 'to stream in Türkiye', { size: 30, tag: 'h1' })}</div>
${scroller(tiles.slice(0, 6).map(([n, im]) => `<a href="#" style="flex: none; position: relative; width: 118px; height: 72px; border-radius: 16px; overflow: hidden; background: #0d0e11; color: #ffffff"><img src="${im}" alt="" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.6"><span style="position: absolute; left: 10px; bottom: 8px; font-size: 13px; font-weight: 800">${n}</span></a>`).join(''), 8, 'margin: 0 -10px; padding: 0 10px')}
<div style="position: sticky; top: 0; z-index: 6; background: #eef0f3; padding: 6px 0; display: flex; gap: 6px">
<a href="Catalog-filters-m.dc.html" style="flex: 1; height: 44px; border-radius: 13px; background: #111317; color: #ffffff; font-size: 14px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 8px">${icon('sliders', 17, '#ffffff')}Filters<span style="min-width: 20px; height: 20px; border-radius: 10px; background: #ff5a1f; color: #111317; font-size: 11px; display: flex; align-items: center; justify-content: center">4</span></a>
<a href="#" style="flex: 1; height: 44px; border-radius: 13px; background: #ffffff; box-shadow: inset 0 0 0 1px #dfe1e6; font-size: 14px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px">${icon('sort', 17, '#111317')}Popular</a></div>
${scroller(['türkçe dublaj', 'Netflix', 'Disney+', 'Animation'].map((x) => `<a href="#" style="flex: none; height: 32px; padding: 0 10px; border-radius: 10px; background: #ffffff; box-shadow: inset 0 0 0 1px #dfe1e6; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 6px"${x.startsWith('türkçe') ? ' lang="tr"' : ''}>${x}${icon('x', 12, '#111317', 2.6)}</a>`).join(''), 6, 'margin: 0 -10px; padding: 0 10px')}
${bento(grid(3, MOVIES.slice(0, 12).map((k) => poster(k, { fs: 12, r: 12, plus: false })).join(''), 10) + `<div style="margin-top: 16px">${btn('Show more', { kind: 'dark', h: 46, full: true })}</div>`, { pad: 12, r: 24 })}`,
  });
}
export function catalogFiltersM() {
  return `<div style="height: 844px; overflow: hidden; position: relative">${mobile({
    tab: 'Catalogue', foot: false,
    main: `${h('Movies', 'to stream in Türkiye', { size: 30, tag: 'h1' })}${bento(grid(3, MOVIES.slice(0, 6).map((k) => poster(k, { fs: 12, r: 12, plus: false })).join(''), 10), { pad: 12, r: 24 })}`,
    overlay: `<div style="position: absolute; inset: 0; background: rgba(13,14,17,0.55); z-index: 30"></div>
<div role="dialog" aria-modal="true" aria-labelledby="fs-h" style="position: absolute; left: 0; right: 0; bottom: 0; top: 70px; z-index: 31; background: #ffffff; border-radius: 26px 26px 0 0; display: flex; flex-direction: column">
<div style="display: flex; justify-content: center; padding-top: 8px"><span style="width: 40px; height: 5px; border-radius: 3px; background: #d6d9df"></span></div>
<div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 16px 4px"><h2 id="fs-h" style="margin: 0; font-size: 22px; font-weight: 800">Filters</h2><a href="Catalog-m.dc.html" aria-label="Close" style="width: 44px; height: 44px; border-radius: 12px; background: #f1f2f4; display: flex; align-items: center; justify-content: center">${icon('x', 18, '#111317', 2.2)}</a></div>
<div style="flex: 1; overflow: auto; padding: 0 16px">${filterPanel().replace(/^<div[\s\S]*?<\/div>/, '')}</div>
<div style="display: grid; grid-template-columns: 1fr 2fr; gap: 8px; padding: 12px 16px 28px; border-top: 1px solid #eceef1">${btn('Clear', { kind: 'light', h: 50, full: true })}${btn('Show titles', { h: 50, full: true })}</div>
</div>`,
  })}</div>`;
}

// ---------------- SEARCH ----------------
const resultRow = (k, extra = {}) => {
  const t = T[k];
  return `<a href="${k === 'arcane' ? 'Title-series.dc.html' : 'Title-film.dc.html'}" class="pc" style="display: grid; grid-template-columns: 64px 1fr auto; gap: 14px; align-items: center; padding: 12px 0; border-top: 1px solid #eceef1">
<span style="display: block; aspect-ratio: 2/3; border-radius: 10px; overflow: hidden"><img src="${P[k]}" alt="" style="width: 100%; height: 100%; object-fit: cover; display: block"></span>
<span style="min-width: 0"><span style="display: block; font-size: 17px; font-weight: 800">${extra.name ?? t.name}</span><span style="display: block; font-size: 13px; color: #5c6476; margin-top: 2px">${extra.meta ?? `${t.y} · ${extra.type ?? 'Movie'}${extra.orig ? ` · ${extra.orig}` : ''}`}</span>
<span style="display: flex; align-items: center; gap: 8px; margin-top: 7px; font-size: 13px; font-weight: 600">${svc(t.s, 22)}${SV[t.s].n}${t.t.map((x) => pill(x, 10)).join('')}<span style="color: #4b5263; font-weight: 500">· checked today</span></span></span>
${btn(`Watch on ${SV[t.s].n}`, { h: 40, fs: 13, icRight: 'arrow', kind: extra.best ? 'orange' : 'line' })}</a>`;
};
export function searchD() {
  return desktop({
    query: 'robot',
    main: `<section style="display: flex; align-items: flex-end; justify-content: space-between">${h('Results for', '“robot”', { size: 40, tag: 'h1' })}<span style="font-size: 13px; color: #4b5263">Search results are not indexed</span></section>
<div style="display: flex; gap: 6px; align-items: center">${['All', 'Movies', 'Series', 'People', 'Services'].map((x, i) => chip(x, { on: i === 0, h: 40 })).join('')}<span style="width: 1px; height: 26px; background: #dfe1e6; margin: 0 6px"></span>${chip('<span lang="tr">türkçe dublaj</span>', { dot: '#2563eb', h: 40 })}${chip('On my services', { h: 40 })}</div>
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px; align-items: start">
<div style="grid-column: span 8; display: flex; flex-direction: column; gap: 16px">
${bento(`<div style="display: grid; grid-template-columns: 170px 1fr; gap: 22px; align-items: center"><img src="${P.robot}" alt="Vahşi Robot poster" style="width: 170px; aspect-ratio: 2/3; object-fit: cover; border-radius: 18px">
<div style="display: flex; flex-direction: column; gap: 10px"><p lang="en" style="margin: 0; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #ff7a47">BEST MATCH</p><h2 style="margin: 0; font-size: 40px; font-weight: 800; letter-spacing: -0.04em">Vahşi Robot</h2><p style="margin: 0; font-size: 14px; color: #9aa0ab">The Wild Robot · 2024 · Movie · 1h 42m</p>
<p style="margin: 0; font-size: 16px; color: #e3e5e9; background: rgba(255,255,255,0.08); border-radius: 14px; padding: 12px 14px">${icon('check', 14, '#34d399', 2.6)} Streaming on <b>Netflix</b> in Türkiye with <span lang="tr">türkçe dublaj</span> · checked today</p>
<div style="display: flex; gap: 8px">${btn('Watch on Netflix', { icRight: 'arrow', h: 46 })}${btn('Details', { kind: 'ghost', h: 46, href: 'Title-film.dc.html' })}${btn('My list', { kind: 'ghost', ic: 'bookmark', h: 46 })}</div></div></div>`, { dark: true })}
${bento(`${h('Titles', '', { size: 24 })}<div style="margin-top: 8px">${resultRow('mario', { name: 'Robotlar', meta: '2005 · Movie · Robots', type: 'Movie' })}${resultRow('spider', { name: 'Mega Robot', meta: '2022 · Series · Mecha', type: 'Series' })}${resultRow('arcane', { meta: '2021 · Series · “Hextech robot” in plot' })}${resultRow('elemental', { name: 'Robot Dreams', meta: '2023 · Movie · Animation' })}</div>`)}
</div>
<div style="grid-column: span 4; display: flex; flex-direction: column; gap: 16px">
${bento(`${h('People', '', { size: 24 })}<div style="display: flex; flex-direction: column; gap: 12px; margin-top: 14px">${[['LN', "Lupita Nyong'o", 'Actor · Vahşi Robot'], ['CS', 'Chris Sanders', 'Director · Vahşi Robot'], ['RD', 'Robert Downey Jr.', 'Actor']].map(([i, n, r], j) => `<a href="Person.dc.html" style="display: flex; gap: 12px; align-items: center">${avatar(i, 44, ['#ffe3d6', '#dbe6ff', '#d9f2e3'][j], '#111317')}<span><span style="display: block; font-size: 15px; font-weight: 700">${n}</span><span style="display: block; font-size: 12px; color: #5c6476">${r}</span></span></a>`).join('')}</div>`)}
${bento(`${h('Categories', '', { size: 24 })}<div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px">${['Robots &amp; AI', 'Animation', 'Sci-Fi', 'Family'].map((x) => chip(x, { h: 34 })).join('')}</div>`)}
${bento(`<div style="display: flex; gap: 12px; align-items: flex-start">${icon('info', 20, '#b93a0c')}<p style="margin: 0; font-size: 14px; line-height: 1.55; color: #4b5263">Can't find it? We only list titles on legal services in Türkiye. <a href="Search-empty.dc.html" style="font-weight: 700; color: #b93a0c">Request a title</a></p></div>`, { bg: '#fff1eb' })}
</div></div>`,
  });
}
export function searchSuggestD() {
  const sug = `<div role="listbox" aria-label="Suggestions" style="position: absolute; top: 120px; left: 50%; transform: translateX(-50%); margin-left: 50px; width: 720px; z-index: 40; background: #ffffff; border-radius: 22px; box-shadow: 0 24px 60px rgba(13,14,17,0.22), 0 0 0 1px #e3e5e9; padding: 10px">
<p style="margin: 6px 10px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263" lang="en">TITLES</p>
${['robot', 'arcane', 'mario'].map((k, i) => `<a href="Title-film.dc.html" role="option" aria-selected="${i === 0}" style="display: flex; align-items: center; gap: 12px; padding: 8px 10px; border-radius: 14px; background: ${i === 0 ? '#f1f2f4' : 'transparent'}"><img src="${P[k]}" alt="" style="width: 36px; height: 54px; border-radius: 8px; object-fit: cover"><span style="flex: 1"><span style="display: block; font-size: 15px; font-weight: 700">${['<mark style="background: #ffe3d6">Vah</mark>şi Robot', 'Arcane', 'Süper Mario Kardeşler'][i]}</span><span style="display: block; font-size: 12px; color: #5c6476">${[2024, 2021, 2023][i]} · ${SV[T[k].s].n}</span></span>${pill(T[k].t[0], 10)}</a>`).join('')}
<p style="margin: 10px 10px 6px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263" lang="en">CATEGORY / PLATFORM</p>
<a href="Catalog.dc.html" role="option" style="display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 14px">${icon('grid', 18, '#111317')}<span style="font-size: 15px; font-weight: 700">Animation <span style="color: #5c6476; font-weight: 500">· Category</span></span></a>
<a href="Service.dc.html" role="option" style="display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 14px">${svc('netflix', 22)}<span style="font-size: 15px; font-weight: 700">Netflix <span style="color: #5c6476; font-weight: 500">· Platform</span></span></a>
<a href="Search.dc.html" style="display: flex; align-items: center; justify-content: space-between; margin-top: 6px; padding: 12px; border-radius: 14px; background: #111317; color: #ffffff; font-size: 14px; font-weight: 700">See all results for “vah”${icon('right', 16, '#ffffff')}</a>
</div>
<div style="position: absolute; inset: 162px 0 0 0; background: rgba(13,14,17,0.35); z-index: 39"></div>`;
  return `<div style="height: 900px; overflow: hidden; position: relative">${desktop({ query: 'vah', main: `${bento('<div style="height: 560px"></div>', { dark: true })}`, overlay: sug })}</div>`;
}
export function searchEmptyD() {
  return desktop({
    query: 'xyzzy film',
    main: `<section style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`<div style="display: flex; flex-direction: column; gap: 16px; max-width: 620px">${icon('search', 34, '#b93a0c', 2)}${h('No legal stream for', '“xyzzy film”', { size: 44, tag: 'h1' })}<p style="margin: 0; font-size: 16px; line-height: 1.6; color: #4b5263">We searched titles, original names, people and services in Türkiye. Check the spelling, try the original title — or ask us to add it. We only list titles that play on a legal service.</p>
<form style="display: flex; gap: 8px; margin-top: 6px"><label style="flex: 1"><span style="display: block; font-size: 13px; font-weight: 700; margin-bottom: 6px">Title you're looking for</span><input value="xyzzy film" style="width: 100%; box-sizing: border-box; height: 50px; border-radius: 14px; border: 0; box-shadow: inset 0 0 0 1px #c9cdd4; padding: 0 14px; font: inherit; font-size: 15px"></label><span style="align-self: flex-end">${btn('Request this title', { kind: 'dark', h: 50 })}</span></form>
<p style="margin: 0; font-size: 13px; color: #4b5263">No account needed. We don't store anything that identifies you.</p></div>`, { pad: 36, style: 'grid-column: span 7' })}
${bento(`${h('Try', 'instead', { size: 26 })}<div style="display: flex; flex-direction: column; gap: 8px; margin-top: 16px">${['Vahşi Robot', 'Arcane', 'Ters Yüz 2', 'Netflix · türkçe dublaj', 'Coming to digital'].map((x) => `<a href="#" style="height: 48px; padding: 0 14px; border-radius: 14px; background: #f1f2f4; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: space-between">${x}${icon('right', 16, '#111317')}</a>`).join('')}</div>`, { pad: 28, style: 'grid-column: span 5' })}
</section>
${bento(`${head('Popular', 'right now', { link: ['Catalogue', 'Catalog.dc.html'] })}${grid(8, ['robot', 'inside', 'arcane', 'moana', 'demon', 'spider', 'panda', 'jjk'].map((k) => poster(k)).join(''), 14, 'margin-top: 18px')}`)}`,
  });
}
export function searchM() {
  return mobile({
    tab: 'Search', query: 'robot',
    main: `${scroller(['All', 'Movies', 'Series', 'People'].map((x, i) => chip(x, { on: i === 0, h: 36 })).join('') + chip('<span lang="tr">dublaj</span>', { dot: '#2563eb', h: 36 }), 6, 'margin: 0 -10px; padding: 0 10px')}
${bento(`<p lang="en" style="margin: 0; font-size: 10px; font-weight: 800; letter-spacing: 0.08em; color: #ff7a47">BEST MATCH</p><div style="display: flex; gap: 12px; margin-top: 10px"><img src="${P.robot}" alt="" style="width: 84px; aspect-ratio: 2/3; border-radius: 12px; object-fit: cover"><div style="display: flex; flex-direction: column; gap: 6px"><h2 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.03em">Vahşi Robot</h2><span style="font-size: 12px; color: #9aa0ab">2024 · Movie</span><span style="font-size: 13px; color: #e3e5e9">${icon('check', 12, '#34d399', 2.6)} Netflix · <span lang="tr">türkçe dublaj</span></span></div></div><div style="margin-top: 12px">${btn('Watch on Netflix', { icRight: 'arrow', h: 46, full: true })}</div>`, { dark: true, pad: 16, r: 24 })}
${bento(`${h('Titles', '', { size: 20 })}${['mario', 'spider', 'arcane', 'elemental'].map((k, i) => `<a href="Title-film-m.dc.html" style="display: flex; gap: 12px; align-items: center; padding: 10px 0; border-top: 1px solid #eceef1; ${i === 0 ? 'margin-top: 8px' : ''}"><img src="${P[k]}" alt="" style="width: 48px; aspect-ratio: 2/3; border-radius: 8px; object-fit: cover"><span style="flex: 1; min-width: 0"><span style="display: block; font-size: 15px; font-weight: 700">${['Robotlar', 'Mega Robot', 'Arcane', 'Robot Dreams'][i]}</span><span style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #5c6476; margin-top: 4px">${svc(T[k].s, 18)}${SV[T[k].s].n} · ${[2005, 2022, 2021, 2023][i]}</span></span>${icon('right', 16, '#111317')}</a>`).join('')}`, { pad: 16, r: 24 })}
${bento(`${h('People', '', { size: 20 })}${scroller([['LN', "Lupita Nyong'o"], ['CS', 'Chris Sanders'], ['RD', 'Robert Downey Jr.']].map(([i, n], j) => `<a href="Person-m.dc.html" style="flex: none; width: 84px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; font-size: 12px; font-weight: 700">${avatar(i, 60, ['#ffe3d6', '#dbe6ff', '#d9f2e3'][j], '#111317')}${n}</a>`).join(''), 10, 'margin-top: 12px')}`, { pad: 16, r: 24 })}`,
  });
}
export function searchEmptyM() {
  return mobile({
    tab: 'Search', query: 'xyzzy film',
    main: `${bento(`${icon('search', 28, '#b93a0c')}<div style="margin-top: 10px">${h('No legal stream for', '“xyzzy film”', { size: 28, tag: 'h1' })}</div><p style="margin: 10px 0 14px; font-size: 15px; line-height: 1.55; color: #4b5263">Check the spelling or try the original title. Or ask us to add it.</p><label><span style="display: block; font-size: 13px; font-weight: 700; margin-bottom: 6px">Title you're looking for</span><input value="xyzzy film" style="width: 100%; box-sizing: border-box; height: 50px; border-radius: 14px; border: 0; box-shadow: inset 0 0 0 1px #c9cdd4; padding: 0 14px; font: inherit; font-size: 16px"></label><div style="margin-top: 10px">${btn('Request this title', { kind: 'dark', h: 50, full: true })}</div>`, { pad: 18, r: 24 })}
${bento(`${h('Popular', 'right now', { size: 20 })}${grid(3, ['robot', 'inside', 'arcane', 'moana', 'demon', 'spider'].map((k) => poster(k, { fs: 12, r: 12, plus: false })).join(''), 10, 'margin-top: 12px')}`, { pad: 16, r: 24 })}`,
  });
}

// ---------------- MEGA MENU / CATALOGUE TAB ----------------
const SECTIONS = [['Movies', 'film'], ['Series', 'tv'], ['Anime', 'sparkle'], ['Kids', 'star'], ['Free to watch', 'play'], ['Türkçe dublaj', 'globe'], ['Türkçe altyazı', 'globe'], ['New &amp; leaving', 'clock'], ['Coming to digital', 'cal'], ['Trailers', 'play'], ['Collections', 'layers']];
export function megaMenuD() {
  const menu = `<div style="position: absolute; top: 162px; left: 0; right: 0; bottom: 0; background: rgba(13,14,17,0.45); z-index: 30"></div>
<div role="dialog" aria-label="Catalogue" style="position: absolute; top: 118px; left: 32px; right: 32px; z-index: 31; background: #ffffff; border-radius: 26px; box-shadow: 0 30px 80px rgba(13,14,17,0.3); padding: 18px; display: grid; grid-template-columns: 260px 1fr 300px; gap: 18px">
<nav aria-label="Sections" style="display: flex; flex-direction: column; gap: 2px; border-right: 1px solid #eceef1; padding-right: 14px">${SECTIONS.map(([l, ic], i) => `<a href="Catalog.dc.html"${l.startsWith('Türkçe') ? ' lang="tr"' : ''} style="height: 44px; padding: 0 12px; border-radius: 12px; display: flex; align-items: center; gap: 10px; font-size: 15px; font-weight: 700; background: ${i === 0 ? '#fff1eb' : 'transparent'}; color: ${i === 0 ? '#b93a0c' : '#111317'}">${icon(ic === 'film' ? 'tv' : ic, 17, i === 0 ? '#b93a0c' : '#4b5263')}${l}${i === 0 ? `<span style="margin-left: auto">${icon('right', 15, '#b93a0c')}</span>` : ''}</a>`).join('')}</nav>
<div><div style="display: flex; justify-content: space-between; align-items: center">${h('Movies', 'by genre', { size: 26 })}${btn('All movies', { kind: 'dark', h: 40, fs: 13, icRight: 'right', href: 'Catalog.dc.html' })}</div>
${grid(4, tiles.concat([['Documentary', BD.inside], ['Musical', BD.coco], ['Sci-Fi', BD.robot], ['Mystery', BD.spirited]]).map(([n, im]) => `<a href="Catalog.dc.html" class="pc" style="position: relative; display: block; height: 96px; border-radius: 16px; overflow: hidden; background: #0d0e11; color: #ffffff"><img src="${im}" alt="" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.6"><span style="position: absolute; left: 12px; bottom: 10px; font-size: 15px; font-weight: 800">${n}</span></a>`).join(''), 10, 'margin-top: 14px')}
<div style="display: flex; gap: 6px; flex-wrap: wrap; margin-top: 14px">${['Movies with <span lang="tr">türkçe dublaj</span>', 'Free movies', 'Newest on Netflix', '4K movies', 'Leaving this month'].map((x) => chip(x, { h: 34, fs: 13 })).join('')}</div></div>
<div style="display: flex; flex-direction: column; gap: 10px; background: #f6f7f9; border-radius: 20px; padding: 14px"><p lang="en" style="margin: 0; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263">PLATFORMS</p>${['netflix', 'prime', 'disney', 'max', 'cr'].map((k) => `<a href="Service.dc.html" style="display: flex; align-items: center; gap: 10px; height: 44px; padding: 0 8px; border-radius: 12px; background: #ffffff; font-size: 14px; font-weight: 700">${svc(k, 30, 9)}${SV[k].n}<span style="margin-left: auto">${icon('right', 15, '#4b5263')}</span></a>`).join('')}
<p lang="en" style="margin: 8px 0 0; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263">COLLECTIONS</p>${['Pixar filmleri', 'Ghibli, dublajlı', 'Kış tatili için'].map((x) => `<a href="List.dc.html" lang="tr" style="font-size: 14px; font-weight: 700">${x} →</a>`).join('')}</div>
</div>`;
  return `<div style="height: 900px; overflow: hidden; position: relative">${desktop({ menuOpen: true, main: bento('<div style="height: 560px"></div>', { dark: true }), overlay: menu })}</div>`;
}
export function catalogueTabM() {
  return mobile({
    tab: 'Catalogue', search: true,
    main: `${h('Catalogue', '', { size: 30, tag: 'h1' })}
${grid(2, [['Movies', BD.robot], ['Series', BD.arcane], ['Anime', BD.demon], ['Kids', BD.encanto]].map(([n, im]) => `<a href="Catalog-m.dc.html" style="position: relative; display: block; height: 96px; border-radius: 18px; overflow: hidden; background: #0d0e11; color: #ffffff"><img src="${im}" alt="" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.6"><span style="position: absolute; left: 12px; bottom: 10px; font-size: 17px; font-weight: 800">${n}</span></a>`).join(''), 8)}
${bento(`<p lang="en" style="margin: 0 0 6px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263">BY LANGUAGE</p>${[['Türkçe dublaj', '#2563eb'], ['Türkçe altyazı', '#4b5263']].map(([l, c]) => `<a href="Hub-dub-m.dc.html" lang="tr" style="display: flex; align-items: center; gap: 10px; height: 50px; border-top: 1px solid #eceef1; font-size: 15px; font-weight: 700"><span style="width: 9px; height: 9px; border-radius: 50%; background: ${c}"></span>${l}<span style="margin-left: auto">${icon('right', 16, '#111317')}</span></a>`).join('')}`, { pad: 16, r: 24 })}
${bento(`<p lang="en" style="margin: 0 0 6px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263">WHAT'S CHANGING</p>${[['New &amp; leaving', 'clock', 'NewLeaving-m.dc.html'], ['Coming to digital', 'cal', 'Coming-m.dc.html'], ['Trailers', 'play', 'Trailers-m.dc.html'], ['Free to watch', 'star', 'Catalog-m.dc.html'], ['Collections', 'layers', 'List-m.dc.html']].map(([l, ic, href]) => `<a href="${href}" style="display: flex; align-items: center; gap: 10px; height: 50px; border-top: 1px solid #eceef1; font-size: 15px; font-weight: 700">${icon(ic, 18, '#4b5263')}${l}<span style="margin-left: auto">${icon('right', 16, '#111317')}</span></a>`).join('')}`, { pad: 16, r: 24 })}
${bento(`<p lang="en" style="margin: 0 0 10px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263">PLATFORMS</p>${grid(5, ['netflix', 'prime', 'disney', 'max', 'cr'].map((k) => `<a href="Service-m.dc.html" aria-label="${SV[k].n}" style="display: flex; justify-content: center">${svc(k, 52, 15)}</a>`).join(''), 8)}`, { pad: 16, r: 24 })}`,
  });
}
