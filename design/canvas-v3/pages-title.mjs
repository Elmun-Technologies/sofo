import { P, BD, T, SV, icon, svc, pill, chip, poster, h, head, bento, btn, crumbs, checked, avatar, grid, row, col, scroller, desktop, mobile } from './lib.mjs';

const ok = (c = '#15803d') => `<span style="display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 8px; background: #e3f5ea">${icon('check', 15, c, 2.6)}</span>`;
const unk = `<span title="Not confirmed by the service" style="display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 8px; background: #f1f2f4; color: #5c6476; font-size: 15px; font-weight: 800">?</span>`;

const FILM = {
  key: 'robot', bd: BD.robot, name: 'Vahşi Robot', orig: 'The Wild Robot', type: 'Movie',
  facts: ['2024', '1h 42m', '7+', 'Animation, Adventure, Family'], score: '8.3',
  answer: '<b>Yes</b> — streaming on <b>Netflix</b> in Türkiye with <span lang="tr">türkçe dublaj</span>. Cheapest way: included in a Netflix subscription.',
  svc: 'netflix',
  offers: [
    { s: 'netflix', kind: 'Subscription', note: 'from ₺149.99/mo · 4K · HDR', audio: 'türkçe dublaj ✓ · English ✓', subs: 'Türkçe ✓', best: true },
    { s: 'prime', kind: 'Rent', note: '₺49.90 · HD · 48 h', audio: 'Not confirmed by the service', subs: 'Türkçe ✓' },
    { s: 'prime', kind: 'Buy', note: '₺129.90 · HD', audio: 'Not confirmed by the service', subs: 'Türkçe ✓' },
  ],
  overview: 'A service robot is washed up on a wild island after a storm. To survive, she learns from the animals around her — and ends up raising an orphaned gosling as her own.',
  crew: [['Director', 'Chris Sanders'], ['Studio', 'DreamWorks Animation'], ['Original language', 'English'], ['Released', '27 Sep 2024'], ['Age rating', '7+ (RTÜK)'], ['Runtime', '1h 42m']],
};
const SERIES = {
  key: 'arcane', bd: BD.arcane, name: 'Arcane', orig: 'Arcane: League of Legends', type: 'Series',
  facts: ['2021–2024', '2 seasons', '18 episodes', '16+', 'Animation, Action, Drama'], score: '9.0',
  answer: '<b>Yes</b> — all 2 seasons stream on <b>Netflix</b> in Türkiye with <span lang="tr">türkçe dublaj</span> and <span lang="tr">altyazı</span>.',
  svc: 'netflix',
  offers: [
    { s: 'netflix', kind: 'Subscription', note: 'Seasons 1–2 · from ₺149.99/mo · 4K', audio: 'türkçe dublaj ✓ · English ✓', subs: 'Türkçe ✓ · English ✓', best: true },
  ],
  overview: 'Sisters Vi and Jinx grow up on opposite sides of a conflict between the gleaming city of Piltover and the undercity of Zaun — where a new magic technology changes everything.',
  crew: [['Created by', 'Christian Linke, Alex Yee'], ['Studio', 'Fortiche · Riot Games'], ['Original language', 'English'], ['Network', 'Netflix'], ['Age rating', '16+'], ['Status', 'Ended']],
};

function hero(t, { series = false } = {}) {
  const offers = t.offers
    .map(
      (o) => `<div style="display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 16px; background: ${o.best ? 'rgba(255,90,31,0.12)' : '#17181c'}; box-shadow: inset 0 0 0 1px ${o.best ? 'rgba(255,122,71,0.55)' : '#25262c'}">
${svc(o.s, 40, 12)}
<div style="flex: 1; min-width: 0"><div style="display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 800">${SV[o.s].n} <span style="font-size: 11px; font-weight: 800; color: #0d0e11; background: ${o.best ? '#ff7a47' : '#c7cad1'}; border-radius: 6px; padding: 2px 7px">${o.kind}</span>${o.best ? '<span style="font-size: 11px; font-weight: 700; color: #ff9a70">Cheapest</span>' : ''}</div>
<div style="font-size: 12px; color: #9aa0ab; margin-top: 2px">${o.note}</div>
<div style="font-size: 12px; margin-top: 4px; color: #c7cad1">Audio: <span lang="tr" style="color: ${o.audio.startsWith('Not') ? '#9aa0ab' : '#7aa7ff'}">${o.audio}</span> · Subtitles: <span lang="tr">${o.subs}</span></div></div>
${btn('Watch', { kind: o.best ? 'orange' : 'ghost', h: 40, icRight: 'arrow', fs: 13 })}
</div>`,
    )
    .join('');
  return `<section aria-label="${t.name}" class="dk" style="position: relative; background: #0d0e11; color: #ffffff; border-radius: 28px; overflow: hidden">
<img src="${t.bd}" alt="" style="position: absolute; inset: 0; width: 100%; height: 520px; object-fit: cover; object-position: 60% 25%; opacity: 0.55">
<div style="position: absolute; inset: 0; background: linear-gradient(90deg, #0d0e11 22%, rgba(13,14,17,0.7) 55%, rgba(13,14,17,0.2)), linear-gradient(180deg, rgba(13,14,17,0) 260px, #0d0e11 520px)"></div>
<div style="position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 28px; padding: 28px">
<div style="grid-column: span 3"><img src="${P[t.key]}" alt="${t.name} poster" style="width: 100%; aspect-ratio: 2/3; object-fit: cover; border-radius: 20px; display: block; box-shadow: 0 20px 50px rgba(0,0,0,0.5)">
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 12px">${btn('Trailer', { kind: 'ghost', ic: 'play', h: 42, fs: 13 })}${btn('Share', { kind: 'ghost', ic: 'share', h: 42, fs: 13 })}</div></div>
<div style="grid-column: span 5; display: flex; flex-direction: column; gap: 14px; padding-top: 8px">
<div style="display: flex; gap: 6px; flex-wrap: wrap">${pill('dub', 12)}${pill('sub', 12)}${series ? '' : '<span style="font-size: 12px; font-weight: 700; border: 1px solid rgba(255,255,255,0.35); border-radius: 999px; padding: 3px 10px">4K · HDR</span>'}</div>
<div><h1 style="margin: 0; font-size: 58px; font-weight: 800; letter-spacing: -0.045em; line-height: 0.95">${t.name}</h1><p style="margin: 8px 0 0; font-size: 15px; color: #9aa0ab">${t.orig} · ${t.type}</p></div>
<p style="margin: 0; display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 14px; color: #c7cad1; align-items: center"><span style="display: inline-flex; align-items: center; gap: 5px; color: #ffffff; font-weight: 800">${icon('star', 14, '#fbbf24')}${t.score} <span style="color: #9aa0ab; font-weight: 600">TMDB</span></span>${t.facts.map((f) => `<span>${f}</span>`).join('')}</p>
<div style="background: rgba(255,255,255,0.07); border-radius: 18px; padding: 16px; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1)">
<p lang="en" style="margin: 0 0 8px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #34d399">SHORT ANSWER</p>
<p style="margin: 0; font-size: 18px; line-height: 1.45; color: #e3e5e9">${t.answer}</p>
<div style="display: flex; align-items: center; gap: 14px; margin-top: 12px">${checked('Checked today, 03:17', true)}<a href="#" style="font-size: 12px; font-weight: 700; color: #ff9a70; display: inline-flex; align-items: center; gap: 5px">${icon('flag', 13, '#ff9a70')}Something wrong?</a></div>
</div>
<div style="display: flex; gap: 8px">${btn(`Watch on ${SV[t.svc].n}`, { icRight: 'arrow', h: 50, fs: 15 })}${btn('My list', { kind: 'ghost', ic: 'bookmark', h: 50 })}${btn('Alert me', { kind: 'ghost', ic: 'bell', h: 50 })}</div>
<p style="margin: 0; font-size: 15px; line-height: 1.6; color: #c7cad1; max-width: 560px">${t.overview}</p>
</div>
<div style="grid-column: span 4; padding-top: 8px">
<div style="background: rgba(13,14,17,0.82); border-radius: 22px; padding: 16px; box-shadow: inset 0 0 0 1px #25262c; display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; justify-content: space-between; align-items: center"><h2 style="margin: 0; font-size: 18px; font-weight: 800">Where to watch</h2><span style="font-size: 12px; color: #9aa0ab">in Türkiye</span></div>
<div style="display: flex; gap: 6px; font-size: 12px; font-weight: 700"><span style="background: #ffffff; color: #0d0e11; border-radius: 8px; padding: 5px 10px">All</span><span style="background: #25262c; border-radius: 8px; padding: 5px 10px">Stream</span><span style="background: #25262c; border-radius: 8px; padding: 5px 10px">Rent</span><span style="background: #25262c; border-radius: 8px; padding: 5px 10px">Buy</span></div>
${offers}
<p style="margin: 2px 0 0; font-size: 12px; color: #9aa0ab; line-height: 1.5">Links open the official service. We never host video. Not on TOD, tabii, Exxen or Gain — we don't track those yet.</p>
</div></div>
</div></section>`;
}

function tabs(items, active = 0) {
  return `<nav aria-label="On this page" style="position: sticky; top: 0; z-index: 4; background: #ffffff; border-radius: 20px; padding: 8px; display: flex; gap: 4px; box-shadow: 0 1px 0 #e3e5e9">${items
    .map((x, i) => `<a href="#" ${i === active ? 'aria-current="true" ' : ''}style="height: 40px; padding: 0 16px; border-radius: 13px; font-size: 14px; font-weight: 700; display: flex; align-items: center; background: ${i === active ? '#111317' : 'transparent'}; color: ${i === active ? '#ffffff' : '#111317'}">${x}</a>`)
    .join('')}<span style="flex: 1"></span>${btn('Watch on Netflix', { h: 40, fs: 13, icRight: 'arrow' })}</nav>`;
}

function langMatrix(series) {
  const rows = series
    ? [['netflix', 'Subscription · S1–S2', [ok(), ok(), ok()], [ok(), ok()]]]
    : [
        ['netflix', 'Subscription', [ok(), ok(), ok()], [ok(), ok()]],
        ['prime', 'Rent / Buy', [unk, ok(), ok()], [ok(), unk]],
      ];
  const th = (x, extra = '') => `<th scope="col" style="padding: 10px 8px; font-size: 12px; font-weight: 800; color: #4b5263; text-align: center; ${extra}">${x}</th>`;
  return bento(
    `${head('Audio &amp;', 'subtitles', { sub: 'Only what the service confirms. A question mark means “Not confirmed by the service” — we never guess.', size: 28 })}
<div style="overflow-x: auto; margin-top: 18px"><table style="width: 100%; border-collapse: collapse; font-size: 14px">
<thead><tr style="border-bottom: 1px solid #e3e5e9"><th scope="col" style="text-align: left; padding: 10px 8px; font-size: 12px; color: #4b5263">Service</th>${th('<span lang="tr">Türkçe</span> audio', 'background: #eef4ff; border-radius: 10px 10px 0 0')}${th('English audio')}${th('Original')}${th('<span lang="tr">Türkçe</span> subs')}${th('English subs')}</tr></thead>
<tbody>${rows
      .map(
        ([s, k, a, sb]) => `<tr style="border-bottom: 1px solid #eceef1"><th scope="row" style="text-align: left; padding: 12px 8px; font-weight: 700"><span style="display: flex; align-items: center; gap: 10px">${svc(s, 30)}<span>${SV[s].n}<span style="display: block; font-size: 12px; color: #5c6476; font-weight: 600">${k}</span></span></span></th>${a.map((c, i) => `<td style="text-align: center; padding: 8px; ${i === 0 ? 'background: #eef4ff' : ''}">${c}</td>`).join('')}${sb.map((c) => `<td style="text-align: center; padding: 8px">${c}</td>`).join('')}</tr>`,
      )
      .join('')}</tbody></table></div>
<div style="display: flex; gap: 18px; margin-top: 14px; font-size: 12px; color: #4b5263; align-items: center">${ok()}<span>Confirmed by the service</span>${unk}<span>Not confirmed by the service</span><span style="flex: 1"></span>${checked()}</div>`,
    { style: 'grid-column: span 7' },
  );
}
function history(series) {
  const ev = series
    ? [['23 Nov 2024', 'Season 2 added to Netflix', '#15803d', 'Added'], ['23 Nov 2024', '<span lang="tr">türkçe dublaj</span> confirmed for Season 2', '#2563eb', 'Dub'], ['6 Nov 2021', 'Season 1 added to Netflix', '#15803d', 'Added'], ['6 Nov 2021', '<span lang="tr">altyazı</span> confirmed', '#4b5263', 'Subs']]
    : [['28 Nov 2026', '<span lang="tr">türkçe dublaj</span> confirmed on Netflix', '#2563eb', 'Dub'], ['14 Nov 2026', 'Added to Netflix (subscription)', '#15803d', 'Added'], ['2 Oct 2026', 'Rent price on Prime Video: ₺59.90 → ₺49.90', '#b45309', 'Price'], ['18 Jul 2026', 'Available to rent and buy on Prime Video', '#15803d', 'Added']];
  return bento(
    `${head('Availability', 'history', { size: 28, sub: 'Every change we detect, logged daily.' })}
<ol style="list-style: none; margin: 18px 0 0; padding: 0; display: flex; flex-direction: column">${ev
      .map(
        ([d, txt, c, k], i) => `<li style="display: grid; grid-template-columns: 18px 1fr; gap: 12px"><span style="display: flex; flex-direction: column; align-items: center"><span style="width: 12px; height: 12px; border-radius: 50%; background: ${c}; margin-top: 4px; box-shadow: 0 0 0 4px #ffffff, 0 0 0 5px ${c}33"></span>${i < ev.length - 1 ? '<span style="flex: 1; width: 2px; background: #e3e5e9; margin: 4px 0"></span>' : ''}</span>
<span style="padding-bottom: 16px"><span style="display: flex; gap: 8px; align-items: center; font-size: 12px; color: #5c6476; font-weight: 700">${d}<span style="font-size: 10px; font-weight: 800; color: #ffffff; background: ${c}; border-radius: 6px; padding: 2px 6px">${k}</span></span><span style="display: block; font-size: 14px; font-weight: 600; margin-top: 3px">${txt}</span></span></li>`,
      )
      .join('')}</ol>
${btn('Alert me when this changes', { kind: 'dark', ic: 'bell', h: 44, full: true })}`,
    { style: 'grid-column: span 5' },
  );
}
function factsCard(t) {
  return bento(
    `${head('About', t.type === 'Movie' ? 'the film' : 'the series', { size: 28 })}
<p style="margin: 14px 0 0; font-size: 16px; line-height: 1.65; color: #2b2f37; max-width: 720px">${t.overview}</p>
<dl style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px 24px; margin: 20px 0 0">${t.crew.map(([k, v]) => `<div><dt style="font-size: 12px; color: #5c6476; font-weight: 700">${k}</dt><dd style="margin: 3px 0 0; font-size: 15px; font-weight: 700">${v}</dd></div>`).join('')}</dl>`,
    { style: 'grid-column: span 7' },
  );
}
function castCard(series) {
  const cast = series
    ? [['HS', 'Hailee Steinfeld', 'Vi'], ['EP', 'Ella Purnell', 'Jinx'], ['KM', 'Kevin Alejandro', 'Jayce'], ['KF', 'Katie Leung', 'Caitlyn'], ['HL', 'Harry Lloyd', 'Viktor'], ['JB', 'JB Blanc', 'Vander']]
    : [['LN', "Lupita Nyong'o", 'Roz'], ['PP', 'Pedro Pascal', 'Fink'], ['KC', 'Kit Connor', 'Brightbill'], ['BN', 'Bill Nighy', 'Longneck'], ['SH', 'Stephanie Hsu', 'Vontra'], ['MH', 'Mark Hamill', 'Thorn']];
  const bgs = ['#ffe3d6', '#dbe6ff', '#d9f2e3', '#ece3ff', '#fff1c2', '#e3e5e9'];
  return bento(
    `${head('Cast &amp;', 'crew', { size: 28, link: ['All', 'Person.dc.html'] })}
<ul style="list-style: none; margin: 16px 0 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">${cast
      .map(([i, n, r], j) => `<li><a href="Person.dc.html" style="display: flex; align-items: center; gap: 12px">${avatar(i, 48, bgs[j], '#111317')}<span><span style="display: block; font-size: 14px; font-weight: 700">${n}</span><span style="display: block; font-size: 12px; color: #5c6476">${r}</span></span></a></li>`)
      .join('')}</ul>`,
    { style: 'grid-column: span 5' },
  );
}
function trailers(t) {
  const v = [
    [t.bd, 'Official trailer', 'TÜRKÇE', '#2563eb', '2:31'],
    [t.key === 'robot' ? BD.inside : BD.demon, 'Official trailer', 'ORIGINAL', '#4b5263', '2:24'],
    [t.key === 'robot' ? BD.panda : BD.spider, 'Teaser', 'TÜRKÇE', '#2563eb', '1:12'],
  ];
  return bento(
    `${head('Official', 'trailers', { dark: true, size: 28, sub: 'YouTube embed — loads only when you press play.' })}
${grid(3, v.map(([img, n, l, c, len]) => `<a href="#" class="pc" style="display: block"><span style="position: relative; display: block; aspect-ratio: 16/9; border-radius: 16px; overflow: hidden"><img src="${img}" alt="" style="width: 100%; height: 100%; object-fit: cover; display: block"><span style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(13,14,17,0.25)"><span style="width: 56px; height: 56px; border-radius: 50%; background: rgba(255,255,255,0.92); display: flex; align-items: center; justify-content: center">${icon('play', 20, '#111317')}</span></span><span lang="${l === 'TÜRKÇE' ? 'tr' : 'en'}" style="position: absolute; left: 10px; top: 10px; font-size: 10px; font-weight: 800; background: ${c}; border-radius: 999px; padding: 3px 9px">${l}</span><span style="position: absolute; right: 10px; bottom: 10px; font-size: 11px; font-weight: 700; background: rgba(0,0,0,0.75); border-radius: 6px; padding: 2px 6px">${len}</span></span><span style="display: block; margin-top: 10px; font-size: 15px; font-weight: 700">${t.name} — ${n}</span></a>`).join(''), 16, 'margin-top: 18px')}`,
    { dark: true },
  );
}
function faq(t, series) {
  const q = series
    ? [[`Is ${t.name} on Netflix in Türkiye?`, 'Yes. Both seasons stream on Netflix in Türkiye (checked today).'], [`Does ${t.name} have Turkish dub?`, 'Yes — Netflix confirms türkçe dublaj for seasons 1 and 2.'], [`Will there be a season 3?`, 'No season 3 is announced. The story continues in other League of Legends projects.'], ['Can I watch it for free?', 'Not legally right now. It is subscription-only on Netflix.']]
    : [[`Is ${t.name} on Netflix in Türkiye?`, 'Yes. It streams on Netflix with a subscription (checked today, 03:17).'], [`Does ${t.name} have Turkish dub?`, 'Yes — Netflix confirms türkçe dublaj. On Prime Video the audio languages are not confirmed by the service.'], ['Can I rent or buy it?', 'Yes, on Prime Video: rent ₺49.90, buy ₺129.90 (HD).'], ['Is it free anywhere?', 'Not legally right now. We will tell you if that changes — turn on alerts.']];
  return bento(
    `${head('Questions', 'people ask', { size: 28 })}
<div style="margin-top: 14px">${q
      .map(([qq, a], i) => `<details ${i === 0 ? 'open' : ''} style="border-top: 1px solid #e3e5e9; padding: 14px 0"><summary style="display: flex; justify-content: space-between; align-items: center; font-size: 16px; font-weight: 700">${qq}${icon('down', 18, '#111317')}</summary><p style="margin: 8px 0 0; font-size: 15px; color: #4b5263; line-height: 1.55">${a}</p></details>`)
      .join('')}</div>`,
    { style: 'grid-column: span 7' },
  );
}
function reportCard() {
  return bento(
    `<div style="display: flex; flex-direction: column; gap: 14px; height: 100%">
<span style="width: 48px; height: 48px; border-radius: 16px; background: #ffe3d6; display: flex; align-items: center; justify-content: center">${icon('flag', 22, '#b93a0c')}</span>
${h('Something', 'wrong?', { size: 28 })}
<p style="margin: 0; font-size: 15px; color: #4b5263; line-height: 1.55">Wrong price, missing dub, a link that doesn't play? Tell us — we re-check the service and fix it, usually within a day.</p>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">${['Wrong language', 'Not on this service', 'Wrong price', 'Broken link'].map((x) => `<a href="#" style="height: 44px; border-radius: 12px; background: #f1f2f4; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center">${x}</a>`).join('')}</div>
<span style="flex: 1"></span>${checked()}</div>`,
    { style: 'grid-column: span 5' },
  );
}
function similar(keys, title = ['More like', 'this']) {
  return bento(`${head(title[0], title[1], { size: 28, link: ['See all', 'Catalog.dc.html'] })}${grid(8, keys.map((k) => poster(k)).join(''), 14, 'margin-top: 18px')}`);
}

function seasons() {
  const s = [
    { n: 2, y: 2024, ep: 9, img: BD.arcane, tags: ['dub', 'sub'], note: 'Added 23 Nov 2024' },
    { n: 1, y: 2021, ep: 9, img: BD.demon, tags: ['dub', 'sub'], note: 'Added 6 Nov 2021' },
  ];
  return bento(
    `${head('Seasons', '', { size: 28, sub: 'Languages are checked per season — they can differ.' })}
${grid(2, s.map((x) => `<a href="Title-season.dc.html" class="pc" style="display: grid; grid-template-columns: 220px 1fr; gap: 16px; align-items: center; background: #f6f7f9; border-radius: 22px; padding: 12px; box-shadow: inset 0 0 0 1px #eceef1">
<span style="position: relative; display: block; aspect-ratio: 16/10; border-radius: 16px; overflow: hidden"><img src="${x.img}" alt="" style="width: 100%; height: 100%; object-fit: cover; display: block"><span style="position: absolute; left: 10px; bottom: 6px; font-size: 54px; font-weight: 800; line-height: 1; color: transparent; -webkit-text-stroke: 2px #ffffff">S${x.n}</span></span>
<span style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 20px; font-weight: 800">Season ${x.n}</span><span style="font-size: 13px; color: #5c6476">${x.y} · ${x.ep} episodes</span><span style="display: flex; gap: 5px">${x.tags.map((t) => pill(t)).join('')}</span><span style="display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600">${svc('netflix', 22)}Netflix · ${x.note}</span><span style="font-size: 13px; font-weight: 800; color: #b93a0c">Episodes →</span></span></a>`).join(''), 14, 'margin-top: 18px')}`,
  );
}

// ---------------- DESKTOP ----------------
export function filmD() {
  const t = FILM;
  return desktop({
    active: 'Movies',
    main: `${crumbs(['Home', 'Movies', 'Animation', t.name])}
${hero(t)}
${tabs(['Where to watch', 'Audio &amp; subtitles', 'History', 'Trailers', 'Cast', 'FAQ', 'Similar'])}
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">${langMatrix(false)}${history(false)}</div>
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">${factsCard(t)}${castCard(false)}</div>
${trailers(t)}
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">${faq(t)}${reportCard()}</div>
${similar(['inside', 'elemental', 'panda', 'luca', 'soul', 'coco', 'moana', 'encanto'])}`,
  });
}
export function seriesD() {
  const t = SERIES;
  return desktop({
    active: 'Series',
    main: `${crumbs(['Home', 'Series', 'Animation', t.name])}
${hero(t, { series: true })}
${tabs(['Where to watch', 'Seasons', 'Audio &amp; subtitles', 'History', 'Trailers', 'Cast', 'FAQ'], 1)}
${seasons()}
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">${langMatrix(true)}${history(true)}</div>
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">${factsCard(t)}${castCard(true)}</div>
${trailers(t)}
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">${faq(t, true)}${reportCard()}</div>
${similar(['demon', 'aot', 'jjk', 'onepiece', 'rick', 'simpsons', 'spider', 'spirited'], ['If you liked', 'Arcane'])}`,
  });
}
export function seasonD() {
  const eps = [
    ['Heavy Is the Crown', '40 min', '9 Nov 2024'], ['Watch It All Burn', '41 min', '9 Nov 2024'], ['Finally Got the Name Right', '39 min', '9 Nov 2024'],
    ['Paint the Town Blue', '42 min', '16 Nov 2024'], ['Blisters and Bedrock', '44 min', '16 Nov 2024'], ['The Message Hidden Within the Pattern', '40 min', '16 Nov 2024'],
    ['Pretend Like It’s the First Time', '41 min', '23 Nov 2024'], ['Killing Is a Cycle', '43 min', '23 Nov 2024'], ['The Dirt Under Your Nails', '45 min', '23 Nov 2024'],
  ];
  const imgs = [BD.arcane, BD.demon, BD.spider];
  return desktop({
    active: 'Series',
    main: `${crumbs(['Home', 'Series', 'Arcane', 'Season 2'])}
<section class="dk" style="position: relative; border-radius: 28px; overflow: hidden; background: #0d0e11; color: #ffffff; padding: 28px; display: grid; grid-template-columns: 160px 1fr auto; gap: 24px; align-items: center">
<img src="${BD.arcane}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.3">
<img src="${P.arcane}" alt="Arcane poster" style="position: relative; width: 160px; aspect-ratio: 2/3; object-fit: cover; border-radius: 16px">
<div style="position: relative; display: flex; flex-direction: column; gap: 10px"><a href="Title-series.dc.html" style="font-size: 14px; font-weight: 700; color: #ff9a70">← Arcane</a><h1 style="margin: 0; font-size: 48px; font-weight: 300; letter-spacing: -0.04em">Season <b style="font-weight: 800">2</b></h1>
<p style="margin: 0; font-size: 14px; color: #c7cad1">2024 · 9 episodes · Netflix</p><div style="display: flex; gap: 6px">${pill('dub', 12)}${pill('sub', 12)}</div>
<p style="margin: 0; font-size: 15px; color: #e3e5e9; background: rgba(255,255,255,0.08); border-radius: 12px; padding: 10px 12px; max-width: 640px">${icon('check', 14, '#34d399', 2.6)} Season 2 streams on <b>Netflix</b> in Türkiye with <span lang="tr">türkçe dublaj</span> · Checked today, 03:17</p></div>
<div style="position: relative; display: flex; flex-direction: column; gap: 8px">${btn('Watch on Netflix', { icRight: 'arrow', h: 50 })}${btn('Alert me', { kind: 'ghost', ic: 'bell', h: 44 })}</div>
</section>
<div style="display: flex; gap: 8px; align-items: center">${chip('Season 1')}${chip('Season 2', { on: true })}<span style="flex: 1"></span><span style="font-size: 13px; color: #5c6476; display: flex; align-items: center; gap: 6px">${icon('info', 15, '#5c6476')}Episode pages are not indexed — the season is the unit services report.</span></div>
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`${head('Episodes', '', { size: 28 })}<ol style="list-style: none; margin: 14px 0 0; padding: 0">${eps
      .map(([n, rt, d], i) => `<li style="display: grid; grid-template-columns: 40px 180px 1fr auto; gap: 16px; align-items: center; padding: 12px 0; border-top: 1px solid #eceef1"><span style="font-size: 28px; font-weight: 300; color: #5c6476; letter-spacing: -0.04em">${String(i + 1).padStart(2, '0')}</span><span style="display: block; aspect-ratio: 16/9; border-radius: 12px; overflow: hidden"><img src="${imgs[i % 3]}" alt="" style="width: 100%; height: 100%; object-fit: cover; display: block; object-position: ${20 + i * 8}% 40%"></span><span><span style="display: block; font-size: 16px; font-weight: 700">${n}</span><span style="display: block; font-size: 13px; color: #5c6476; margin-top: 2px">${rt} · ${d}</span></span><span style="display: flex; gap: 5px">${pill('dub', 10)}</span></li>`)
      .join('')}</ol>`, { style: 'grid-column: span 8' })}
<div style="grid-column: span 4; display: flex; flex-direction: column; gap: 16px">
${bento(`${h('Season 2', 'languages', { size: 24 })}<ul style="list-style: none; margin: 14px 0 0; padding: 0; display: flex; flex-direction: column; gap: 10px; font-size: 14px">${[['Türkçe audio', true], ['English audio', true], ['Türkçe subtitles', true], ['Arabic subtitles', false]].map(([l, c]) => `<li style="display: flex; justify-content: space-between; align-items: center"><span>${l}</span>${c ? ok() : unk}</li>`).join('')}</ul><p style="margin: 14px 0 0; font-size: 12px; color: #5c6476">Source: Netflix via Streaming Availability · checked today</p>`)}
${bento(`${h('All', 'seasons', { size: 24 })}<div style="display: flex; flex-direction: column; gap: 10px; margin-top: 14px">${[['Season 2', '2024', true], ['Season 1', '2021', false]].map(([n, y, on]) => `<a href="#" style="display: flex; justify-content: space-between; align-items: center; height: 52px; padding: 0 14px; border-radius: 14px; background: ${on ? '#111317' : '#f1f2f4'}; color: ${on ? '#ffffff' : '#111317'}; font-weight: 700">${n}<span style="font-size: 13px; opacity: 0.7">${y} · 9 ep.</span></a>`).join('')}</div>`)}
</div></div>`,
  });
}

// ---------------- MOBILE ----------------
function heroM(t, { series = false } = {}) {
  return `<section class="dk" style="position: relative; background: #0d0e11; color: #ffffff; border-radius: 24px; overflow: hidden">
<img src="${t.bd}" alt="" style="width: 100%; height: 210px; object-fit: cover; display: block; object-position: 60% 30%">
<div style="position: absolute; inset: 0 0 auto 0; height: 210px; background: linear-gradient(180deg, rgba(13,14,17,0) 40%, #0d0e11)"></div>
<div style="position: relative; margin-top: -86px; padding: 0 14px 16px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; gap: 12px; align-items: flex-end"><img src="${P[t.key]}" alt="${t.name} poster" style="width: 96px; aspect-ratio: 2/3; object-fit: cover; border-radius: 14px; box-shadow: 0 10px 30px rgba(0,0,0,0.5)">
<div style="min-width: 0; display: flex; flex-direction: column; gap: 6px"><div style="display: flex; gap: 5px; flex-wrap: wrap">${pill('dub', 10)}${pill('sub', 10)}</div><h1 style="margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -0.04em; line-height: 0.95">${t.name}</h1><p style="margin: 0; font-size: 12px; color: #c7cad1"><b style="color: #ffffff">★ ${t.score}</b> · ${t.facts.slice(0, 3).join(' · ')}</p></div></div>
<div style="background: rgba(255,255,255,0.07); border-radius: 16px; padding: 12px; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1)"><p lang="en" style="margin: 0 0 6px; font-size: 10px; font-weight: 800; letter-spacing: 0.08em; color: #34d399">SHORT ANSWER</p><p style="margin: 0; font-size: 15px; line-height: 1.45; color: #e3e5e9">${t.answer}</p><div style="display: flex; justify-content: space-between; margin-top: 10px">${checked('Checked today, 03:17', true)}<a href="#" style="font-size: 12px; font-weight: 700; color: #ff9a70">Something wrong?</a></div></div>
<div style="display: grid; grid-template-columns: 1fr 48px 48px; gap: 8px">${btn(`Watch on ${SV[t.svc].n}`, { icRight: 'arrow', h: 48, full: true })}<a href="#" aria-label="Add to my list" style="height: 48px; border-radius: 13px; background: rgba(255,255,255,0.12); display: flex; align-items: center; justify-content: center">${icon('bookmark', 18, '#ffffff')}</a><a href="#" aria-label="Alert me" style="height: 48px; border-radius: 13px; background: rgba(255,255,255,0.12); display: flex; align-items: center; justify-content: center">${icon('bell', 18, '#ffffff')}</a></div>
</div></section>`;
}
function offersM(t) {
  return bento(
    `${h('Where to', 'watch', { size: 22 })}<div style="display: flex; flex-direction: column; gap: 8px; margin-top: 12px">${t.offers
      .map((o) => `<a href="#" style="display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 16px; background: ${o.best ? '#fff1eb' : '#f6f7f9'}; box-shadow: inset 0 0 0 1px ${o.best ? '#ffb899' : '#eceef1'}">${svc(o.s, 38, 11)}<span style="flex: 1; min-width: 0"><span style="display: block; font-size: 14px; font-weight: 800">${SV[o.s].n} · ${o.kind}</span><span style="display: block; font-size: 12px; color: #4b5263">${o.note}</span><span style="display: block; font-size: 12px; color: ${o.audio.startsWith('Not') ? '#5c6476' : '#2563eb'}; font-weight: 600" lang="tr">${o.audio.startsWith('Not') ? 'Audio not confirmed' : 'türkçe dublaj ✓'}</span></span><span style="width: 36px; height: 36px; border-radius: 50%; background: ${o.best ? '#ff5a1f' : '#ffffff'}; display: flex; align-items: center; justify-content: center">${icon('arrow', 16, '#111317', 2.2)}</span></a>`)
      .join('')}</div>`,
    { pad: 16, r: 24 },
  );
}
function tabsM(items, active = 0) {
  return `<nav aria-label="On this page" class="scr" style="position: sticky; top: 60px; z-index: 6; display: flex; gap: 6px; overflow-x: auto; margin: 0 -10px; padding: 6px 10px; background: #eef0f3">${items.map((x, i) => chip(x, { on: i === active, h: 36 })).join('')}</nav>`;
}
function historyM(series) {
  const ev = series ? [['23 Nov 2024', 'Season 2 added · türkçe dublaj', '#15803d'], ['6 Nov 2021', 'Season 1 added to Netflix', '#15803d']] : [['28 Nov', 'türkçe dublaj confirmed on Netflix', '#2563eb'], ['14 Nov', 'Added to Netflix', '#15803d'], ['2 Oct', 'Prime rent ₺59.90 → ₺49.90', '#b45309']];
  return bento(`${h('Availability', 'history', { size: 22 })}<ol style="list-style: none; margin: 12px 0 0; padding: 0; display: flex; flex-direction: column; gap: 10px">${ev.map(([d, x, c]) => `<li style="display: flex; gap: 10px; align-items: baseline"><span style="width: 9px; height: 9px; border-radius: 50%; background: ${c}; flex: none"></span><span style="font-size: 12px; color: #5c6476; font-weight: 700; width: 74px; flex: none">${d}</span><span style="font-size: 14px; font-weight: 600">${x}</span></li>`).join('')}</ol>`, { pad: 16, r: 24 });
}
function langM() {
  const r = [['Türkçe audio', ok(), unk], ['English audio', ok(), ok()], ['Türkçe subtitles', ok(), ok()]];
  return bento(`${h('Audio &amp;', 'subtitles', { size: 22 })}<table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px"><thead><tr><th scope="col" style="text-align: left; font-size: 12px; color: #4b5263; padding: 6px 0">Language</th><th scope="col" style="padding: 6px 0">${svc('netflix', 24)}</th><th scope="col" style="padding: 6px 0">${svc('prime', 24)}</th></tr></thead><tbody>${r.map(([l, a, b]) => `<tr style="border-top: 1px solid #eceef1"><th scope="row" style="text-align: left; font-weight: 600; padding: 8px 0" lang="${l.startsWith('Türkçe') ? 'tr' : 'en'}">${l}</th><td style="text-align: center">${a}</td><td style="text-align: center">${b}</td></tr>`).join('')}</tbody></table><p style="margin: 10px 0 0; font-size: 12px; color: #4b5263">? = Not confirmed by the service. We never guess.</p>`, { pad: 16, r: 24 });
}
function castM(series) {
  const cast = series ? [['HS', 'Hailee Steinfeld'], ['EP', 'Ella Purnell'], ['KM', 'Kevin Alejandro'], ['KF', 'Katie Leung']] : [['LN', "Lupita Nyong'o"], ['PP', 'Pedro Pascal'], ['KC', 'Kit Connor'], ['BN', 'Bill Nighy']];
  const bgs = ['#ffe3d6', '#dbe6ff', '#d9f2e3', '#ece3ff'];
  return bento(`${h('Cast', '', { size: 22 })}${scroller(cast.map(([i, n], j) => `<a href="Person-m.dc.html" style="flex: none; width: 78px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; font-size: 12px; font-weight: 700">${avatar(i, 64, bgs[j], '#111317')}${n}</a>`).join(''), 10, 'margin-top: 12px')}`, { pad: 16, r: 24 });
}
export function filmM() {
  const t = FILM;
  return mobile({
    back: 'Main.dc.html', title: t.name, tab: 'Home',
    main: `${heroM(t)}
${tabsM(['Where to watch', 'Languages', 'History', 'Trailers', 'Cast', 'FAQ'])}
${offersM(t)}
${langM()}
${historyM(false)}
${bento(`${h('About', 'the film', { size: 22 })}<p style="margin: 10px 0 0; font-size: 15px; line-height: 1.6; color: #2b2f37">${t.overview}</p><dl style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 12px 0 0">${t.crew.slice(0, 4).map(([k, v]) => `<div><dt style="font-size: 11px; color: #5c6476; font-weight: 700">${k}</dt><dd style="margin: 2px 0 0; font-size: 14px; font-weight: 700">${v}</dd></div>`).join('')}</dl>`, { pad: 16, r: 24 })}
${bento(`${h('Official', 'trailers', { size: 22, dark: true })}${scroller([BD.robot, BD.inside].map((im, i) => `<a href="#" style="flex: none; width: 260px"><span style="position: relative; display: block; aspect-ratio: 16/9; border-radius: 14px; overflow: hidden"><img src="${im}" alt="" style="width: 100%; height: 100%; object-fit: cover"><span style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center"><span style="width: 46px; height: 46px; border-radius: 50%; background: rgba(255,255,255,0.92); display: flex; align-items: center; justify-content: center">${icon('play', 18, '#111317')}</span></span><span style="position: absolute; left: 8px; top: 8px; font-size: 10px; font-weight: 800; background: ${i ? '#4b5263' : '#2563eb'}; border-radius: 999px; padding: 3px 8px">${i ? 'ORIGINAL' : 'TÜRKÇE'}</span></span><span style="display: block; margin-top: 8px; font-size: 13px; font-weight: 700">${i ? 'Official trailer (EN)' : 'Resmi fragman'}</span></a>`).join(''), 10, 'margin-top: 12px')}`, { dark: true, pad: 16, r: 24 })}
${castM(false)}
${bento(`${h('Questions', 'people ask', { size: 22 })}${['Is Vahşi Robot on Netflix in Türkiye?', 'Does it have Turkish dub?', 'Can I rent or buy it?'].map((q, i) => `<details ${i === 0 ? 'open' : ''} style="border-top: 1px solid #e3e5e9; padding: 12px 0; ${i === 0 ? 'margin-top: 10px' : ''}"><summary style="display: flex; justify-content: space-between; font-size: 15px; font-weight: 700">${q}${icon('down', 16, '#111317')}</summary>${i === 0 ? '<p style="margin: 6px 0 0; font-size: 14px; color: #4b5263">Yes — with a Netflix subscription (checked today, 03:17).</p>' : ''}</details>`).join('')}`, { pad: 16, r: 24 })}
${bento(`${h('More like', 'this', { size: 22 })}${grid(3, ['inside', 'elemental', 'panda', 'luca', 'soul', 'coco'].map((k) => poster(k, { fs: 12, r: 12, plus: false })).join(''), 10, 'margin-top: 12px')}`, { pad: 16, r: 24 })}`,
  });
}
export function seriesM() {
  const t = SERIES;
  return mobile({
    back: 'Main.dc.html', title: t.name, tab: 'Home',
    main: `${heroM(t, { series: true })}
${tabsM(['Seasons', 'Where to watch', 'Languages', 'History', 'Cast'])}
${bento(`${h('Seasons', '', { size: 22 })}<div style="display: flex; flex-direction: column; gap: 8px; margin-top: 12px">${[[2, 2024, BD.arcane], [1, 2021, BD.demon]].map(([n, y, im]) => `<a href="Title-season-m.dc.html" style="display: grid; grid-template-columns: 112px 1fr 20px; gap: 12px; align-items: center; padding: 8px; border-radius: 16px; background: #f6f7f9"><span style="display: block; aspect-ratio: 16/10; border-radius: 12px; overflow: hidden"><img src="${im}" alt="" style="width: 100%; height: 100%; object-fit: cover"></span><span><span style="display: block; font-size: 16px; font-weight: 800">Season ${n}</span><span style="display: block; font-size: 12px; color: #5c6476; margin: 2px 0 5px">${y} · 9 episodes · Netflix</span>${pill('dub', 10)}</span>${icon('right', 18, '#111317')}</a>`).join('')}</div>`, { pad: 16, r: 24 })}
${offersM(t)}
${langM()}
${historyM(true)}
${castM(true)}
${bento(`${h('If you liked', 'Arcane', { size: 22 })}${grid(3, ['demon', 'aot', 'jjk', 'onepiece', 'rick', 'spider'].map((k) => poster(k, { fs: 12, r: 12, plus: false })).join(''), 10, 'margin-top: 12px')}`, { pad: 16, r: 24 })}`,
  });
}
export function seasonM() {
  const eps = ['Heavy Is the Crown', 'Watch It All Burn', 'Finally Got the Name Right', 'Paint the Town Blue', 'Blisters and Bedrock', 'The Message Hidden Within the Pattern', 'Pretend Like It’s the First Time', 'Killing Is a Cycle', 'The Dirt Under Your Nails'];
  return mobile({
    back: 'Title-series-m.dc.html', title: 'Arcane · Season 2', tab: 'Home',
    main: `${bento(`<div style="display: flex; gap: 12px; align-items: center"><img src="${P.arcane}" alt="" style="width: 72px; aspect-ratio: 2/3; object-fit: cover; border-radius: 12px"><div style="display: flex; flex-direction: column; gap: 6px">${h('Season', '2', { size: 30, tag: 'h1', dark: true })}<span style="font-size: 13px; color: #c7cad1">2024 · 9 episodes</span><span style="display: flex; gap: 5px">${pill('dub', 10)}${pill('sub', 10)}</span></div></div><p style="margin: 12px 0; font-size: 14px; color: #e3e5e9">${icon('check', 13, '#34d399', 2.6)} On <b>Netflix</b> with <span lang="tr">türkçe dublaj</span> · checked today</p>${btn('Watch on Netflix', { icRight: 'arrow', h: 48, full: true })}`, { dark: true, pad: 16, r: 24 })}
<div style="display: flex; gap: 6px">${chip('Season 1', { h: 36 })}${chip('Season 2', { on: true, h: 36 })}</div>
${bento(`${h('Episodes', '', { size: 22 })}<ol style="list-style: none; margin: 8px 0 0; padding: 0">${eps.map((n, i) => `<li style="display: flex; gap: 12px; align-items: center; padding: 10px 0; border-top: 1px solid #eceef1"><span style="font-size: 22px; font-weight: 300; color: #5c6476; width: 28px">${String(i + 1).padStart(2, '0')}</span><span style="flex: 1; min-width: 0"><span style="display: block; font-size: 14px; font-weight: 700">${n}</span><span style="display: block; font-size: 12px; color: #5c6476">${40 + (i % 5)} min · ${i < 3 ? '9' : i < 6 ? '16' : '23'} Nov 2024</span></span></li>`).join('')}</ol>`, { pad: 16, r: 24 })}`,
  });
}
