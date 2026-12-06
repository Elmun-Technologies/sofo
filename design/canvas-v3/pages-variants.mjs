import { P, BD, T, SV, icon, svc, pill, chip, poster, fallbackPoster, h, head, bento, btn, crumbs, checked, avatar, grid, scroller, desktop, mobile } from './lib.mjs';

// ---------------- TABLET (820) ----------------
function tabHeader(active = '') {
  return `<div class="dk" style="background: #0d0e11; color: #c7cad1; font-size: 12px; height: 32px; display: flex; align-items: center; gap: 8px; padding: 0 24px"><span style="width: 6px; height: 6px; border-radius: 50%; background: #34d399"></span>Legal services only · checked daily<span style="flex: 1"></span><a href="#" style="color: #ffffff; font-weight: 700">Türkiye · English</a></div>
<header style="background: #ffffff; padding: 12px 24px 0">
<div style="display: flex; align-items: center; gap: 10px">
<a href="Main.dc.html" style="display: flex; align-items: center; gap: 7px"><span style="width: 34px; height: 34px; border-radius: 9px; background: #ff5a1f; color: #ffffff; font-family: Nunito, sans-serif; font-weight: 900; font-size: 24px; display: flex; align-items: center; justify-content: center; line-height: 1">s</span><span style="font-family: Nunito, sans-serif; font-weight: 900; font-size: 25px">sofo</span></a>
<a href="MegaMenu.dc.html" style="height: 46px; padding: 0 14px; border-radius: 13px; background: #ff5a1f; font-weight: 800; font-size: 14px; display: flex; align-items: center; gap: 8px">${icon('grid', 16, '#111317', 2.3)}Catalogue</a>
<label style="flex: 1; display: flex; align-items: center; gap: 8px; height: 46px; border-radius: 13px; background: #f1f2f4; padding: 0 5px 0 14px; box-shadow: inset 0 0 0 1px #e3e5e9; min-width: 0">${icon('search', 17, '#5c6476')}<input aria-label="Search" placeholder="Search a title" style="border: 0; background: transparent; font: inherit; flex: 1; min-width: 0"><span style="width: 38px; height: 38px; border-radius: 10px; background: #ff5a1f; display: flex; align-items: center; justify-content: center">${icon('search', 16, '#111317', 2.4)}</span></label>
${['bell', 'bookmark'].map((i) => `<a href="MyList.dc.html" aria-label="${i === 'bell' ? 'Alerts' : 'My list'}" style="width: 46px; height: 46px; border-radius: 13px; background: #f1f2f4; display: flex; align-items: center; justify-content: center">${icon(i, 18, '#111317')}</a>`).join('')}
</div>
<nav aria-label="Main" class="scr" style="display: flex; gap: 4px; overflow-x: auto; margin: 10px -24px 0; padding: 0 24px 10px; font-size: 14px; font-weight: 600">${['New & leaving', 'Movies', 'Series', 'Anime', 'Kids', 'türkçe dublaj', 'türkçe altyazı', 'Coming to digital', 'Trailers'].map((l) => `<a href="#" style="flex: none; height: 34px; padding: 0 12px; border-radius: 10px; display: flex; align-items: center; background: ${l === active ? '#111317' : 'transparent'}; color: ${l === active ? '#ffffff' : '#111317'}"${l.startsWith('türkçe') ? ' lang="tr"' : ''}>${l}</a>`).join('')}</nav>
</header>`;
}
const tabFooter = () => `<footer class="dk" style="background: #0d0e11; color: #c7cad1; padding: 28px 24px; font-size: 13px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px"><div><span style="font-family: Nunito, sans-serif; font-weight: 900; font-size: 24px; color: #ffffff">sofo</span><p style="margin: 6px 0 0">Legal services only. We never host video.</p></div><div style="display: flex; flex-direction: column; gap: 6px"><a href="#">Movies</a><a href="#">Series</a><a href="#" lang="tr">Türkçe dublaj</a></div><div style="display: flex; flex-direction: column; gap: 6px"><a href="#">How it works</a><a href="#">Privacy</a><a href="#">Telegram alerts</a></div></footer>`;
const tablet = (inner, active) => `<div style="width: 820px; font-family: Manrope, system-ui, sans-serif; color: #111317; background: #eef0f3">${tabHeader(active)}<main style="padding: 14px 24px 28px; display: flex; flex-direction: column; gap: 14px">${inner}</main>${tabFooter()}</div>`;

export function homeT() {
  return tablet(`<section class="dk" style="background: #0d0e11; color: #ffffff; border-radius: 26px; padding: 12px; display: flex; flex-direction: column; gap: 12px">
<a href="Title-film.dc.html" style="position: relative; display: block; height: 380px; border-radius: 18px; overflow: hidden"><img src="${BD.robot}" alt="" style="width: 100%; height: 100%; object-fit: cover; object-position: 65% 25%"><span style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(13,14,17,0) 25%, rgba(13,14,17,0.94) 90%)"></span><span style="position: absolute; top: 10px; right: 18px; font-size: 56px; font-weight: 300; letter-spacing: -0.06em; color: rgba(255,255,255,0.85)">01</span>
<span style="position: absolute; left: 20px; right: 20px; bottom: 18px; display: flex; flex-direction: column; gap: 8px"><span style="display: flex; gap: 6px">${pill('dub')}${pill('sub')}</span><span style="font-size: 44px; font-weight: 800; letter-spacing: -0.04em; line-height: 0.95">Vahşi Robot</span><span style="font-size: 13px; color: #c7cad1">★ 8.3 · 2024 · Animation · 1h 42m</span><span style="font-size: 14px; color: #e3e5e9; background: rgba(255,255,255,0.08); border-radius: 12px; padding: 9px 12px">${icon('check', 13, '#34d399', 2.6)} Streaming on <b>Netflix</b> in Türkiye with <span lang="tr">türkçe dublaj</span></span><span style="display: flex; gap: 8px">${btn('Watch on Netflix', { icRight: 'arrow', h: 46 })}${btn('Where to watch', { kind: 'ghost', h: 46 })}${btn('My list', { kind: 'ghost', ic: 'bookmark', h: 46 })}</span></span></a>
<div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px">${['robot', 'arcane', 'inside', 'demon', 'spider'].map((k, i) => `<span style="position: relative; height: 58px; border-radius: 12px; overflow: hidden; box-shadow: 0 0 0 2px ${i ? 'transparent' : '#ff5a1f'}"><img src="${BD[k]}" alt="" style="width: 100%; height: 100%; object-fit: cover; opacity: ${i ? 0.6 : 1}"></span>`).join('')}</div>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px">
<div style="background: #17181c; border-radius: 18px; padding: 14px"><h2 style="margin: 0 0 6px; font-size: 16px; font-weight: 800">Trending with <span lang="tr">dublaj</span></h2>${['arcane', 'robot', 'inside', 'spider'].map((k, i) => `<a href="#" style="display: flex; align-items: center; gap: 10px; padding: 6px 0; border-top: 1px solid #25262c"><span style="width: 18px; font-weight: 800; color: #9aa0ab">${i + 1}</span><img src="${P[k]}" alt="" style="width: 30px; height: 44px; border-radius: 6px; object-fit: cover"><span style="font-size: 14px; font-weight: 700">${T[k].name}</span></a>`).join('')}</div>
<div style="background: #17181c; border-radius: 18px; padding: 14px"><h2 style="margin: 0 0 6px; font-size: 16px; font-weight: 800">Live changes</h2>${[['14:02', 'Arcane S2', '+ türkçe dublaj', '#7aa7ff'], ['12:40', 'Moana 2', 'added to Disney+', '#34d399'], ['09:15', 'Luca', 'leaves in 6 days', '#fbbf24']].map(([t, n, w, c]) => `<p style="margin: 0; padding: 8px 0; border-top: 1px solid #25262c; font-size: 13px"><span style="color: #9aa0ab; font-size: 11px">${t}</span> <b>${n}</b> <span style="color: ${c}">${w}</span></p>`).join('')}</div>
</div></section>
${grid(5, [['Movies', '#ffffff'], ['Series', '#ffffff'], ['Türkçe dublaj', '#dbe6ff'], ['Anime', '#1c1d22'], ['New & leaving', '#ffe3d6']].map(([n, bg]) => `<a href="#" style="height: 84px; border-radius: 20px; background: ${bg}; color: ${bg === '#1c1d22' ? '#ffffff' : '#111317'}; padding: 12px; font-size: 14px; font-weight: 800; display: flex; align-items: flex-end"${n.startsWith('Türkçe') ? ' lang="tr"' : ''}>${n}</a>`).join(''), 10)}
${bento(`${head('Top 10 in', 'Türkiye', { dark: true, link: ['See all', '#'] })}${scroller(['robot', 'inside', 'moana', 'spider', 'panda'].map((k, i) => `<div style="flex: none; width: 150px; padding-left: 22px">${poster(k, { rank: i + 1, dark: true })}</div>`).join(''), 10, 'margin-top: 16px')}`, { dark: true, r: 26, pad: 20 })}
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px">${bento(`${h('Just', 'dubbed', { size: 24 })}${grid(3, ['moana', 'panda', 'coco'].map((k) => poster(k, { fs: 12, r: 12, plus: false })).join(''), 10, 'margin-top: 12px')}`, { pad: 18, r: 26 })}${bento(`${h('New this', 'week', { size: 24 })}${grid(3, ['spider', 'aot', 'jjk'].map((k) => poster(k, { fs: 12, r: 12, plus: false })).join(''), 10, 'margin-top: 12px')}`, { pad: 18, r: 26 })}</div>
${bento(`${h('Which services', 'do you have?', { size: 26 })}${grid(5, ['netflix', 'prime', 'disney', 'max', 'cr'].map((k, i) => `<a href="#" style="height: 92px; border-radius: 18px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; font-size: 12px; font-weight: 700; background: ${i % 2 ? '#f1f2f4' : '#fff1eb'}; box-shadow: inset 0 0 0 ${i % 2 ? '1px #e3e5e9' : '2px #ff5a1f'}">${svc(k, 36, 10)}${SV[k].n}</a>`).join(''), 8, 'margin-top: 14px')}`, { pad: 20, r: 26 })}`);
}
export function titleT() {
  return tablet(`${crumbs(['Home', 'Movies', 'Vahşi Robot'])}
<section class="dk" style="position: relative; background: #0d0e11; color: #ffffff; border-radius: 26px; overflow: hidden; padding: 22px">
<img src="${BD.robot}" alt="" style="position: absolute; inset: 0; width: 100%; height: 360px; object-fit: cover; opacity: 0.45"><div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(13,14,17,0.3), #0d0e11 360px)"></div>
<div style="position: relative; display: grid; grid-template-columns: 200px 1fr; gap: 22px; align-items: end">
<img src="${P.robot}" alt="" style="width: 200px; aspect-ratio: 2/3; object-fit: cover; border-radius: 18px">
<div style="display: flex; flex-direction: column; gap: 10px"><span style="display: flex; gap: 6px">${pill('dub')}${pill('sub')}</span><h1 style="margin: 0; font-size: 48px; font-weight: 800; letter-spacing: -0.045em; line-height: 0.95">Vahşi Robot</h1><p style="margin: 0; font-size: 13px; color: #c7cad1">★ 8.3 · 2024 · 1h 42m · 7+ · Animation</p>
<div style="display: flex; gap: 8px">${btn('Watch on Netflix', { icRight: 'arrow', h: 48 })}${btn('My list', { kind: 'ghost', ic: 'bookmark', h: 48 })}${btn('Alert me', { kind: 'ghost', ic: 'bell', h: 48 })}</div></div></div>
<div style="position: relative; margin-top: 18px; background: rgba(255,255,255,0.07); border-radius: 18px; padding: 14px; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1)"><p lang="en" style="margin: 0 0 6px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #34d399">SHORT ANSWER</p><p style="margin: 0; font-size: 16px; line-height: 1.45; color: #e3e5e9"><b>Yes</b> — streaming on <b>Netflix</b> in Türkiye with <span lang="tr">türkçe dublaj</span>. Cheapest: included in a subscription.</p><div style="margin-top: 8px">${checked('Checked today, 03:17', true)}</div></div>
<div style="position: relative; margin-top: 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px">${[['netflix', 'Subscription', 'from ₺149.99/mo · 4K', true], ['prime', 'Rent · Buy', '₺49.90 / ₺129.90 · HD', false]].map(([k, t, n, b]) => `<a href="#" style="display: flex; align-items: center; gap: 10px; padding: 12px; border-radius: 16px; background: ${b ? 'rgba(255,90,31,0.12)' : '#17181c'}; box-shadow: inset 0 0 0 1px ${b ? 'rgba(255,122,71,0.55)' : '#25262c'}">${svc(k, 38, 11)}<span style="flex: 1"><b>${SV[k].n}</b> · ${t}<span style="display: block; font-size: 12px; color: #9aa0ab">${n}</span></span>${icon('arrow', 18, '#ffffff')}</a>`).join('')}</div>
</section>
<nav aria-label="On this page" class="scr" style="display: flex; gap: 6px; overflow-x: auto; background: #ffffff; border-radius: 18px; padding: 8px">${['Where to watch', 'Audio &amp; subtitles', 'History', 'Trailers', 'Cast', 'FAQ'].map((x, i) => chip(x, { on: i === 0, h: 38 })).join('')}</nav>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px">
${bento(`${h('Audio &amp;', 'subtitles', { size: 24 })}${[['Türkçe audio', true, false], ['English audio', true, true], ['Türkçe subtitles', true, true]].map(([l, a, b]) => `<div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-top: 1px solid #eceef1; font-size: 14px; ${l === 'Türkçe audio' ? 'margin-top: 10px' : ''}"><span>${l}</span><span style="display: flex; gap: 8px">${[a, b].map((c) => `<span style="width: 26px; height: 26px; border-radius: 8px; background: ${c ? '#e3f5ea' : '#f1f2f4'}; display: flex; align-items: center; justify-content: center; font-weight: 800; color: #5c6476">${c ? icon('check', 15, '#15803d', 2.6) : '?'}</span>`).join('')}</span></div>`).join('')}`, { pad: 18, r: 26 })}
${bento(`${h('Availability', 'history', { size: 24 })}${[['28 Nov', 'türkçe dublaj on Netflix', '#2563eb'], ['14 Nov', 'Added to Netflix', '#15803d'], ['2 Oct', 'Prime rent ₺59.90 → ₺49.90', '#b45309']].map(([d, x, c]) => `<div style="display: flex; gap: 10px; align-items: baseline; padding: 9px 0; border-top: 1px solid #eceef1; font-size: 14px"><span style="width: 9px; height: 9px; border-radius: 50%; background: ${c}; flex: none"></span><b style="width: 54px; flex: none; font-size: 12px; color: #5c6476">${d}</b>${x}</div>`).join('')}`, { pad: 18, r: 26 })}
</div>
${bento(`${h('More like', 'this', { size: 24 })}${grid(4, ['inside', 'elemental', 'panda', 'luca'].map((k) => poster(k)).join(''), 12, 'margin-top: 14px')}`, { pad: 18, r: 26 })}`, 'Movies');
}

// ---------------- ANIME CATALOGUE (dark variant) ----------------
export function animeD() {
  return desktop({
    active: 'Anime', bg: '#0d0e11',
    main: `<div class="dk" style="color: #ffffff; display: flex; flex-direction: column; gap: 16px">
<nav aria-label="Breadcrumbs" style="font-size: 13px; color: #9aa0ab; font-weight: 600">Home / <span style="color: #ffffff">Anime</span></nav>
<section style="position: relative; border-radius: 28px; overflow: hidden; padding: 36px; min-height: 320px; display: flex; flex-direction: column; justify-content: flex-end"><img src="${BD.demon}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.5"><div style="position: absolute; inset: 0; background: linear-gradient(90deg, #0d0e11 30%, rgba(13,14,17,0.2))"></div>
<div style="position: relative; max-width: 640px; display: flex; flex-direction: column; gap: 12px"><h1 style="margin: 0; font-size: 64px; font-weight: 300; letter-spacing: -0.045em; line-height: 1">Anime <b style="font-weight: 800">in Türkiye</b></h1><p style="margin: 0; font-size: 16px; color: #c7cad1; line-height: 1.6">Japanese, Korean and Chinese animation on Netflix, Crunchyroll and more — with the dub and subtitle languages each service lists.</p><div style="display: flex; gap: 6px">${['All', 'Dubbed', 'Subtitled', 'Free with ads', 'Movies', 'Series'].map((x, i) => chip(x, { on: i === 0, dark: true, h: 40 })).join('')}</div></div></section>
${bento(`${head('Top anime', 'this week', { dark: true, link: ['See all', '#'] })}${grid(5, ['demon', 'jjk', 'aot', 'onepiece', 'spirited'].map((k, i) => `<div style="padding-left: 26px">${poster(k, { rank: i + 1, dark: true })}</div>`).join(''), 18, 'margin-top: 18px')}`, { bg: '#17181c' })}
${bento(`${head('Simulcasts', 'airing now', { dark: true, sub: 'New episodes weekly · Crunchyroll language lists are often empty — shown as “not confirmed”' })}${grid(4, ['jjk', 'demon', 'onepiece', 'aot'].map((k) => poster(k, { dark: true })).join(''), 18, 'margin-top: 18px; max-width: 760px')}`, { bg: '#17181c' })}
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`${h('Studio', 'Ghibli', { size: 28, dark: true })}<p style="margin: 6px 0 16px; font-size: 14px; color: #9aa0ab">Films on Netflix in Türkiye</p>${grid(4, poster('spirited', { dark: true }) + [['Komşum Totoro', '1988'], ['Prenses Mononoke', '1997'], ['Yürüyen Şato', '2004']].map(([n, y]) => `<a href="#" style="display: block">${fallbackPoster(n, { sub: y })}<span style="display: block; margin-top: 8px; font-size: 14px; font-weight: 700">${n}</span><span style="display: block; font-size: 12px; color: #9aa0ab">Netflix · ${y}</span></a>`).join(''), 12)}`, { bg: '#17181c', style: 'grid-column: span 7' })}
${bento(`${icon('globe', 28, '#ff7a47')}<div style="margin-top: 10px">${h('Dub or', 'sub?', { size: 28, dark: true })}</div><p style="margin: 8px 0 0; font-size: 15px; line-height: 1.6; color: #c7cad1">Netflix lists <span lang="tr">türkçe dublaj</span> on many anime films; Crunchyroll often lists only the original audio. We show exactly what each service lists, per season.</p>`, { bg: '#17181c', style: 'grid-column: span 5' })}
</div></div>`,
  }).replace('background: #eef0f3; min-height: 100%', 'background: #0d0e11; min-height: 100%');
}

// ---------------- COLLECTIONS INDEX ----------------
export function listsIndexD() {
  const L = [['Pixar filmleri', BD.coco, 'türkçe dublaj'], ['Ghibli, dublajlı', BD.spirited, 'türkçe dublaj'], ['Kış tatili için', BD.encanto, 'Family'], ['Süper kahramanlar', BD.spider, 'Action'], ['Kısa ve tatlı: 90 dakika altı', BD.panda, 'Movies'], ['Bir oturuşta biten diziler', BD.arcane, 'Series'], ['Anime başlangıç rehberi', BD.demon, 'Anime'], ['Oscar’lı animasyonlar', BD.inside, 'Movies']];
  return desktop({
    active: 'Collections',
    main: `${crumbs(['Home', 'Collections'])}
<section style="display: flex; align-items: flex-end; justify-content: space-between">${h('Editor’s', 'collections', { size: 52, tag: 'h1' })}<div style="display: flex; gap: 6px">${['All', 'türkçe dublaj', 'Family', 'Anime', 'Series'].map((x, i) => chip(x, { on: i === 0, h: 40 })).join('')}</div></section>
<a href="List.dc.html" class="pc dk" style="position: relative; display: block; height: 380px; border-radius: 28px; overflow: hidden; background: #0d0e11; color: #ffffff"><img src="${BD.coco}" alt="" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.6"><span style="position: absolute; inset: 0; background: linear-gradient(90deg, #0d0e11 25%, rgba(13,14,17,0.1))"></span><span style="position: absolute; left: 36px; bottom: 32px; max-width: 640px; display: flex; flex-direction: column; gap: 10px"><span lang="en" style="font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #ff7a47">FEATURED LIST</span><span lang="tr" style="font-size: 52px; font-weight: 300; letter-spacing: -0.045em; line-height: 1">Pixar filmleri <b style="font-weight: 800">türkçe dublaj</b></span><span style="font-size: 15px; color: #c7cad1">Every Pixar film streaming in Türkiye with Turkish audio · updated 6 Dec</span><span>${btn('Open list', { h: 46, icRight: 'right' })}</span></span></a>
${grid(4, L.slice(1).concat([L[0]]).map(([n, im, tag]) => `<a href="List.dc.html" class="pc" style="display: block; background: #ffffff; border-radius: 24px; overflow: hidden"><span style="display: block; height: 170px; overflow: hidden"><img src="${im}" alt="" style="width: 100%; height: 100%; object-fit: cover; display: block"></span><span style="display: block; padding: 14px 16px 18px"><span lang="tr" style="display: block; font-size: 18px; font-weight: 800; letter-spacing: -0.02em">${n}</span><span style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: 12px; color: #4b5263; font-weight: 600">${tag}<span>Updated this week</span></span></span></a>`).join(''), 16)}`,
  });
}

// ---------------- PRIVACY (long-form) ----------------
export function privacyD() {
  const toc = ['Who we are', 'What we store on your device', 'Analytics (only with consent)', 'Telegram alerts', 'Reports and title requests', 'Your rights (KVKK)', 'Contact'];
  return desktop({
    main: `${crumbs(['Home', 'Privacy'])}
<div style="display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 16px; align-items: start">
${bento(`<p lang="en" style="margin: 0 0 12px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263">ON THIS PAGE</p><nav aria-label="On this page" style="display: flex; flex-direction: column; gap: 2px">${toc.map((t, i) => `<a href="#" style="padding: 9px 12px; border-radius: 12px; font-size: 14px; font-weight: 700; ${i === 1 ? 'background: #fff1eb; color: #b93a0c' : ''}">${t}</a>`).join('')}</nav>`, { tag: 'aside', label: 'Contents', pad: 20 })}
${bento(`<article style="max-width: 760px"><p lang="en" style="margin: 0; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #b93a0c">PRIVACY NOTICE · KVKK</p><h1 style="margin: 10px 0 0; font-size: 52px; font-weight: 300; letter-spacing: -0.045em; line-height: 1">Your <b style="font-weight: 800">privacy</b></h1><p style="margin: 10px 0 0; font-size: 14px; color: #4b5263">Last updated 2 Nov 2026</p>
${[['What we store on your device', 'Your list, chosen services and language preference live in your browser’s local storage. They never leave your device unless you connect alerts.'], ['Analytics (only with consent)', 'Google Analytics 4 loads only after you press “Accept analytics”. Choose “Only essential” and no analytics script is requested at all.'], ['Telegram alerts', 'We store a Telegram chat ID created when you press Start in our bot, and the alert rules you chose. We never see your username or phone number.'], ['Reports and title requests', 'We keep the text you send and the page it was about — no name, email or IP address is stored with it.']].map(([t, b]) => `<h2 style="margin: 32px 0 10px; font-size: 26px; font-weight: 800; letter-spacing: -0.02em">${t}</h2><p style="margin: 0; font-size: 17px; line-height: 1.75; color: #2b2f37">${b}</p>`).join('')}
<div style="margin-top: 28px; display: flex; gap: 12px; padding: 16px; border-radius: 18px; background: #f6f7f9">${icon('shield', 22, '#15803d')}<p style="margin: 0; font-size: 15px; line-height: 1.6">You can change your cookie choice any time: <a href="#" style="font-weight: 800; color: #b93a0c">Cookie settings</a></p></div></article>`, { pad: 40 })}
</div>`,
  });
}

// ---------------- LOADING + ERROR ----------------
const sk = (w, hgt, r = 8, bg = '#e9ebef') => `<span style="display: block; width: ${w}; height: ${hgt}px; border-radius: ${r}px; background: ${bg}"></span>`;
export function loadingD() {
  return desktop({
    main: `<section class="dk" style="background: #0d0e11; border-radius: 28px; padding: 14px; display: grid; grid-template-columns: 6fr 3fr 3fr; gap: 14px; height: 470px">
<div style="background: #17181c; border-radius: 20px"></div>${[1, 2].map(() => `<div style="background: #17181c; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px">${sk('60%', 16, 6, '#25262c')}${[1, 2, 3, 4, 5].map(() => `<div style="display: flex; gap: 10px">${sk('34px', 50, 7, '#25262c')}<div style="flex: 1; display: flex; flex-direction: column; gap: 6px">${sk('80%', 12, 5, '#25262c')}${sk('50%', 10, 5, '#25262c')}</div></div>`).join('')}</div>`).join('')}</section>
${bento(`${sk('260px', 28, 8)}<div style="display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 14px; margin-top: 18px">${Array.from({ length: 8 }, () => `<div>${sk('100%', 230, 14)}<div style="margin-top: 8px">${sk('85%', 12, 5)}</div><div style="margin-top: 6px">${sk('55%', 10, 5, '#eef0f3')}</div></div>`).join('')}</div>`)}
<p style="margin: 0; font-size: 13px; color: #4b5263; text-align: center">Skeleton shapes match the final layout (no layout shift). Shown only on client navigation; first load is server-rendered.</p>`,
  });
}
export function errorD() {
  return desktop({
    main: `${bento(`<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center"><div style="display: flex; flex-direction: column; gap: 16px"><span style="width: 64px; height: 64px; border-radius: 20px; background: #ffe3d6; display: flex; align-items: center; justify-content: center">${icon('info', 30, '#b93a0c')}</span>${h('Something broke', 'on our side', { size: 48, tag: 'h1' })}<p style="margin: 0; font-size: 16px; line-height: 1.6; color: #4b5263">The page couldn't load. Your list and settings are safe — they're stored on your device. Try again in a moment.</p><div style="display: flex; gap: 8px">${btn('Try again', { kind: 'dark', h: 48 })}${btn('Go to home', { kind: 'line', h: 48, href: 'Main.dc.html' })}</div><p style="margin: 0; font-size: 12px; color: #5c6476">Error reference: 7f3a-1c · status page: status.sofo.tv</p></div>
<div style="height: 320px; border-radius: 24px; background: #0d0e11; display: flex; align-items: center; justify-content: center"><span style="font-size: 160px; font-weight: 800; line-height: 1; letter-spacing: -0.06em; color: transparent; -webkit-text-stroke: 3px #ff7a47">500</span></div></div>`, { pad: 40 })}`,
  });
}

// ---------------- EDITION LOCALISATION ----------------
const ED = [
  ['tr', 'Türkiye', '/tr/film/vahsi-robot', 'Vahşi Robot', [['türkçe dublaj', '#2563eb'], ['altyazı', '#4b5263']], 'Streaming on <b>Netflix</b> in Türkiye with <span lang="tr">türkçe dublaj</span>.', ['netflix', 'prime', 'disney', 'max', 'cr'], '₺149.99/mo', ['Yeni ve ayrılanlar', 'Filmler', 'Diziler', 'Türkçe dublaj']],
  ['en-US', 'United States', '/us/movie/the-wild-robot', 'The Wild Robot', [['Spanish audio', '#2563eb'], ['English CC', '#4b5263']], 'Streaming on <b>Peacock</b> in the US with Spanish audio. Rent on Prime Video from $5.99.', ['prime', 'disney', 'max', 'netflix', 'cr'], '$7.99/mo', ['New & leaving', 'Movies', 'TV shows', 'Spanish audio']],
  ['fr', 'France', '/fr/film/le-robot-sauvage', 'Le Robot sauvage', [['VF', '#2563eb'], ['VOSTFR', '#4b5263']], 'En streaming sur <b>Canal+</b> en France, en VF et VOSTFR.', ['netflix', 'prime', 'disney', 'max', 'cr'], '€19.99/mo', ['Nouveautés', 'Films', 'Séries', 'VF']],
];
export function localizationD() {
  return `<div style="font-family: Manrope, system-ui, sans-serif; color: #111317; background: #eef0f3; padding: 32px; display: flex; flex-direction: column; gap: 16px">
${h('One template,', 'local editions', { size: 48, tag: 'h1' })}<p style="margin: 0; font-size: 15px; color: #4b5263; max-width: 920px; line-height: 1.6">Each edition has its own catalogue, local titles, local slugs and local language terms. UI chrome stays in the chosen UI language (English by default); content terms follow the country. No IP redirect — a suggestion banner only. Every title page links its siblings with hreflang (tr, en-US, fr, x-default).</p>
${ED.map(([code, country, url, name, tags, ans, svcs, price, nav]) => bento(`<div style="display: grid; grid-template-columns: 220px 1fr 380px; gap: 24px; align-items: center">
<div style="display: flex; flex-direction: column; gap: 8px"><span lang="en" style="font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #b93a0c">${country.toUpperCase()}</span><code style="font-size: 12px; color: #4b5263; background: #f1f2f4; border-radius: 8px; padding: 6px 8px">${url}</code><code style="font-size: 12px; color: #4b5263">hreflang="${code}"</code></div>
<div class="dk" style="display: grid; grid-template-columns: 90px 1fr; gap: 16px; align-items: center; background: #0d0e11; color: #ffffff; border-radius: 20px; padding: 14px"><img src="${P.robot}" alt="" style="width: 90px; aspect-ratio: 2/3; object-fit: cover; border-radius: 12px"><div style="display: flex; flex-direction: column; gap: 8px"><span style="display: flex; gap: 6px">${tags.map(([l, c]) => `<span style="font-size: 11px; font-weight: 700; background: ${c}; border-radius: 999px; padding: 4px 10px">${l}</span>`).join('')}</span><span style="font-size: 28px; font-weight: 800; letter-spacing: -0.03em">${name}</span><span style="font-size: 14px; color: #e3e5e9">${ans}</span></div></div>
<div style="display: flex; flex-direction: column; gap: 10px"><div style="display: flex; gap: 4px; flex-wrap: wrap">${nav.map((n) => `<span style="font-size: 12px; font-weight: 700; background: #f1f2f4; border-radius: 8px; padding: 5px 9px">${n}</span>`).join('')}</div><div style="display: flex; gap: 6px; align-items: center">${svcs.map((k) => svc(k, 30, 9)).join('')}<span style="font-size: 12px; color: #4b5263; margin-left: 6px">plans from ${price}</span></div></div>
</div>`, { pad: 22 })).join('')}
${bento(`<div style="display: flex; gap: 16px; align-items: center">${icon('pin', 22, '#b93a0c')}<span style="flex: 1; font-size: 15px">Suggestion banner (shown once, dismissible): “You seem to be in <b>France</b>. Switch to the France edition?”</span>${btn('Stay on Türkiye', { kind: 'line', h: 44 })}${btn('Go to France', { kind: 'dark', h: 44, icRight: 'right' })}</div>`, { pad: 20, bg: '#fff1eb' })}
</div>`;
}

// ---------------- MISC STATES ----------------
export function stickyHeaderD() {
  return `<div style="height: 360px; overflow: hidden; position: relative; font-family: Manrope, system-ui, sans-serif; background: #eef0f3">
<header style="position: sticky; top: 0; background: rgba(255,255,255,0.94); backdrop-filter: blur(12px); box-shadow: 0 1px 0 #e3e5e9, 0 8px 24px rgba(13,14,17,0.06)"><div style="max-width: 1376px; margin: 0 auto; padding: 0 32px; height: 64px; display: flex; align-items: center; gap: 12px">
<span style="width: 32px; height: 32px; border-radius: 9px; background: #ff5a1f; color: #ffffff; font-family: Nunito, sans-serif; font-weight: 900; font-size: 22px; display: flex; align-items: center; justify-content: center; line-height: 1">s</span>
<a href="MegaMenu.dc.html" style="height: 42px; padding: 0 14px; border-radius: 12px; background: #ff5a1f; font-weight: 800; font-size: 14px; display: flex; align-items: center; gap: 8px">${icon('grid', 15, '#111317', 2.3)}Catalogue</a>
<label style="flex: 1; display: flex; align-items: center; gap: 8px; height: 42px; border-radius: 12px; background: #f1f2f4; padding: 0 12px">${icon('search', 16, '#5c6476')}<input aria-label="Search" placeholder="Search a title, actor or service" style="border: 0; background: transparent; font: inherit; flex: 1"></label>
<span style="font-size: 14px; font-weight: 800">Vahşi Robot</span>${btn('Watch on Netflix', { h: 42, fs: 13, icRight: 'arrow' })}
${['bell', 'bookmark'].map((i) => `<a href="#" aria-label="${i}" style="width: 42px; height: 42px; border-radius: 12px; background: #f1f2f4; display: flex; align-items: center; justify-content: center">${icon(i, 17, '#111317')}</a>`).join('')}
</div></header>
<div style="max-width: 1376px; margin: 16px auto; padding: 0 32px"><p style="margin: 0; font-size: 14px; color: #4b5263">Compact header after 200 px scroll: utility strip and category row collapse (64 px). On title pages the title + primary action join the bar. Respects prefers-reduced-motion.</p></div></div>`;
}
export function searchSuggestM() {
  return `<div style="width: 390px; height: 844px; overflow: hidden; position: relative; font-family: Manrope, system-ui, sans-serif; color: #111317; background: #ffffff">
<header style="padding: 10px; display: flex; gap: 8px; align-items: center; border-bottom: 1px solid #eceef1"><label style="flex: 1; display: flex; align-items: center; gap: 8px; height: 48px; border-radius: 14px; background: #ffffff; box-shadow: inset 0 0 0 2px #111317; padding: 0 12px">${icon('search', 18, '#5c6476')}<input aria-label="Search" value="vah" style="border: 0; flex: 1; font: inherit; font-size: 16px; font-weight: 700; outline: none; min-width: 0"><a href="#" aria-label="Clear" style="width: 28px; height: 28px; border-radius: 50%; background: #e3e5e9; display: flex; align-items: center; justify-content: center">${icon('x', 13, '#111317', 2.6)}</a></label><a href="#" style="font-size: 15px; font-weight: 700; padding: 12px 4px">Cancel</a></header>
<div role="listbox" aria-label="Suggestions" style="padding: 8px 10px">
<p lang="en" style="margin: 8px 6px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263">TITLES</p>
${['robot', 'arcane', 'mario'].map((k, i) => `<a href="Title-film-m.dc.html" role="option" style="display: flex; gap: 12px; align-items: center; padding: 8px 6px; border-radius: 14px; ${i === 0 ? 'background: #f1f2f4' : ''}"><img src="${P[k]}" alt="" style="width: 40px; height: 60px; border-radius: 8px; object-fit: cover"><span style="flex: 1"><span style="display: block; font-size: 16px; font-weight: 700">${['Vahşi Robot', 'Arcane', 'Süper Mario Kardeşler'][i]}</span><span style="display: flex; align-items: center; gap: 6px; font-size: 12px; color: #5c6476; margin-top: 3px">${svc(T[k].s, 18)}${SV[T[k].s].n} · ${T[k].y}</span></span>${pill(T[k].t[0], 9)}</a>`).join('')}
<p lang="en" style="margin: 12px 6px 4px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263">CATEGORY / PLATFORM</p>
<a href="#" role="option" style="display: flex; gap: 12px; align-items: center; padding: 12px 6px; font-size: 15px; font-weight: 700">${icon('grid', 18, '#111317')}Animation <span style="color: #5c6476; font-weight: 500">· Category</span></a>
<p lang="en" style="margin: 12px 6px 4px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263">RECENT</p>
${['arcane', 'demon slayer'].map((x) => `<a href="#" style="display: flex; gap: 12px; align-items: center; padding: 12px 6px; font-size: 15px; color: #4b5263">${icon('clock', 17, '#5c6476')}${x}</a>`).join('')}
</div>
<div style="position: absolute; left: 0; right: 0; bottom: 0; height: 300px; background: #d1d4da; display: flex; align-items: flex-start; justify-content: center; padding-top: 14px; font-size: 13px; color: #4b5263; font-weight: 700">Keyboard</div></div>`;
}
export function emptyListM() {
  return mobile({
    tab: 'My list',
    main: `${h('My', 'list', { size: 34, tag: 'h1' })}
${bento(`<div style="display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px; padding: 20px 6px"><span style="width: 72px; height: 72px; border-radius: 24px; background: #fff1eb; display: flex; align-items: center; justify-content: center">${icon('bookmark', 32, '#b93a0c')}</span>${h('Nothing', 'saved yet', { size: 26 })}<p style="margin: 0; font-size: 15px; line-height: 1.55; color: #4b5263">Tap the bookmark on any title. We'll tell you when it arrives, gets a dub or leaves.</p>${btn('Browse what’s new', { h: 48, full: true, href: 'NewLeaving-m.dc.html' })}</div>`, { pad: 18, r: 24 })}
${bento(`${h('Popular', 'to save', { size: 20 })}${grid(3, ['robot', 'arcane', 'inside'].map((k) => poster(k, { fs: 12, r: 12 })).join(''), 10, 'margin-top: 12px')}`, { pad: 14, r: 24 })}`,
  });
}

export function groups({ D, Mo, F, rows }) {
  const Tb = (file, title, render) => ({ file, title, w: 820, render });
  return [
    { id: 'tablet', name: 'Tablet (820)', rows: rows(
      { title: 'Tablet — home & title', boards: [Tb('Home-t.dc.html', 'Home — tablet', homeT), Tb('Title-film-t.dc.html', 'Film — tablet', titleT)] },
    ) },
    { id: 'more', name: 'More pages & states', rows: rows(
      { title: 'Anime (dark catalogue variant)', boards: [D('Anime.dc.html', 'Anime — desktop', animeD)] },
      { title: 'Collections index', boards: [D('Lists.dc.html', 'Collections index — desktop', listsIndexD)] },
      { title: 'Privacy (long-form legal)', boards: [D('Privacy.dc.html', 'Privacy — desktop', privacyD)] },
      { title: 'Loading & server error', boards: [D('Loading.dc.html', 'Loading skeleton — desktop', loadingD), D('Error.dc.html', '500 error — desktop', errorD)] },
      { title: 'Header, search & empty states', boards: [F('Header-compact.dc.html', 'Compact sticky header', 1440, 360, stickyHeaderD), F('Search-suggest-m.dc.html', 'Search suggestions — mobile', 390, 844, searchSuggestM), Mo('MyList-empty-m.dc.html', 'My list empty — mobile', emptyListM)] },
      { title: 'Editions — localisation', boards: [D('Localization.dc.html', 'Local editions (TR / US / FR)', localizationD)] },
    ) },
  ];
}
