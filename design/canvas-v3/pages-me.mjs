import { P, BD, T, SV, icon, svc, pill, chip, poster, h, head, bento, btn, crumbs, checked, avatar, grid, row, col, scroller, desktop, mobile } from './lib.mjs';

const status = (t, c, bg) => `<span style="font-size: 11px; font-weight: 800; color: ${c}; background: ${bg}; border-radius: 999px; padding: 4px 9px; white-space: nowrap">${t}</span>`;
const LISTED = [
  ['robot', 'Now on Netflix', '#15803d', '#e3f5ea'], ['encanto', 'Leaves in 6 days', '#92400e', '#fef3c7'], ['moana', 'Dub added', '#1d4ed8', '#dbe6ff'], ['arcane', 'On Netflix', '#15803d', '#e3f5ea'],
  ['spirited', 'Not streaming · alert on', '#4b5263', '#eceef1'], ['inside', 'On Disney+', '#15803d', '#e3f5ea'], ['jjk', 'Free with ads', '#6d28d9', '#ece3ff'], ['soul', 'On Disney+', '#15803d', '#e3f5ea'],
  ['demon', 'Subtitles only', '#4b5263', '#eceef1'], ['luca', 'Leaves in 6 days', '#92400e', '#fef3c7'], ['spider', 'On Netflix', '#15803d', '#e3f5ea'], ['panda', 'On Netflix', '#15803d', '#e3f5ea'],
];
const toggle = (on, c = '#ff5a1f') => `<span style="flex: none; width: 40px; height: 24px; border-radius: 12px; background: ${on ? c : '#d6d9df'}; position: relative"><span style="position: absolute; ${on ? 'right' : 'left'}: 3px; top: 3px; width: 18px; height: 18px; border-radius: 50%; background: #ffffff"></span></span>`;

export function myListD() {
  return desktop({
    main: `${crumbs(['Home', 'My list'])}
<section style="display: flex; align-items: flex-end; justify-content: space-between; gap: 24px"><div>${h('My', 'list', { size: 52, tag: 'h1' })}<p style="margin: 8px 0 0; font-size: 15px; color: #4b5263">Saved on this device only — no account needed.</p></div><div style="display: flex; gap: 8px">${btn('Export', { kind: 'line', ic: 'share', h: 44 })}${btn('Turn on alerts', { kind: 'dark', ic: 'bell', h: 44 })}</div></section>
<div style="display: flex; gap: 6px">${chip('Watchlist <span style="opacity: 0.7">12</span>', { on: true, h: 42 })}${chip('Alerts <span style="opacity: 0.7">3</span>', { h: 42 })}${chip('My services', { h: 42 })}<span style="flex: 1"></span><span style="font-size: 13px; color: #4b5263; font-weight: 600; align-self: center">Sort:</span>${['Changes first', 'Added', 'A–Z'].map((s, i) => `<a href="#" style="font-size: 13px; font-weight: 700; padding: 8px 10px; border-radius: 10px; align-self: center; ${i === 0 ? 'background: #ffffff' : 'color: #4b5263'}">${s}</a>`).join('')}</div>
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px; align-items: start">
${bento(grid(4, LISTED.map(([k, st, c, bg]) => `<div style="display: flex; flex-direction: column; gap: 8px">${poster(k, { plus: false })}<div style="display: flex; justify-content: space-between; align-items: center; gap: 6px">${status(st, c, bg)}<a href="#" aria-label="Remove ${T[k].name}" style="width: 32px; height: 32px; border-radius: 10px; background: #f1f2f4; display: flex; align-items: center; justify-content: center">${icon('trash', 15, '#4b5263')}</a></div></div>`).join(''), 18), { style: 'grid-column: span 8' })}
<div style="grid-column: span 4; display: flex; flex-direction: column; gap: 16px">
${bento(`<div style="display: flex; gap: 12px; align-items: center"><span style="width: 48px; height: 48px; border-radius: 16px; background: #229ED9; display: flex; align-items: center; justify-content: center">${icon('send', 22, '#ffffff')}</span><div>${h('Telegram', 'alerts', { size: 24 })}<span style="font-size: 13px; color: #15803d; font-weight: 700">Connected</span></div></div>
<ul style="list-style: none; margin: 16px 0 0; padding: 0; display: flex; flex-direction: column; gap: 4px">${[['A saved title starts streaming', true], ['Turkish dub is added', true], ['A saved title is leaving', true], ['Price drops (rent/buy)', false], ['Weekly digest', false]].map(([l, on]) => `<li><a href="#" role="switch" aria-checked="${on}" style="display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px; font-size: 14px; font-weight: 600">${l}${toggle(on)}</a></li>`).join('')}</ul>
<p style="margin: 12px 0 0; font-size: 12px; color: #4b5263; line-height: 1.5">At most 3 messages a day. Disconnect any time with /stop in the bot.</p>`, { pad: 22 })}
${bento(`${h('Recent', 'alerts', { size: 22 })}${[['14:02', 'Arcane S2 got türkçe dublaj on Netflix'], ['Yesterday', 'Moana 2 added to Disney+'], ['4 Dec', 'Encanto leaves Disney+ on 12 Dec']].map(([t, x]) => `<div style="display: flex; gap: 10px; padding-top: 12px; font-size: 14px; line-height: 1.4"><span style="flex: none; width: 70px; font-size: 12px; color: #5c6476; font-weight: 700">${t}</span><span>${x}</span></div>`).join('')}`, { pad: 22 })}
${bento(`${h('My', 'services', { size: 22 })}<div style="display: flex; gap: 8px; margin-top: 12px">${['netflix', 'disney'].map((k) => svc(k, 44, 13)).join('')}<a href="Onboarding.dc.html" aria-label="Edit services" style="width: 44px; height: 44px; border-radius: 13px; background: #f1f2f4; display: flex; align-items: center; justify-content: center">${icon('plus', 18, '#111317')}</a></div>`, { pad: 22 })}
</div></div>`,
  });
}
export function myListM() {
  return mobile({
    tab: 'My list',
    main: `<div style="display: flex; justify-content: space-between; align-items: flex-end">${h('My', 'list', { size: 34, tag: 'h1' })}<span style="font-size: 12px; color: #4b5263">This device only</span></div>
${scroller([chip('Watchlist 12', { on: true, h: 36 }), chip('Alerts 3', { h: 36 }), chip('My services', { h: 36 })].join(''), 6, 'margin: 0 -10px; padding: 0 10px')}
${bento(`<div style="display: flex; gap: 10px; align-items: center"><span style="width: 40px; height: 40px; border-radius: 13px; background: #229ED9; display: flex; align-items: center; justify-content: center">${icon('send', 18, '#ffffff')}</span><span style="flex: 1"><b style="font-size: 15px">Telegram alerts</b><span style="display: block; font-size: 12px; color: #15803d; font-weight: 700">Connected · 3 rules on</span></span>${icon('right', 16, '#111317')}</div>`, { pad: 14, r: 20 })}
${bento(grid(3, LISTED.slice(0, 9).map(([k, st, c, bg]) => `<div style="display: flex; flex-direction: column; gap: 6px">${poster(k, { fs: 12, r: 12, plus: false })}${status(st, c, bg).replace('font-size: 11px', 'font-size: 10px')}</div>`).join(''), 10), { pad: 12, r: 24 })}`,
  });
}

// ---------------- OVERLAYS ----------------
const behind = () => bento(`<div style="display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 14px; height: 430px"><div style="border-radius: 20px; overflow: hidden"><img src="${BD.robot}" alt="" style="width: 100%; height: 100%; object-fit: cover"></div><div style="background: #17181c; border-radius: 20px"></div><div style="background: #17181c; border-radius: 20px"></div></div>`, { dark: true, pad: 14 });
const svcPick = (sel, size = 104) => ['netflix', 'prime', 'disney', 'max', 'cr'].map((k) => {
  const on = sel.includes(k);
  return `<a href="#" role="checkbox" aria-checked="${on}" style="position: relative; height: ${size}px; border-radius: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; font-size: 13px; font-weight: 700; background: ${on ? '#fff1eb' : '#f1f2f4'}; box-shadow: inset 0 0 0 ${on ? '2px #ff5a1f' : '1px #e3e5e9'}">${svc(k, 40, 12)}${SV[k].n}${on ? `<span style="position: absolute; top: 8px; right: 8px; width: 20px; height: 20px; border-radius: 50%; background: #111317; display: flex; align-items: center; justify-content: center">${icon('check', 12, '#ffffff', 3.5)}</span>` : ''}</a>`;
}).join('');
const audioPick = (stack = false) => [['Türkçe dublaj', 'Turkish audio first', '#2563eb', true], ['Türkçe altyazı', 'Original audio + Turkish subtitles', '#4b5263', false], ['Original only', 'No preference', '#111317', false]].map(([l, d, c, on]) => `<a href="#" role="radio" aria-checked="${on}" style="display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 18px; background: ${on ? '#eef4ff' : '#f6f7f9'}; box-shadow: inset 0 0 0 ${on ? '2px #2563eb' : '1px #e3e5e9'}"><span style="width: 10px; height: 10px; border-radius: 50%; background: ${c}"></span><span style="flex: 1"><span${l.startsWith('Türkçe') ? ' lang="tr"' : ''} style="display: block; font-size: 15px; font-weight: 800">${l}</span><span style="display: block; font-size: 12px; color: #4b5263">${d}</span></span><span style="width: 20px; height: 20px; border-radius: 50%; box-shadow: inset 0 0 0 ${on ? 6 : 1.5}px ${on ? '#2563eb' : '#b8bcc6'}; background: #ffffff"></span></a>`).join('');

export function onboardingD() {
  const modal = `<div style="position: absolute; inset: 0; background: rgba(13,14,17,0.6); z-index: 30"></div>
<div role="dialog" aria-modal="true" aria-labelledby="ob-h" style="position: absolute; top: 120px; left: 50%; transform: translateX(-50%); width: 760px; z-index: 31; background: #ffffff; border-radius: 30px; padding: 30px; box-shadow: 0 30px 80px rgba(0,0,0,0.35); display: flex; flex-direction: column; gap: 22px">
<div style="display: flex; justify-content: space-between; align-items: center"><div style="display: flex; gap: 6px">${[1, 2, 3].map((i) => `<span style="width: ${i === 1 ? 28 : 8}px; height: 8px; border-radius: 4px; background: ${i === 1 ? '#ff5a1f' : '#d6d9df'}"></span>`).join('')}</div><a href="#" style="font-size: 14px; font-weight: 700; color: #4b5263">Skip</a></div>
<div><p lang="en" style="margin: 0 0 8px; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #b93a0c">STEP 1 OF 3</p><h2 id="ob-h" style="margin: 0; font-size: 40px; font-weight: 300; letter-spacing: -0.04em; line-height: 1.05">Which services <b style="font-weight: 800">do you have?</b></h2><p style="margin: 10px 0 0; font-size: 15px; color: #4b5263">We'll put what you can watch right now first. Saved on this device only.</p></div>
${grid(5, svcPick(['netflix', 'disney']), 10)}
<div style="display: flex; justify-content: space-between; align-items: center; padding-top: 6px; border-top: 1px solid #eceef1"><span style="font-size: 13px; color: #4b5263">Next: audio language · alerts</span>${btn('Continue', { h: 50, icRight: 'right', fs: 15 })}</div>
</div>`;
  return `<div style="height: 900px; overflow: hidden; position: relative">${desktop({ main: behind(), overlay: modal })}</div>`;
}
export function onboardingM() {
  const sheet = `<div style="position: absolute; inset: 0; background: rgba(13,14,17,0.6); z-index: 30"></div>
<div role="dialog" aria-modal="true" aria-labelledby="obm-h" style="position: absolute; left: 0; right: 0; bottom: 0; z-index: 31; background: #ffffff; border-radius: 26px 26px 0 0; padding: 10px 16px 28px; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; justify-content: center"><span style="width: 40px; height: 5px; border-radius: 3px; background: #d6d9df"></span></div>
<div style="display: flex; justify-content: space-between; align-items: center"><div style="display: flex; gap: 6px">${[1, 2, 3].map((i) => `<span style="width: ${i === 2 ? 24 : 8}px; height: 8px; border-radius: 4px; background: ${i <= 2 ? '#ff5a1f' : '#d6d9df'}"></span>`).join('')}</div><a href="#" style="font-size: 14px; font-weight: 700; color: #4b5263; padding: 10px 0">Skip</a></div>
<div><p lang="en" style="margin: 0 0 6px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #b93a0c">STEP 2 OF 3</p><h2 id="obm-h" style="margin: 0; font-size: 28px; font-weight: 300; letter-spacing: -0.035em; line-height: 1.05">How do you <b style="font-weight: 800">like to watch?</b></h2></div>
<div style="display: flex; flex-direction: column; gap: 8px">${audioPick()}</div>
<div style="display: grid; grid-template-columns: 1fr 2fr; gap: 8px">${btn('Back', { kind: 'light', h: 50, full: true })}${btn('Continue', { h: 50, full: true, icRight: 'right' })}</div>
</div>`;
  return `<div style="height: 844px; overflow: hidden; position: relative">${mobile({ main: behind(), overlay: sheet, foot: false })}</div>`;
}
export function cookieD() {
  const banner = `<div role="dialog" aria-labelledby="ck-h" style="position: absolute; left: 32px; right: 32px; bottom: 24px; z-index: 31; background: #0d0e11; color: #ffffff; border-radius: 24px; padding: 22px 24px; display: grid; grid-template-columns: auto 1fr auto; gap: 20px; align-items: center; box-shadow: 0 20px 60px rgba(0,0,0,0.35)">
<span style="width: 52px; height: 52px; border-radius: 16px; background: #25262c; display: flex; align-items: center; justify-content: center">${icon('shield', 24, '#ff7a47')}</span>
<div><h2 id="ck-h" style="margin: 0; font-size: 18px; font-weight: 800">Your privacy, your choice</h2><p style="margin: 6px 0 0; font-size: 14px; line-height: 1.55; color: #c7cad1; max-width: 760px">We use essential storage to remember your list and services on this device. With your OK we also load Google Analytics to count visits — nothing loads before you choose. <a href="About.dc.html" style="color: #ff9a70; font-weight: 700">Privacy notice (KVKK)</a></p></div>
<div style="display: flex; gap: 8px">${btn('Settings', { kind: 'ghost', h: 46 })}${btn('Only essential', { kind: 'ghost', h: 46 })}${btn('Accept analytics', { h: 46 })}</div></div>`;
  return `<div style="height: 900px; overflow: hidden; position: relative">${desktop({ main: behind(), overlay: banner })}</div>`;
}
export function cookieM() {
  const banner = `<div role="dialog" aria-labelledby="ckm-h" style="position: absolute; left: 10px; right: 10px; bottom: 98px; z-index: 31; background: #0d0e11; color: #ffffff; border-radius: 22px; padding: 18px; box-shadow: 0 20px 60px rgba(0,0,0,0.35)">
<h2 id="ckm-h" style="margin: 0; font-size: 17px; font-weight: 800; display: flex; align-items: center; gap: 8px">${icon('shield', 18, '#ff7a47')}Your privacy, your choice</h2><p style="margin: 8px 0 14px; font-size: 13px; line-height: 1.5; color: #c7cad1">Essential storage keeps your list on this device. Analytics load only if you accept. <a href="About-m.dc.html" style="color: #ff9a70; font-weight: 700">KVKK notice</a></p>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">${btn('Only essential', { kind: 'ghost', h: 46, full: true })}${btn('Accept', { h: 46, full: true })}</div><a href="#" style="display: block; text-align: center; margin-top: 10px; font-size: 13px; font-weight: 700; color: #c7cad1">Settings</a></div>`;
  return `<div style="height: 844px; overflow: hidden; position: relative">${mobile({ main: behind(), overlay: banner, foot: false })}</div>`;
}

// ---------------- EDITIONS "/" ----------------
const ED = [['Türkiye', 'TR', 'Türkçe dublaj & altyazı', true, BD.robot], ['United States', 'US', 'Spanish audio, CC', false, BD.spider], ['France', 'FR', 'VF · VOSTFR', false, BD.coco], ['Deutschland', 'DE', 'Deutsche Synchro', false, BD.inside], ['España', 'ES', 'Castellano · VOSE', false, BD.encanto], ['Brasil', 'BR', 'Dublado · Legendado', false, BD.panda]];
const edCard = ([n, c, l, live, im], m = false) => `<a href="${live ? 'Main.dc.html' : '#'}"${live ? '' : ' aria-disabled="true"'} class="pc" style="position: relative; display: block; height: ${m ? 120 : 220}px; border-radius: ${m ? 20 : 24}px; overflow: hidden; background: #17181c; color: #ffffff; box-shadow: inset 0 0 0 ${live ? '2px #ff5a1f' : '1px #25262c'}"><img src="${im}" alt="" style="width: 100%; height: 100%; object-fit: cover; opacity: ${live ? 0.55 : 0.18}"><span style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(13,14,17,0) 20%, rgba(13,14,17,0.9))"></span>
<span style="position: absolute; top: ${m ? 12 : 16}px; left: ${m ? 14 : 18}px; font-size: ${m ? 12 : 13}px; font-weight: 800; background: ${live ? '#ff5a1f' : '#25262c'}; color: ${live ? '#111317' : '#c7cad1'}; border-radius: 999px; padding: 4px 10px">${live ? 'Live' : 'Coming 2027'}</span>
<span style="position: absolute; left: ${m ? 14 : 18}px; right: 18px; bottom: ${m ? 12 : 16}px"><span style="display: flex; align-items: baseline; gap: 8px"><span style="font-size: ${m ? 22 : 30}px; font-weight: 800; letter-spacing: -0.03em">${n}</span><span style="font-size: 13px; color: #9aa0ab; font-weight: 800">${c}</span></span><span style="display: block; font-size: 13px; color: #c7cad1">${l}</span></span></a>`;
export function editionsD() {
  return `<div class="dk" style="font-family: Manrope, system-ui, sans-serif; background: #0d0e11; color: #ffffff; min-height: 100%">
<header style="max-width: 1376px; margin: 0 auto; padding: 24px 32px; display: flex; align-items: center; gap: 12px"><span style="width: 40px; height: 40px; border-radius: 11px; background: #ff5a1f; color: #ffffff; font-family: Nunito, sans-serif; font-weight: 900; font-size: 28px; display: flex; align-items: center; justify-content: center; line-height: 1">s</span><span style="font-family: Nunito, sans-serif; font-weight: 900; font-size: 30px">sofo</span><span style="flex: 1"></span><a href="#" style="height: 42px; padding: 0 14px; border-radius: 12px; background: #17181c; font-size: 14px; font-weight: 700; display: flex; align-items: center; gap: 8px">${icon('globe', 16, '#ffffff')}English ${icon('down', 14, '#ffffff')}</a></header>
<main style="max-width: 1376px; margin: 0 auto; padding: 24px 32px 48px; display: flex; flex-direction: column; gap: 28px">
<div style="display: flex; align-items: center; gap: 14px; background: #17181c; border-radius: 20px; padding: 14px 18px; box-shadow: inset 0 0 0 1px #25262c">${icon('pin', 20, '#ff7a47')}<span style="flex: 1; font-size: 15px; color: #e3e5e9">Looks like you're in <b style="color: #ffffff">Türkiye</b>. We never redirect you — pick the edition you want.</span>${btn('Go to Türkiye', { h: 42, icRight: 'right', href: 'Main.dc.html' })}</div>
<h1 style="margin: 20px 0 0; font-size: 84px; font-weight: 300; letter-spacing: -0.05em; line-height: 0.98">Where to watch, <b style="font-weight: 800">in your language</b></h1>
<p style="margin: 0; font-size: 18px; line-height: 1.6; color: #c7cad1; max-width: 760px">Each edition covers one country's legal streaming services, with local titles and local language terms. Pick yours.</p>
${grid(3, ED.map((e) => edCard(e)).join(''), 16)}
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px">${[['shield', 'Legal services only', 'We link to official services. We never host or link to pirated video.'], ['check', 'Checked daily', 'Every listing shows the date we last checked it.'], ['globe', 'Your language', 'Audio and subtitles exactly as each service confirms them.']].map(([ic, t, d]) => `<div style="background: #17181c; border-radius: 22px; padding: 22px">${icon(ic, 24, '#ff7a47')}<h2 style="margin: 12px 0 6px; font-size: 20px; font-weight: 800">${t}</h2><p style="margin: 0; font-size: 14px; color: #c7cad1; line-height: 1.55">${d}</p></div>`).join('')}</div>
</main>
<footer style="max-width: 1376px; margin: 0 auto; padding: 18px 32px 28px; border-top: 1px solid #25262c; font-size: 13px; color: #9aa0ab; display: flex; justify-content: space-between"><span>© 2026 sofo.tv · We never host video</span><span>Metadata &amp; images: TMDB</span></footer>
</div>`;
}
export function editionsM() {
  return `<div class="dk" style="width: 390px; font-family: Manrope, system-ui, sans-serif; background: #0d0e11; color: #ffffff; min-height: 100%">
<header style="padding: 14px 16px; display: flex; align-items: center; gap: 8px"><span style="width: 32px; height: 32px; border-radius: 9px; background: #ff5a1f; font-family: Nunito, sans-serif; font-weight: 900; font-size: 22px; display: flex; align-items: center; justify-content: center; line-height: 1">s</span><span style="font-family: Nunito, sans-serif; font-weight: 900; font-size: 24px; flex: 1">sofo</span><a href="#" style="height: 44px; padding: 0 12px; border-radius: 12px; background: #17181c; font-size: 13px; font-weight: 700; display: flex; align-items: center; gap: 6px">${icon('globe', 15, '#ffffff')}EN</a></header>
<main style="padding: 6px 12px 28px; display: flex; flex-direction: column; gap: 12px">
<div style="background: #17181c; border-radius: 18px; padding: 14px; font-size: 14px; color: #e3e5e9; box-shadow: inset 0 0 0 1px #25262c">${icon('pin', 16, '#ff7a47')} Looks like you're in <b style="color: #ffffff">Türkiye</b>.<div style="margin-top: 10px">${btn('Go to Türkiye', { h: 44, full: true, icRight: 'right', href: 'Main.dc.html' })}</div></div>
<h1 style="margin: 10px 0 0; font-size: 40px; font-weight: 300; letter-spacing: -0.045em; line-height: 1">Where to watch, <b style="font-weight: 800">in your language</b></h1>
${ED.map((e) => edCard(e, true)).join('')}
</main></div>`;
}

// ---------------- 404 ----------------
export function notFoundD() {
  return desktop({
    main: `<section style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`<div style="display: flex; flex-direction: column; gap: 18px; justify-content: center; height: 100%"><span style="font-size: 180px; font-weight: 800; line-height: 0.8; letter-spacing: -0.06em; color: transparent; -webkit-text-stroke: 3px #ffffff">404</span>${h('This page', 'left the catalogue', { size: 48, tag: 'h1', dark: true })}<p style="margin: 0; font-size: 16px; color: #c7cad1; line-height: 1.6; max-width: 520px">The link may be old, or the title moved to a new address. Search for it — if it streams legally in Türkiye, it's here.</p>
<label style="display: flex; align-items: center; gap: 10px; height: 56px; border-radius: 16px; background: #ffffff; padding: 0 6px 0 16px; max-width: 560px">${icon('search', 18, '#5c6476')}<input aria-label="Search" placeholder="Search a title, actor or service" style="border: 0; flex: 1; font: inherit; font-size: 16px; outline: none"><a href="Search.dc.html" style="height: 44px; padding: 0 16px; border-radius: 12px; background: #ff5a1f; font-weight: 800; display: flex; align-items: center">Search</a></label></div>`, { dark: true, pad: 40, style: 'grid-column: span 8; min-height: 520px' })}
${bento(`${h('Popular', 'places', { size: 28 })}<div style="display: flex; flex-direction: column; gap: 8px; margin-top: 16px">${[['Home', 'home', 'Main.dc.html'], ['New &amp; leaving', 'clock', 'NewLeaving.dc.html'], ['<span lang="tr">Türkçe dublaj</span>', 'globe', 'Hub-dub.dc.html'], ['Movies', 'tv', 'Catalog.dc.html'], ['Coming to digital', 'cal', 'Coming.dc.html']].map(([l, ic, href]) => `<a href="${href}" style="height: 54px; padding: 0 14px; border-radius: 16px; background: #f1f2f4; font-size: 15px; font-weight: 700; display: flex; align-items: center; gap: 12px">${icon(ic, 18, '#4b5263')}${l}<span style="margin-left: auto">${icon('right', 16, '#111317')}</span></a>`).join('')}</div>`, { pad: 28, style: 'grid-column: span 4' })}
</section>
${bento(`${head('Trending', 'in Türkiye', { link: ['Catalogue', 'Catalog.dc.html'] })}${grid(8, ['robot', 'arcane', 'inside', 'moana', 'demon', 'spider', 'panda', 'jjk'].map((k) => poster(k)).join(''), 14, 'margin-top: 18px')}`)}`,
  });
}
export function notFoundM() {
  return mobile({
    main: `${bento(`<span style="font-size: 110px; font-weight: 800; line-height: 0.8; letter-spacing: -0.06em; color: transparent; -webkit-text-stroke: 2px #ffffff">404</span><div style="margin-top: 16px">${h('This page', 'left the catalogue', { size: 30, tag: 'h1', dark: true })}</div><p style="margin: 10px 0 16px; font-size: 15px; color: #c7cad1; line-height: 1.55">The link may be old. Search for the title instead.</p>${btn('Go to home', { h: 48, full: true, href: 'Main.dc.html' })}`, { dark: true, pad: 22, r: 24 })}
${bento(`${h('Popular', 'places', { size: 22 })}${[['New &amp; leaving', 'NewLeaving-m.dc.html'], ['Türkçe dublaj', 'Hub-dub-m.dc.html'], ['Movies', 'Catalog-m.dc.html']].map(([l, href]) => `<a href="${href}" style="display: flex; justify-content: space-between; align-items: center; height: 50px; border-top: 1px solid #eceef1; font-size: 15px; font-weight: 700; margin-top: 4px">${l}${icon('right', 16, '#111317')}</a>`).join('')}`, { pad: 16, r: 24 })}`,
  });
}

// ---------------- ABOUT ----------------
export function aboutD() {
  return desktop({
    main: `${crumbs(['Home', 'About'])}
<section style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`<p lang="en" style="margin: 0; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #b93a0c">ABOUT SOFO</p><h1 style="margin: 12px 0 0; font-size: 68px; font-weight: 300; letter-spacing: -0.05em; line-height: 0.98">The honest guide to <b style="font-weight: 800">where to watch</b></h1><p style="margin: 18px 0 0; font-size: 18px; line-height: 1.6; color: #2b2f37; max-width: 700px">Sofo tells you which legal service has a film or series in your country — and in which audio and subtitle language. “Sof” means clean; “sofa” is where you watch.</p>`, { pad: 40, style: 'grid-column: span 8' })}
${bento(`<div style="display: flex; flex-direction: column; gap: 18px">${[['1', 'Search a title'], ['2', 'See every legal service, price and language'], ['3', 'Watch on the official service']].map(([n, t]) => `<div style="display: flex; gap: 14px; align-items: center"><span style="font-size: 54px; font-weight: 800; line-height: 1; color: transparent; -webkit-text-stroke: 2px #ff7a47; width: 44px">${n}</span><span style="font-size: 18px; font-weight: 700">${t}</span></div>`).join('')}</div>`, { dark: true, pad: 32, style: 'grid-column: span 4' })}
</section>
${bento(`${head('Our', 'rules', { size: 34 })}${grid(4, [['shield', 'Legal only', 'We link only to official services. No piracy, no torrents, no “izle” mirrors — ever.'], ['clock', 'Always dated', 'Every listing shows when we last checked it. Most titles are checked daily.'], ['globe', 'No guessing', 'Audio and subtitles appear only when the service lists them. Otherwise: “Not confirmed by the service”.'], ['flag', 'Fix it fast', 'Every title has “Something wrong?”. We re-check and correct, usually within a day.']].map(([ic, t, d]) => `<div style="background: #f6f7f9; border-radius: 22px; padding: 22px">${icon(ic, 26, '#b93a0c')}<h3 style="margin: 14px 0 6px; font-size: 19px; font-weight: 800">${t}</h3><p style="margin: 0; font-size: 14px; color: #4b5263; line-height: 1.55">${d}</p></div>`).join(''), 14, 'margin-top: 20px')}`, { pad: 28 })}
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 16px">
${bento(`${h('Where the', 'data comes from', { size: 28 })}<ul style="margin: 16px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 14px; font-size: 15px; line-height: 1.55; color: #2b2f37"><li><b>Availability, prices, audio and subtitles</b> — Streaming Availability API, checked daily.</li><li><b>Titles, posters, cast and trailers</b> — TMDB. <span style="color: #4b5263">This product uses the TMDB API but is not endorsed or certified by TMDB.</span></li><li><b>Trailers</b> play from YouTube, only after you press play.</li></ul>`, { pad: 28, style: 'grid-column: span 7' })}
${bento(`${h('For streaming', 'services', { size: 28, dark: true })}<p style="margin: 12px 0 18px; font-size: 15px; line-height: 1.55; color: #c7cad1">Missing your service, or a language we got wrong? Send us your catalogue feed and we'll list it — free.</p>${btn('Contact us', { h: 48, ic: 'mail' })}`, { dark: true, pad: 28, style: 'grid-column: span 5' })}
</div>
${bento(`<div style="display: flex; gap: 24px; align-items: center; flex-wrap: wrap">${['Privacy (KVKK)', 'Cookies', 'Terms', 'Imprint', 'Accessibility'].map((x) => `<a href="#" style="font-size: 15px; font-weight: 700; display: inline-flex; align-items: center; gap: 6px">${x}${icon('right', 14, '#111317')}</a>`).join('')}<span style="flex: 1"></span>${checked('Policy updated 2 Nov 2026')}</div>`, { pad: 22, r: 22 })}`,
  });
}
export function aboutM() {
  return mobile({
    main: `${bento(`<p lang="en" style="margin: 0; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #b93a0c">ABOUT SOFO</p><h1 style="margin: 8px 0 0; font-size: 36px; font-weight: 300; letter-spacing: -0.045em; line-height: 1">The honest guide to <b style="font-weight: 800">where to watch</b></h1><p style="margin: 12px 0 0; font-size: 15px; line-height: 1.55; color: #2b2f37">Which legal service has it — and in which language.</p>`, { pad: 20, r: 24 })}
${bento(`${h('Our', 'rules', { size: 24 })}${[['shield', 'Legal only'], ['clock', 'Always dated'], ['globe', 'No guessing'], ['flag', 'Fix it fast']].map(([ic, t]) => `<div style="display: flex; gap: 12px; align-items: center; padding: 12px 0; border-top: 1px solid #eceef1; font-size: 15px; font-weight: 700; margin-top: 4px">${icon(ic, 20, '#b93a0c')}${t}</div>`).join('')}`, { pad: 16, r: 24 })}
${bento(`${h('Data', 'sources', { size: 24 })}<p style="margin: 10px 0 0; font-size: 14px; line-height: 1.55; color: #2b2f37">Availability: Streaming Availability API. Titles &amp; images: TMDB (not endorsed by TMDB). Trailers: YouTube.</p>`, { pad: 16, r: 24 })}`,
  });
}

// ---------------- SHARE CARDS ----------------
export function shareOG() {
  return `<div style="width: 1200px; height: 630px; position: relative; overflow: hidden; background: #0d0e11; color: #ffffff; font-family: Manrope, system-ui, sans-serif">
<img src="${BD.robot}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.45">
<div style="position: absolute; inset: 0; background: linear-gradient(90deg, #0d0e11 38%, rgba(13,14,17,0.15))"></div>
<img src="${P.robot}" alt="" style="position: absolute; right: 64px; top: 64px; width: 300px; height: 450px; object-fit: cover; border-radius: 24px; box-shadow: 0 20px 60px rgba(0,0,0,0.6)">
<div style="position: absolute; left: 64px; top: 64px; bottom: 64px; width: 700px; display: flex; flex-direction: column; gap: 20px">
<span style="display: flex; align-items: center; gap: 12px"><span style="width: 52px; height: 52px; border-radius: 14px; background: #ff5a1f; font-family: Nunito, sans-serif; font-weight: 900; font-size: 36px; display: flex; align-items: center; justify-content: center; line-height: 1">s</span><span style="font-family: Nunito, sans-serif; font-weight: 900; font-size: 38px">sofo</span></span>
<span style="flex: 1"></span>
<span style="display: flex; gap: 10px">${pill('dub', 20)}${pill('sub', 20)}</span>
<span style="font-size: 92px; font-weight: 800; letter-spacing: -0.05em; line-height: 0.92">Vahşi Robot</span>
<span style="display: flex; align-items: center; gap: 14px; font-size: 30px; font-weight: 700">${svc('netflix', 52, 14)}Netflix'te izle · Türkiye</span>
<span style="font-size: 20px; color: #c7cad1">sofo.tv · checked 6 Dec 2026</span>
</div></div>`;
}
export function shareStory() {
  return `<div style="width: 1080px; height: 1920px; position: relative; overflow: hidden; background: #0d0e11; color: #ffffff; font-family: Manrope, system-ui, sans-serif">
<img src="${BD.robot}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.35; filter: blur(2px)">
<div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(13,14,17,0.55), #0d0e11 85%)"></div>
<div aria-hidden="true" style="position: absolute; left: 0; right: 0; top: 0; height: 250px; background: repeating-linear-gradient(45deg, rgba(255,90,31,0.08) 0 12px, transparent 12px 24px); border-bottom: 2px dashed rgba(255,122,71,0.6)"><span style="position: absolute; right: 24px; bottom: 12px; font-size: 22px; color: #ff9a70; font-weight: 700">safe zone — 250 px</span></div>
<div aria-hidden="true" style="position: absolute; left: 0; right: 0; bottom: 0; height: 250px; background: repeating-linear-gradient(45deg, rgba(255,90,31,0.08) 0 12px, transparent 12px 24px); border-top: 2px dashed rgba(255,122,71,0.6)"><span style="position: absolute; right: 24px; top: 12px; font-size: 22px; color: #ff9a70; font-weight: 700">safe zone — 250 px (link sticker)</span></div>
<div style="position: absolute; left: 90px; right: 90px; top: 300px; bottom: 300px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 36px">
<span style="display: flex; align-items: center; gap: 16px"><span style="width: 76px; height: 76px; border-radius: 20px; background: #ff5a1f; font-family: Nunito, sans-serif; font-weight: 900; font-size: 54px; display: flex; align-items: center; justify-content: center; line-height: 1">s</span><span style="font-family: Nunito, sans-serif; font-weight: 900; font-size: 58px">sofo</span></span>
<img src="${P.robot}" alt="" style="width: 600px; height: 900px; object-fit: cover; border-radius: 40px; box-shadow: 0 40px 100px rgba(0,0,0,0.6)">
<span style="font-size: 110px; font-weight: 800; letter-spacing: -0.05em; line-height: 0.9">Vahşi Robot</span>
<span style="display: flex; gap: 14px">${pill('dub', 30)}</span>
<span style="display: flex; align-items: center; gap: 18px; font-size: 44px; font-weight: 800">${svc('netflix', 76, 20)}Netflix'te izle</span>
</div></div>`;
}

export function groups({ D, Mo, F, rows }) {
  return [
    { id: 'me', name: 'My list, onboarding & consent', rows: rows(
      { title: 'My list + alerts (noindex)', boards: [D('MyList.dc.html', 'My list — desktop', myListD), Mo('MyList-m.dc.html', 'My list — mobile', myListM)] },
      { title: 'Onboarding', boards: [F('Onboarding.dc.html', 'Onboarding step 1 — desktop', 1440, 900, onboardingD), F('Onboarding-m.dc.html', 'Onboarding step 2 — mobile', 390, 844, onboardingM)] },
      { title: 'Cookie consent (KVKK)', boards: [F('Cookie.dc.html', 'Cookie banner — desktop', 1440, 900, cookieD), F('Cookie-m.dc.html', 'Cookie banner — mobile', 390, 844, cookieM)] },
    ) },
    { id: 'system', name: 'Editions, 404, about & share', rows: rows(
      { title: 'Edition picker ( / )', boards: [D('Editions.dc.html', 'Edition picker — desktop', editionsD), Mo('Editions-m.dc.html', 'Edition picker — mobile', editionsM)] },
      { title: '404', boards: [D('NotFound.dc.html', '404 — desktop', notFoundD), Mo('NotFound-m.dc.html', '404 — mobile', notFoundM)] },
      { title: 'About / legal', boards: [D('About.dc.html', 'About — desktop', aboutD), Mo('About-m.dc.html', 'About — mobile', aboutM)] },
      { title: 'Share cards', boards: [F('ShareOG.dc.html', 'OG card 1200×630', 1200, 630, shareOG), F('ShareStory.dc.html', 'Story card 1080×1920', 1080, 1920, shareStory)] },
    ) },
  ];
}
