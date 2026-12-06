import { P, BD, T, SV, icon, svc, pill, chip, poster, h, head, bento, btn, crumbs, checked, avatar, grid, desktop, mobile } from './lib.mjs';

const STATES = [
  {
    id: 'none', label: 'Not streaming in Türkiye', key: 'spirited', bd: BD.spirited, name: 'Ruhların Kaçışı', meta: '2001 · 2h 5m · 7+ · Animation', noindex: true,
    tone: '#9aa0ab', over: 'NOT STREAMING RIGHT NOW',
    answer: '<b>No</b> — no legal service streams it in Türkiye right now. It left <b>Netflix</b> on 3 Oct 2026.',
    cta: [['Alert me when it’s back', 'orange', 'bell'], ['My list', 'ghost', 'bookmark']],
    side: `<p style="margin: 0; font-size: 14px; color: #c7cad1; line-height: 1.55">Page is <b style="color: #ffffff">noindex</b> until a confirmed offer returns (quality gate).</p><div style="margin-top: 12px; display: flex; flex-direction: column; gap: 8px">${['Last seen: Netflix · 14 Feb – 3 Oct 2026', 'Studio Ghibli titles usually return within months'].map((x) => `<span style="font-size: 13px; color: #e3e5e9; background: #17181c; border-radius: 12px; padding: 10px 12px">${x}</span>`).join('')}</div>`,
  },
  {
    id: 'rent', label: 'Rent / buy only', key: 'soul', bd: BD.coco, name: 'Soul', meta: '2020 · 1h 40m · 7+ · Animation',
    tone: '#fbbf24', over: 'RENT OR BUY',
    answer: 'Not on a subscription in Türkiye. Cheapest: <b>rent on Prime Video for ₺49.90</b> (HD, 48 h). Turkish audio not confirmed by the service.',
    cta: [['Rent on Prime Video · ₺49.90', 'orange', null], ['Alert me if it streams', 'ghost', 'bell']],
    side: `${['Rent · ₺49.90 · HD', 'Buy · ₺129.90 · HD'].map((x) => `<div style="display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 14px; background: #17181c; margin-bottom: 8px">${svc('prime', 34, 10)}<span style="font-size: 14px; font-weight: 700">${x}</span></div>`).join('')}`,
  },
  {
    id: 'leaving', label: 'Leaving soon', key: 'encanto', bd: BD.encanto, name: 'Encanto', meta: '2021 · 1h 42m · 7+ · Animation',
    tone: '#fbbf24', over: 'LAST CHANCE', banner: true,
    answer: '<b>Yes, for now</b> — on <b>Disney+</b> with <span lang="tr">türkçe dublaj</span> until <b>12 Dec 2026</b>.',
    cta: [['Watch on Disney+', 'orange', null], ['Remind me before it leaves', 'ghost', 'bell']],
    side: `<div style="display: flex; gap: 6px; font-size: 26px; font-weight: 800; font-variant-numeric: tabular-nums">${['06', '11', '42'].map((x, i) => `<span style="display: flex; flex-direction: column; align-items: center; gap: 2px; background: #17181c; border-radius: 12px; padding: 10px 12px">${x}<span style="font-size: 10px; color: #9aa0ab; font-weight: 700">${['DAYS', 'HRS', 'MIN'][i]}</span></span>`).join('')}</div><p style="margin: 10px 0 0; font-size: 13px; color: #c7cad1">Leaving date announced by Disney+ on 28 Nov.</p>`,
  },
  {
    id: 'unknown', label: 'Language not confirmed', key: 'jjk', bd: BD.demon, name: 'Jujutsu Kaisen', meta: '2020 · 3 seasons · 16+ · Anime',
    tone: '#9aa0ab', over: 'LANGUAGE UNKNOWN',
    answer: 'On <b>Crunchyroll</b> in Türkiye, free with ads. Audio and subtitle languages are <b>not confirmed by the service</b> — we don’t guess.',
    cta: [['Watch free on Crunchyroll', 'orange', null], ['Tell me when Turkish is confirmed', 'ghost', 'bell']],
    side: `<div style="display: flex; flex-direction: column; gap: 8px">${['Türkçe audio', 'Türkçe subtitles', 'Japanese audio'].map((x) => `<span style="display: flex; justify-content: space-between; align-items: center; font-size: 14px; background: #17181c; border-radius: 12px; padding: 10px 12px">${x}<span style="width: 24px; height: 24px; border-radius: 7px; background: #25262c; color: #c7cad1; display: flex; align-items: center; justify-content: center; font-weight: 800">?</span></span>`).join('')}</div>`,
  },
];
function stateHero(s) {
  return `<section aria-label="${s.label}" class="dk" style="position: relative; background: #0d0e11; color: #ffffff; border-radius: 28px; overflow: hidden">
<img src="${s.bd}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: ${s.id === 'none' ? 0.18 : 0.38}; ${s.id === 'none' ? 'filter: grayscale(1)' : ''}">
<div style="position: absolute; inset: 0; background: linear-gradient(90deg, #0d0e11 30%, rgba(13,14,17,0.55))"></div>
${s.banner ? `<div style="position: relative; display: flex; align-items: center; gap: 10px; background: #fbbf24; color: #111317; padding: 10px 28px; font-size: 14px; font-weight: 800">${icon('clock', 16, '#111317', 2.4)}Leaves Disney+ in 6 days — 12 Dec 2026</div>` : ''}
<div style="position: relative; display: grid; grid-template-columns: 200px 1fr 340px; gap: 28px; padding: 28px; align-items: center">
<img src="${P[s.key]}" alt="" style="width: 200px; aspect-ratio: 2/3; object-fit: cover; border-radius: 18px; ${s.id === 'none' ? 'filter: grayscale(0.7)' : ''}">
<div style="display: flex; flex-direction: column; gap: 12px"><h2 style="margin: 0; font-size: 48px; font-weight: 800; letter-spacing: -0.045em; line-height: 0.95">${s.name}</h2><p style="margin: 0; font-size: 14px; color: #c7cad1">${s.meta}</p>
<div style="background: rgba(255,255,255,0.07); border-radius: 18px; padding: 16px; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1)"><p lang="en" style="margin: 0 0 8px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: ${s.tone}">${s.over}</p><p style="margin: 0; font-size: 17px; line-height: 1.5; color: #e3e5e9">${s.answer}</p><div style="margin-top: 10px">${checked('Checked today, 03:17', true)}</div></div>
<div style="display: flex; gap: 8px">${s.cta.map(([l, k, ic], i) => btn(l, { kind: k, h: 48, ic, icRight: i === 0 && !ic ? 'arrow' : undefined })).join('')}</div></div>
<div>${s.side}</div></div></section>`;
}
export function titleStatesD() {
  return `<div style="font-family: Manrope, system-ui, sans-serif; color: #111317; background: #eef0f3; padding: 32px; display: flex; flex-direction: column; gap: 16px">
${h('Title hero', 'states', { size: 44, tag: 'h1' })}<p style="margin: 0; font-size: 15px; color: #4b5263; max-width: 900px">The short answer is computed (cheapest legal way, edition language first). Each state changes the overline colour, the answer sentence and the primary action — the rest of the page (languages, history, FAQ) stays the same.</p>
${STATES.map((s) => `<p lang="en" style="margin: 14px 0 0; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263">${s.label.toUpperCase()}${s.noindex ? ' · NOINDEX' : ''}</p>${stateHero(s)}`).join('')}
</div>`;
}
export function titleStatesM() {
  return `<div style="width: 390px; font-family: Manrope, system-ui, sans-serif; color: #111317; background: #eef0f3; padding: 14px 10px; display: flex; flex-direction: column; gap: 10px">
${h('Short answer', 'states', { size: 28, tag: 'h1' })}
${STATES.map((s) => `<p lang="en" style="margin: 8px 0 0; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263">${s.label.toUpperCase()}</p>${bento(`${s.banner ? `<div style="margin: -16px -16px 12px; background: #fbbf24; color: #111317; padding: 9px 16px; font-size: 13px; font-weight: 800; display: flex; gap: 8px; align-items: center">${icon('clock', 14, '#111317', 2.4)}Leaves Disney+ in 6 days</div>` : ''}<div style="display: flex; gap: 12px; align-items: center"><img src="${P[s.key]}" alt="" style="width: 56px; aspect-ratio: 2/3; object-fit: cover; border-radius: 10px"><div><div style="font-size: 20px; font-weight: 800; letter-spacing: -0.03em">${s.name}</div><div style="font-size: 12px; color: #9aa0ab">${s.meta}</div></div></div><p lang="en" style="margin: 12px 0 6px; font-size: 10px; font-weight: 800; letter-spacing: 0.08em; color: ${s.tone}">${s.over}</p><p style="margin: 0; font-size: 14px; line-height: 1.5; color: #e3e5e9">${s.answer}</p><div style="margin-top: 12px">${btn(s.cta[0][0], { kind: 'orange', h: 46, full: true, ic: s.cta[0][2], icRight: s.cta[0][2] ? undefined : 'arrow', fs: 13 })}</div>`, { dark: true, pad: 16, r: 24 })}`).join('')}
</div>`;
}

// ---------------- DIALOGS ----------------
const behindTitle = () => `<section class="dk" style="position: relative; height: 560px; background: #0d0e11; border-radius: 28px; overflow: hidden"><img src="${BD.robot}" alt="" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.5"></section>`;
const reasons = [['Wrong language', 'Dub or subtitles listed wrongly', true], ['Not on this service', 'The title isn’t there', false], ['Wrong price', 'Price or offer type is off', false], ['Link doesn’t work', 'Opens the wrong page', false], ['Something else', '', false]];
const reasonList = (compact) => reasons.map(([l, d, on]) => `<a href="#" role="radio" aria-checked="${on}" style="display: flex; align-items: center; gap: 12px; padding: ${compact ? 10 : 12}px 14px; border-radius: 14px; background: ${on ? '#fff1eb' : '#f6f7f9'}; box-shadow: inset 0 0 0 ${on ? '2px #ff5a1f' : '1px #e3e5e9'}"><span style="width: 20px; height: 20px; border-radius: 50%; background: #ffffff; box-shadow: inset 0 0 0 ${on ? 6 : 1.5}px ${on ? '#111317' : '#b8bcc6'}"></span><span><span style="display: block; font-size: 15px; font-weight: 700">${l}</span>${d && !compact ? `<span style="display: block; font-size: 12px; color: #4b5263">${d}</span>` : ''}</span></a>`).join('');
export function reportD() {
  const modal = `<div style="position: absolute; inset: 0; background: rgba(13,14,17,0.6); z-index: 30"></div>
<div role="dialog" aria-modal="true" aria-labelledby="rp-h" style="position: absolute; top: 110px; left: 50%; transform: translateX(-50%); width: 620px; z-index: 31; background: #ffffff; border-radius: 28px; padding: 28px; box-shadow: 0 30px 80px rgba(0,0,0,0.35); display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; justify-content: space-between; align-items: flex-start"><div><h2 id="rp-h" style="margin: 0; font-size: 32px; font-weight: 300; letter-spacing: -0.035em">Something <b style="font-weight: 800">wrong?</b></h2><p style="margin: 6px 0 0; font-size: 14px; color: #4b5263">Vahşi Robot · Türkiye · checked today, 03:17</p></div><a href="#" aria-label="Close" style="width: 44px; height: 44px; border-radius: 12px; background: #f1f2f4; display: flex; align-items: center; justify-content: center">${icon('x', 18, '#111317', 2.2)}</a></div>
<div role="radiogroup" aria-label="What is wrong" style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">${reasonList(false)}</div>
<label style="font-size: 13px; font-weight: 700">Which offer?<span style="display: flex; align-items: center; gap: 10px; margin-top: 6px; height: 48px; border-radius: 12px; box-shadow: inset 0 0 0 1px #c9cdd4; padding: 0 12px; font-weight: 600">${svc('netflix', 26)}Netflix · Subscription<span style="margin-left: auto">${icon('down', 16, '#111317')}</span></span></label>
<label style="font-size: 13px; font-weight: 700">Details (optional)<textarea rows="3" placeholder="e.g. Netflix only has Turkish subtitles, not dub" style="display: block; width: 100%; box-sizing: border-box; margin-top: 6px; border-radius: 12px; border: 0; box-shadow: inset 0 0 0 1px #c9cdd4; padding: 10px 12px; font: inherit; font-size: 14px; resize: none"></textarea></label>
<div style="display: flex; align-items: center; justify-content: space-between"><span style="font-size: 12px; color: #4b5263">No account, no personal data. We re-check within a day.</span>${btn('Send report', { kind: 'dark', h: 48, ic: 'send' })}</div></div>`;
  return `<div style="height: 900px; overflow: hidden; position: relative">${desktop({ active: 'Movies', main: behindTitle(), overlay: modal })}</div>`;
}
export function reportM() {
  const sheet = `<div style="position: absolute; inset: 0; background: rgba(13,14,17,0.6); z-index: 30"></div>
<div role="dialog" aria-modal="true" aria-labelledby="rpm-h" style="position: absolute; left: 0; right: 0; bottom: 0; z-index: 31; background: #ffffff; border-radius: 26px 26px 0 0; padding: 10px 16px 28px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; justify-content: center"><span style="width: 40px; height: 5px; border-radius: 3px; background: #d6d9df"></span></div>
<div style="display: flex; justify-content: space-between; align-items: center"><h2 id="rpm-h" style="margin: 0; font-size: 26px; font-weight: 300; letter-spacing: -0.035em">Something <b style="font-weight: 800">wrong?</b></h2><a href="#" aria-label="Close" style="width: 44px; height: 44px; border-radius: 12px; background: #f1f2f4; display: flex; align-items: center; justify-content: center">${icon('x', 18, '#111317', 2.2)}</a></div>
<div role="radiogroup" aria-label="What is wrong" style="display: flex; flex-direction: column; gap: 6px">${reasonList(true)}</div>
<textarea rows="2" aria-label="Details (optional)" placeholder="Details (optional)" style="width: 100%; box-sizing: border-box; border-radius: 12px; border: 0; box-shadow: inset 0 0 0 1px #c9cdd4; padding: 10px 12px; font: inherit; font-size: 16px; resize: none"></textarea>
${btn('Send report', { kind: 'dark', h: 50, full: true, ic: 'send' })}</div>`;
  return `<div style="height: 844px; overflow: hidden; position: relative">${mobile({ back: 'Main.dc.html', title: 'Vahşi Robot', main: behindTitle(), overlay: sheet, foot: false, bar: false })}</div>`;
}
const phone = (inner, { title = '', back = true } = {}) => `<div style="width: 390px; height: 844px; overflow: hidden; position: relative; font-family: Manrope, system-ui, sans-serif; color: #111317; background: #eef0f3">
<header style="background: #ffffff; padding: 8px 10px; display: flex; align-items: center; gap: 6px; border-bottom: 1px solid #eceef1">${back ? `<a href="#" aria-label="Back" style="width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center">${icon('left', 20, '#111317', 2.2)}</a>` : ''}<span style="font-size: 16px; font-weight: 800">${title}</span></header>
<main style="padding: 12px 10px; display: flex; flex-direction: column; gap: 10px">${inner}</main></div>`;
const step = (n, of = 3) => `<div style="display: flex; gap: 6px">${Array.from({ length: of }, (_, i) => `<span style="width: ${i + 1 === n ? 24 : 8}px; height: 8px; border-radius: 4px; background: ${i < n ? '#ff5a1f' : '#d6d9df'}"></span>`).join('')}</div>`;
const sw = (l, on) => `<a href="#" role="switch" aria-checked="${on}" style="display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 52px; border-top: 1px solid #eceef1; font-size: 15px; font-weight: 600">${l}<span style="flex: none; width: 44px; height: 26px; border-radius: 13px; background: ${on ? '#ff5a1f' : '#d6d9df'}; position: relative"><span style="position: absolute; ${on ? 'right' : 'left'}: 3px; top: 3px; width: 20px; height: 20px; border-radius: 50%; background: #ffffff"></span></span></a>`;
export function alertStep1() {
  return phone(`${bento(`<div style="display: flex; gap: 12px; align-items: center"><img src="${P.robot}" alt="" style="width: 54px; aspect-ratio: 2/3; object-fit: cover; border-radius: 10px"><div>${step(1)}<h1 style="margin: 8px 0 0; font-size: 24px; font-weight: 300; letter-spacing: -0.03em">Alert me <b style="font-weight: 800">about Vahşi Robot</b></h1></div></div>
<div style="margin-top: 12px">${sw('It starts streaming somewhere new', true)}${sw('<span lang="tr">Türkçe dublaj</span> is added', true)}${sw('It’s about to leave', true)}${sw('Rent / buy price drops', false)}</div>`, { pad: 16, r: 24 })}
${btn('Continue', { h: 52, full: true, icRight: 'right' })}<p style="margin: 0; font-size: 12px; color: #4b5263; text-align: center">At most 3 messages a day.</p>`, { title: 'Alerts' });
}
export function alertStep2() {
  return phone(`${bento(`${step(2)}<span style="display: flex; margin-top: 14px; width: 64px; height: 64px; border-radius: 20px; background: #229ED9; align-items: center; justify-content: center">${icon('send', 30, '#ffffff')}</span><h1 style="margin: 14px 0 0; font-size: 26px; font-weight: 300; letter-spacing: -0.03em">Connect <b style="font-weight: 800">Telegram</b></h1><p style="margin: 8px 0 0; font-size: 15px; line-height: 1.55; color: #2b2f37">Tap the button, then press <b>Start</b> in the Sofo bot. We never see or store your Telegram username — only a signed link.</p>`, { pad: 18, r: 24 })}
${btn('Open Telegram', { h: 52, full: true, icRight: 'arrow' })}${btn('I don’t use Telegram', { kind: 'line', h: 48, full: true })}<p style="margin: 0; font-size: 12px; color: #4b5263; text-align: center">Email alerts are coming later.</p>`, { title: 'Alerts' });
}
export function alertStep3() {
  return phone(`${bento(`${step(3)}<span style="display: flex; margin-top: 14px; width: 64px; height: 64px; border-radius: 50%; background: #e3f5ea; align-items: center; justify-content: center">${icon('check', 32, '#15803d', 2.6)}</span><h1 style="margin: 14px 0 0; font-size: 26px; font-weight: 300; letter-spacing: -0.03em">You're <b style="font-weight: 800">all set</b></h1><p style="margin: 8px 0 0; font-size: 15px; line-height: 1.55; color: #2b2f37">We'll message you on Telegram when Vahşi Robot changes. Manage alerts any time in My list.</p>`, { pad: 18, r: 24 })}
${bento(`<p lang="en" style="margin: 0 0 8px; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: #4b5263">EXAMPLE MESSAGE</p><div style="background: #effdde; border-radius: 16px 16px 16px 4px; padding: 12px; font-size: 14px; line-height: 1.5"><b>Vahşi Robot</b> now has <span lang="tr">türkçe dublaj</span> on Netflix<br><span style="color: #2563eb">sofo.tv/tr/film/vahsi-robot</span></div>`, { pad: 16, r: 24 })}
${btn('Back to the title', { kind: 'dark', h: 50, full: true })}`, { title: 'Alerts', back: false });
}
export function requestSentM() {
  return phone(`${bento(`<span style="display: flex; width: 56px; height: 56px; border-radius: 50%; background: #e3f5ea; align-items: center; justify-content: center">${icon('check', 28, '#15803d', 2.6)}</span><h1 style="margin: 12px 0 0; font-size: 26px; font-weight: 300; letter-spacing: -0.03em">Request <b style="font-weight: 800">received</b></h1><p style="margin: 8px 0 0; font-size: 15px; line-height: 1.55; color: #2b2f37">If “xyzzy film” streams legally in Türkiye, we'll add it in the next daily update.</p><div style="margin-top: 14px">${btn('Get an alert when it’s added', { h: 48, full: true, ic: 'bell' })}</div>`, { pad: 18, r: 24 })}
${bento(`${h('Meanwhile,', 'popular', { size: 20 })}${grid(3, ['robot', 'inside', 'arcane'].map((k) => poster(k, { fs: 12, r: 12, plus: false })).join(''), 10, 'margin-top: 12px')}`, { pad: 14, r: 24 })}`, { title: 'Search' });
}
export function onboarding3D() {
  const modal = `<div style="position: absolute; inset: 0; background: rgba(13,14,17,0.6); z-index: 30"></div>
<div role="dialog" aria-modal="true" aria-labelledby="ob3-h" style="position: absolute; top: 120px; left: 50%; transform: translateX(-50%); width: 760px; z-index: 31; background: #ffffff; border-radius: 30px; padding: 30px; box-shadow: 0 30px 80px rgba(0,0,0,0.35); display: flex; flex-direction: column; gap: 20px">
<div style="display: flex; justify-content: space-between; align-items: center">${step(3)}<a href="#" style="font-size: 14px; font-weight: 700; color: #4b5263">Skip</a></div>
<div><p lang="en" style="margin: 0 0 8px; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: #b93a0c">STEP 3 OF 3</p><h2 id="ob3-h" style="margin: 0; font-size: 40px; font-weight: 300; letter-spacing: -0.04em; line-height: 1.05">Never miss <b style="font-weight: 800">a dub</b></h2><p style="margin: 10px 0 0; font-size: 15px; color: #4b5263">Optional. Get a Telegram message when something on your services changes.</p></div>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px">${[['New on Netflix & Disney+', true], ['New türkçe dublaj', true], ['Leaving this week', false], ['Weekly digest (Sunday)', false]].map(([l, on]) => `<a href="#" role="switch" aria-checked="${on}" style="display: flex; justify-content: space-between; align-items: center; padding: 14px; border-radius: 16px; background: #f6f7f9; font-size: 15px; font-weight: 700">${l}<span style="width: 40px; height: 24px; border-radius: 12px; background: ${on ? '#ff5a1f' : '#d6d9df'}; position: relative"><span style="position: absolute; ${on ? 'right' : 'left'}: 3px; top: 3px; width: 18px; height: 18px; border-radius: 50%; background: #ffffff"></span></span></a>`).join('')}</div>
<div style="display: flex; justify-content: space-between; align-items: center; padding-top: 6px; border-top: 1px solid #eceef1">${btn('Back', { kind: 'light', h: 50 })}<div style="display: flex; gap: 8px">${btn('Not now', { kind: 'line', h: 50 })}${btn('Connect Telegram', { h: 50, icRight: 'arrow' })}</div></div></div>`;
  return `<div style="height: 900px; overflow: hidden; position: relative">${desktop({ main: `<section class="dk" style="height: 460px; background: #0d0e11; border-radius: 28px; overflow: hidden"><img src="${BD.arcane}" alt="" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.5"></section>`, overlay: modal })}</div>`;
}
export function onboarding1M() {
  return phone(`${bento(`<div style="display: flex; justify-content: space-between; align-items: center">${step(1)}<a href="#" style="font-size: 14px; font-weight: 700; color: #4b5263; padding: 10px 0">Skip</a></div><h1 style="margin: 10px 0 0; font-size: 28px; font-weight: 300; letter-spacing: -0.035em; line-height: 1.05">Which services <b style="font-weight: 800">do you have?</b></h1><p style="margin: 8px 0 14px; font-size: 14px; color: #4b5263">Saved on this device only.</p>
${grid(2, ['netflix', 'prime', 'disney', 'max', 'cr'].map((k, i) => { const on = i === 0 || i === 2; return `<a href="#" role="checkbox" aria-checked="${on}" style="position: relative; height: 92px; border-radius: 18px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; font-size: 13px; font-weight: 700; background: ${on ? '#fff1eb' : '#f1f2f4'}; box-shadow: inset 0 0 0 ${on ? '2px #ff5a1f' : '1px #e3e5e9'}">${svc(k, 38, 11)}${SV[k].n}${on ? `<span style="position: absolute; top: 8px; right: 8px; width: 20px; height: 20px; border-radius: 50%; background: #111317; display: flex; align-items: center; justify-content: center">${icon('check', 12, '#ffffff', 3.5)}</span>` : ''}</a>`; }).join(''), 8)}`, { pad: 16, r: 24 })}
${btn('Continue', { h: 52, full: true, icRight: 'right' })}`, { title: 'Welcome to sofo', back: false });
}
