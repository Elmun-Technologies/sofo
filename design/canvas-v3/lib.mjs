// Shared building blocks for the Sofo v3 page mockups (static .dc.html artboards).
const B = '/_blob/';
export const P = {
  robot: B + 'de20d711605b981d7046454f69059864', arcane: B + 'd3e76dbf6c604615057ce0fe0a7b2b7a', inside: B + '20fc4463e6e4f7ab991c312c49cdf000',
  demon: B + 'd13ce969d2ac80a27a624fa76c741678', moana: B + 'c34458a8752dfd9bd87ad1f06a1463d3', spirited: B + '63e98fea9e8b501ba06dbcc8706a7872',
  spider: B + 'f60d5b26d6439548551220d12e6b7e0e', panda: B + '64c0e0d512d5fc61bb2e5ad7bc8ad6e1', coco: B + '22a711b442d63dead73f4fb05e4f927c',
  aot: B + '0034ee0ff4008f07132b29fc57edc8bf', elemental: B + 'a279ee18ed895bd79fcb8187c0a96b2e', encanto: B + '7f96c49be93376505093ccab044fd562',
  jjk: B + '529f213bbc77c96012d8d55bf2cc5379', luca: B + '5dedc91e13b4d3438162e6e8869eab07', onepiece: B + '15e0980ed52837df55d6d6d8f87857f6',
  rick: B + '340dd38b59f80fcd3e9fc350004c7605', soul: B + 'd8a810227557c33dae8766ab0dfa5037', mario: B + '0a30e42b3db7946fc2acb4aeba60e7f8',
  simpsons: B + 'ec3f5ac7a118efdd7349db11a1e9f0ab',
};
export const BD = {
  robot: B + '4f6829a94c355b3f640f845cede3f663', arcane: B + '84e195a9769033ea994488e0d87207b0', spider: B + '389f09df024cae87072e8cd4cec5b816',
  encanto: B + '51066997235111260b2cbf810f85da17', coco: B + '81a173f0a8639ea74908e1f4b257faa6', demon: B + 'ec914ea6cfd809919605e697580b011f',
  inside: B + 'b95aaea283498936b9066a4127965eb4', panda: B + '9bd8062178db7dc628f38bcff6f792ef', spirited: B + '35dce6f25675c8ef0b9fb458ec4b47e3',
};
/** Titles used across the mockups: poster key → display data. */
export const T = {
  robot: { name: 'Vahşi Robot', y: 2024, s: 'netflix', t: ['dub'] },
  inside: { name: 'Ters Yüz 2', y: 2024, s: 'disney', t: ['dub'] },
  moana: { name: 'Moana 2', y: 2024, s: 'disney', t: ['dub', 'nw'] },
  spider: { name: 'Örümcek-Adam: Örümcek-Evrenine', y: 2023, s: 'netflix', t: ['dub'] },
  panda: { name: 'Kung Fu Panda 4', y: 2024, s: 'netflix', t: ['dub'] },
  mario: { name: 'Süper Mario Kardeşler', y: 2023, s: 'netflix', t: ['dub'] },
  elemental: { name: 'Elementler', y: 2023, s: 'disney', t: ['dub'] },
  spirited: { name: 'Ruhların Kaçışı', y: 2001, s: 'netflix', t: ['sub'] },
  soul: { name: 'Soul', y: 2020, s: 'disney', t: ['dub'] },
  coco: { name: 'Koko', y: 2017, s: 'disney', t: ['dub'] },
  encanto: { name: 'Encanto', y: 2021, s: 'disney', t: ['dub', 'lv'] },
  luca: { name: 'Luca', y: 2021, s: 'disney', t: ['dub', 'lv'] },
  arcane: { name: 'Arcane', y: 2021, s: 'netflix', t: ['dub'] },
  demon: { name: 'Demon Slayer', y: 2019, s: 'netflix', t: ['sub'] },
  aot: { name: 'Attack on Titan', y: 2013, s: 'netflix', t: ['sub'] },
  jjk: { name: 'Jujutsu Kaisen', y: 2020, s: 'cr', t: ['free'] },
  onepiece: { name: 'One Piece', y: 1999, s: 'netflix', t: ['sub'] },
  rick: { name: 'Rick and Morty', y: 2013, s: 'max', t: ['sub'] },
  simpsons: { name: 'Simpsonlar', y: 1989, s: 'disney', t: ['dub'] },
};
export const SV = {
  netflix: { n: 'Netflix', s: 'N', bg: '#000000', fg: '#E50914' },
  prime: { n: 'Prime Video', s: 'pv', bg: '#E8F2FC', fg: '#0B6FC4' },
  disney: { n: 'Disney+', s: 'D+', bg: '#0B2A5B', fg: '#FFFFFF' },
  max: { n: 'HBO Max', s: 'max', bg: '#5B2BD6', fg: '#FFFFFF' },
  cr: { n: 'Crunchyroll', s: 'CR', bg: '#F47521', fg: '#111111' },
};
export const TAG = {
  dub: { l: 'türkçe dublaj', bg: '#2563eb', tr: true },
  sub: { l: 'altyazı', bg: '#4b5263', tr: true },
  nw: { l: 'New', bg: '#15803d' },
  lv: { l: 'Leaving', bg: '#b45309' },
  free: { l: 'Free', bg: '#7c3aed' },
};

const ICON = {
  search: '<circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"></path>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"></path>',
  user: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6"></path>',
  home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"></path>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1.5"></rect><rect x="14" y="4" width="6" height="6" rx="1.5"></rect><rect x="4" y="14" width="6" height="6" rx="1.5"></rect><rect x="14" y="14" width="6" height="6" rx="1.5"></rect>',
  play: '<path d="M7 4.5v15l12-7.5z"></path>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"></path>',
  x: '<path d="M6 6l12 12M18 6 6 18"></path>',
  arrow: '<path d="M7 17 17 7M8 7h9v9"></path>',
  right: '<path d="M5 12h14M13 6l6 6-6 6"></path>',
  left: '<path d="M19 12H5M11 6l-6 6 6 6"></path>',
  down: '<path d="m6 9 6 6 6-6"></path>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"></path>',
  globe: '<circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"></path>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"></path><circle cx="12" cy="9" r="2.5"></circle>',
  clock: '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"></path>',
  flag: '<path d="M5 21V4h11l-2 4 2 4H5"></path>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"></rect><path d="M8 21h8"></path>',
  info: '<circle cx="12" cy="12" r="9"></circle><path d="M12 11v6M12 7.5v.5"></path>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"></path><path d="m9 12 2 2 4-4"></path>',
  send: '<path d="M21 3 3 10.5l7 2.5 2.5 7z"></path><path d="m10 13 4-4"></path>',
  sort: '<path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"></path>',
  plus: '<path d="M12 5v14M5 12h14"></path>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"></path>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path>',
  cal: '<rect x="4" y="5" width="16" height="16" rx="2"></rect><path d="M4 10h16M9 3v4M15 3v4"></path>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"></path><path d="m3 13 9 5 9-5"></path>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"></path><circle cx="16" cy="7" r="2"></circle><circle cx="10" cy="17" r="2"></circle>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3 7 9 6 9-6"></path>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"></path>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"></path>',
};
export const ICON_NAMES = Object.keys(ICON);
export function icon(name, size = 18, color = 'currentColor', sw = 2) {
  const fill = name === 'play' || name === 'star' ? color : 'none';
  const stroke = name === 'play' ? 'none' : color;
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="flex: none">${ICON[name]}</svg>`;
}

export function svc(k, size = 26, r) {
  const s = SV[k];
  const rad = r ?? Math.round(size * 0.3);
  const fs = Math.max(9, Math.round(size * (s.s.length > 2 ? 0.3 : 0.38)));
  return `<span title="${s.n}" style="flex: none; width: ${size}px; height: ${size}px; border-radius: ${rad}px; background: ${s.bg}; color: ${s.fg}; font-size: ${fs}px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; box-shadow: inset 0 0 0 1px rgba(17,19,23,0.08)">${s.s}</span>`;
}
export function pill(t, fs = 11) {
  const g = TAG[t];
  return `<span${g.tr ? ' lang="tr"' : ''} style="font-size: ${fs}px; font-weight: 700; color: #ffffff; border-radius: 999px; padding: ${Math.round(fs * 0.3)}px ${Math.round(fs * 0.8)}px; background: ${g.bg}; white-space: nowrap; line-height: 1.1">${g.l}</span>`;
}
/** Outline pill on light backgrounds. */
export function chip(label, { on = false, dot, dark = false, h = 36, fs = 13 } = {}) {
  const bg = on ? (dark ? '#ffffff' : '#111317') : dark ? '#25262c' : '#ffffff';
  const fg = on ? (dark ? '#0d0e11' : '#ffffff') : dark ? '#e3e5e9' : '#111317';
  const ring = on || dark ? 'none' : 'inset 0 0 0 1px #dfe1e6';
  return `<a href="#" style="flex: none; height: ${h}px; padding: 0 ${Math.round(h / 2.8)}px; border-radius: ${Math.round(h / 3)}px; background: ${bg}; color: ${fg}; box-shadow: ${ring}; font-size: ${fs}px; font-weight: 700; display: inline-flex; align-items: center; gap: 7px; white-space: nowrap">${dot ? `<span style="width: 7px; height: 7px; border-radius: 50%; background: ${dot}"></span>` : ''}${label}</a>`;
}

export function poster(k, { meta, tags, s, href = 'Title-film.dc.html', fs = 14, r = 14, plus = true, name, rank, dark = false } = {}) {
  const t = T[k];
  const nm = name ?? t.name;
  const tg = tags ?? t.t;
  const sv = s === undefined ? t.s : s;
  const mt = meta ?? `${SV[t.s].n} · ${t.y}`;
  return `<a href="${href}" class="pc" style="display: block; min-width: 0">
<span style="position: relative; display: block; aspect-ratio: 2/3; border-radius: ${r}px; overflow: hidden; background: ${dark ? '#25262c' : '#e3e5e9'}">
<img src="${P[k]}" alt="${nm}" style="width: 100%; height: 100%; object-fit: cover; display: block">
<span style="position: absolute; left: 7px; top: 7px; display: flex; flex-direction: column; align-items: flex-start; gap: 4px">${tg.map((x) => pill(x, fs > 12 ? 10 : 9)).join('')}</span>
${plus ? `<span style="position: absolute; right: 7px; top: 7px; width: 26px; height: 26px; border-radius: 8px; background: rgba(13,14,17,0.6); color: #ffffff; display: flex; align-items: center; justify-content: center">${icon('plus', 14, '#ffffff', 2.4)}</span>` : ''}
${sv ? `<span style="position: absolute; right: 7px; bottom: 7px">${svc(sv, fs > 12 ? 26 : 22)}</span>` : ''}
${rank ? `<span style="position: absolute; left: 6px; bottom: -6px; font-size: 64px; font-weight: 800; line-height: 1; color: transparent; -webkit-text-stroke: 2px #ffffff; letter-spacing: -0.06em">${rank}</span>` : ''}
</span>
<span style="display: block; margin-top: 8px; font-size: ${fs}px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${nm}</span>
<span style="display: block; font-size: ${fs - 2}px; color: ${dark ? '#9aa0ab' : '#5c6476'}; margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${mt}</span>
</a>`;
}
/** Poster without image (the site's fallback tile when TMDB has no poster). */
export function fallbackPoster(name, { r = 14, sub = '' } = {}) {
  return `<span style="position: relative; display: flex; flex-direction: column; justify-content: flex-end; aspect-ratio: 2/3; border-radius: ${r}px; overflow: hidden; background: linear-gradient(160deg, #25262c, #0d0e11); color: #ffffff; padding: 12px">
<span style="position: absolute; top: 12px; left: 12px; width: 30px; height: 30px; border-radius: 8px; background: #ff5a1f; font-family: Nunito, sans-serif; font-weight: 900; font-size: 21px; display: flex; align-items: center; justify-content: center; line-height: 1">s</span>
<span style="font-size: 15px; font-weight: 800; line-height: 1.15">${name}</span>${sub ? `<span style="font-size: 11px; color: #c7cad1; margin-top: 3px">${sub}</span>` : ''}</span>`;
}

export function h(light, bold, { size = 30, tag = 'h2', dark = false, after = '' } = {}) {
  return `<${tag} style="margin: 0; font-size: ${size}px; font-weight: 300; letter-spacing: -0.035em; line-height: 1.04; color: ${dark ? '#ffffff' : '#111317'}">${light}${bold ? ` <b style="font-weight: 800">${bold}</b>` : ''}${after}</${tag}>`;
}
export function seeAll(label = 'See all', href = '#', { dark = false, fs = 14 } = {}) {
  return `<a href="${href}" style="flex: none; display: inline-flex; align-items: center; gap: 8px; font-size: ${fs}px; font-weight: 700; color: ${dark ? '#ffffff' : '#111317'}">${label}<span style="width: 34px; height: 34px; border-radius: 50%; background: #ff5a1f; display: flex; align-items: center; justify-content: center">${icon('right', 16, '#111317', 2.4)}</span></a>`;
}
export function head(light, bold, { sub = '', link, dark = false, size = 30, overline = '' } = {}) {
  return `<div style="display: flex; align-items: flex-end; justify-content: space-between; gap: 16px">
<div>${overline ? `<p lang="en" style="margin: 0 0 6px; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; color: ${dark ? '#ff7a47' : '#b93a0c'}">${overline}</p>` : ''}${h(light, bold, { size, dark })}${sub ? `<p style="margin: 6px 0 0; font-size: 14px; color: ${dark ? '#9aa0ab' : '#5c6476'}">${sub}</p>` : ''}</div>
${link ? seeAll(link[0], link[1], { dark }) : ''}</div>`;
}
export function bento(inner, { pad = 24, dark = false, bg, r = 28, style = '', tag = 'section', label } = {}) {
  const b = bg ?? (dark ? '#0d0e11' : '#ffffff');
  return `<${tag}${label ? ` aria-label="${label}"` : ''} class="${dark ? 'dk' : ''}" style="background: ${b}; color: ${dark ? '#ffffff' : '#111317'}; border-radius: ${r}px; padding: ${pad}px; min-width: 0; ${style}">${inner}</${tag}>`;
}
export function btn(label, { kind = 'orange', h = 44, ic, icRight, href = '#', fs = 14, full = false } = {}) {
  const st = {
    orange: 'background: #ff5a1f; color: #111317',
    dark: 'background: #111317; color: #ffffff',
    ghost: 'background: rgba(255,255,255,0.12); color: #ffffff',
    light: 'background: #f1f2f4; color: #111317',
    line: 'background: #ffffff; color: #111317; box-shadow: inset 0 0 0 1px #dfe1e6',
  }[kind];
  const c = kind === 'orange' || kind === 'light' || kind === 'line' ? '#111317' : '#ffffff';
  return `<a href="${href}" style="${st}; height: ${h}px; padding: 0 ${Math.round(h * 0.38)}px; border-radius: ${Math.round(h * 0.28)}px; font-size: ${fs}px; font-weight: 800; display: ${full ? 'flex' : 'inline-flex'}; align-items: center; justify-content: center; gap: 7px; white-space: nowrap; flex: none">${ic ? icon(ic, 16, c, 2.2) : ''}${label}${icRight ? icon(icRight, 16, c, 2.2) : ''}</a>`;
}
export function crumbs(items) {
  return `<nav aria-label="Breadcrumbs" style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: #5c6476; font-weight: 600">${items
    .map((x, i) => (i === items.length - 1 ? `<span aria-current="page" style="color: #111317">${x}</span>` : `<a href="${i === 0 ? 'Main.dc.html' : '#'}">${x}</a><span aria-hidden="true">/</span>`))
    .join('')}</nav>`;
}
export function checked(text = 'Checked 6 Dec 2026, 03:17', dark = false) {
  return `<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: ${dark ? '#c7cad1' : '#4b5263'}; font-weight: 600"><span style="width: 7px; height: 7px; border-radius: 50%; background: #34d399"></span>${text}</span>`;
}
export function avatar(initials, size = 64, bg = '#25262c', fg = '#ffffff') {
  return `<span aria-hidden="true" style="flex: none; width: ${size}px; height: ${size}px; border-radius: 50%; background: ${bg}; color: ${fg}; font-size: ${Math.round(size * 0.34)}px; font-weight: 800; display: flex; align-items: center; justify-content: center; letter-spacing: -0.02em">${initials}</span>`;
}
export const grid = (n, inner, gap = 14, extra = '') => `<div style="display: grid; grid-template-columns: repeat(${n}, minmax(0, 1fr)); gap: ${gap}px; ${extra}">${inner}</div>`;
export const row = (inner, gap = 12, extra = '') => `<div style="display: flex; align-items: center; gap: ${gap}px; ${extra}">${inner}</div>`;
export const col = (inner, gap = 12, extra = '') => `<div style="display: flex; flex-direction: column; gap: ${gap}px; ${extra}">${inner}</div>`;
export const scroller = (inner, gap = 10, extra = '') => `<div class="scr" style="display: flex; gap: ${gap}px; overflow-x: auto; margin: 0 -14px; padding: 0 14px; ${extra}">${inner}</div>`;

// ---------- shells ----------
const NAV = [
  ['New & leaving', '#dc2626', 'NewLeaving.dc.html'], ['Movies', '', 'Catalog.dc.html'], ['Series', '', 'Catalog.dc.html'], ['Anime', '', 'Catalog.dc.html'], ['Kids', '', 'Kids.dc.html'],
  ['türkçe dublaj', '#2563eb', 'Hub-dub.dc.html'], ['türkçe altyazı', '#4b5263', 'Hub-dub.dc.html'], ['Coming to digital', '', 'Coming.dc.html'], ['Trailers', '', 'Trailers.dc.html'], ['Collections', '', 'List.dc.html'], ['Free', '#7c3aed', 'Catalog.dc.html'],
];
function header(active, { menuOpen = false, query = '' } = {}) {
  const nav = NAV.map(([l, dot, href]) => {
    const on = l === active;
    return `<a href="${href}"${l.startsWith('türkçe') ? ' lang="tr"' : ''}${on ? ' aria-current="page"' : ''} style="flex: none; height: 34px; padding: 0 12px; border-radius: 10px; display: flex; align-items: center; gap: 7px; background: ${on ? '#111317' : 'transparent'}; color: ${on ? '#ffffff' : '#111317'}">${dot ? `<span style="width: 7px; height: 7px; border-radius: 50%; background: ${dot}"></span>` : ''}${l}</a>`;
  }).join('');
  const icons = [['Alerts', 'bell', '3', 'MyList.dc.html'], ['My list', 'bookmark', '12', 'MyList.dc.html'], ['Settings', 'user', '', 'Onboarding.dc.html']]
    .map(([l, ic, b, href]) => `<a href="${href}" style="flex: none; width: 62px; display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 12px; font-weight: 600; color: #4b5263; position: relative"><span style="width: 40px; height: 40px; border-radius: 12px; background: #f1f2f4; display: flex; align-items: center; justify-content: center">${icon(ic, 18, '#111317')}</span>${l}${b ? `<span style="position: absolute; top: -3px; right: 8px; min-width: 18px; height: 18px; border-radius: 9px; background: #ff5a1f; color: #111317; font-size: 11px; font-weight: 800; display: flex; align-items: center; justify-content: center; border: 2px solid #ffffff">${b}</span>` : ''}</a>`)
    .join('');
  return `<div class="dk" style="background: #0d0e11; color: #c7cad1; font-size: 13px">
<div style="max-width: 1376px; margin: 0 auto; padding: 0 32px; height: 36px; display: flex; align-items: center; gap: 22px">
<a href="Editions.dc.html" style="display: flex; align-items: center; gap: 7px; color: #ffffff; font-weight: 600">${icon('pin', 14, '#ff7a47', 2.2)}Türkiye edition ${icon('down', 13, '#ffffff')}</a>
<span style="display: flex; align-items: center; gap: 7px"><span style="width: 6px; height: 6px; border-radius: 50%; background: #34d399"></span>Legal services only · checked daily</span>
<span style="flex: 1"></span>
<a href="About.dc.html">How it works</a><a href="About.dc.html">For streaming services</a><a href="MyList.dc.html">Telegram alerts</a>
<a href="#" style="display: flex; align-items: center; gap: 6px; color: #ffffff; font-weight: 600">${icon('globe', 14, '#ffffff')}English ${icon('down', 13, '#ffffff')}</a>
</div></div>
<header style="background: #ffffff; position: relative; z-index: 5">
<div style="max-width: 1376px; margin: 0 auto; padding: 0 32px">
<div style="display: flex; align-items: center; gap: 14px; height: 76px">
<a href="Main.dc.html" aria-label="sofo home" style="display: flex; align-items: center; gap: 8px; flex: none">
<span style="width: 36px; height: 36px; border-radius: 10px; background: #ff5a1f; color: #ffffff; font-family: Nunito, sans-serif; font-weight: 900; font-size: 25px; display: flex; align-items: center; justify-content: center; line-height: 1">s</span>
<span style="font-family: Nunito, sans-serif; font-weight: 900; font-size: 27px; letter-spacing: -0.02em">sofo</span></a>
<a href="MegaMenu.dc.html" aria-expanded="${menuOpen}" style="flex: none; height: 50px; padding: 0 18px; border-radius: 14px; background: ${menuOpen ? '#111317' : '#ff5a1f'}; color: ${menuOpen ? '#ffffff' : '#111317'}; font-weight: 800; font-size: 15px; display: flex; align-items: center; gap: 9px">${icon(menuOpen ? 'x' : 'grid', 17, menuOpen ? '#ffffff' : '#111317', 2.3)}Catalogue</a>
<label style="flex: 1; display: flex; align-items: center; gap: 10px; height: 50px; border-radius: 14px; background: ${query ? '#ffffff' : '#f1f2f4'}; padding: 0 5px 0 16px; min-width: 0; box-shadow: inset 0 0 0 ${query ? '2px #111317' : '1px #e3e5e9'}">
${icon('search', 18, '#5c6476')}
<input aria-label="Search titles, people and services" value="${query}" placeholder="Search a title, actor or service" style="border: 0; background: transparent; font: inherit; font-size: 15px; font-weight: ${query ? 700 : 400}; color: #111317; outline: none; flex: 1; min-width: 0">
<span style="flex: none; font-size: 13px; font-weight: 700; border-radius: 10px; padding: 8px 11px; background: #ffffff; box-shadow: 0 0 0 1px #dfe1e6; display: flex; align-items: center; gap: 6px">Audio: <span lang="tr" style="color: #2563eb">dublaj</span>${icon('down', 13, '#111317')}</span>
<a href="Search.dc.html" aria-label="Search" style="flex: none; width: 40px; height: 40px; border-radius: 10px; background: #ff5a1f; display: flex; align-items: center; justify-content: center">${icon('search', 17, '#111317', 2.4)}</a>
</label>
${icons}
</div>
<nav aria-label="Main" style="display: flex; align-items: center; gap: 4px; height: 50px; border-top: 1px solid #eceef1; font-size: 14px; font-weight: 600">${nav}
<span style="flex: 1"></span><span style="font-size: 12px; color: #5c6476; margin-right: 4px">My services</span>${['netflix', 'disney'].map((k) => svc(k, 30, 9)).join('')}
</nav>
</div></header>`;
}
function footer() {
  const cols = [
    ['Browse', ['Movies', 'Series', 'Anime', 'Kids', 'Free to watch']],
    ['Languages', ['Türkçe dublaj', 'Türkçe altyazı', 'Original audio', 'Just dubbed']],
    ['Services', ['Netflix', 'Prime Video', 'Disney+', 'HBO Max', 'Crunchyroll']],
    ['Sofo', ['How it works', 'Telegram alerts', 'For streaming services', 'Privacy', 'Contact']],
  ];
  return `<footer class="dk" style="background: #0d0e11; color: #c7cad1">
<div style="max-width: 1376px; margin: 0 auto; padding: 40px 32px 24px">
<div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 24px; font-size: 14px">
<div style="grid-column: span 4; line-height: 1.55"><span style="font-family: Nunito, sans-serif; font-weight: 900; font-size: 28px; color: #ffffff">sofo</span><p style="margin: 8px 0 16px; max-width: 320px">Where to watch any movie or series — in your language. Legal services only; every title plays on the official service.</p>${btn('Turn on alerts', { ic: 'bell', h: 40, href: 'MyList.dc.html' })}</div>
${cols.map(([hh, ls]) => `<nav aria-label="${hh}" style="grid-column: span 2; display: flex; flex-direction: column; gap: 9px"><span lang="en" style="font-size: 12px; font-weight: 800; color: #ffffff; letter-spacing: 0.08em">${hh.toUpperCase()}</span>${ls.map((l) => `<a href="#"${l.startsWith('Türkçe') ? ' lang="tr"' : ''}>${l}</a>`).join('')}</nav>`).join('')}
</div>
<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 32px; padding-top: 18px; border-top: 1px solid #25262c; font-size: 13px">
<span style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap">Editions <span style="background: #ffffff; color: #0d0e11; border-radius: 8px; padding: 4px 10px; font-weight: 700">Türkiye</span>${['United States', 'France', 'Deutschland', 'España', 'Brasil'].map((x) => `<a href="Editions.dc.html" style="border: 1px solid #30323a; border-radius: 8px; padding: 3px 10px">${x}</a>`).join('')}</span>
<span>© 2026 sofo.tv · We never host video · Metadata &amp; images: TMDB</span>
</div></div></footer>`;
}
const TABS = [['Home', 'home', 'Main.dc.html'], ['Catalogue', 'grid', 'Catalogue-m.dc.html'], ['Search', 'search', 'Search-m.dc.html'], ['My list', 'bookmark', 'MyList-m.dc.html'], ['Alerts', 'bell', 'MyList-m.dc.html']];
function tabbar(active) {
  return `<nav aria-label="Tabs" style="position: sticky; bottom: 0; z-index: 20; margin-top: -84px; background: rgba(255,255,255,0.97); border-top: 1px solid #e3e5e9; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); padding: 8px 6px 18px; font-size: 11px; font-weight: 700; text-align: center">
${TABS.map(([l, ic, href]) => {
  const on = l === active;
  return `<a href="${href}"${on ? ' aria-current="page"' : ''} style="display: flex; flex-direction: column; align-items: center; gap: 4px; color: ${on ? '#111317' : '#5c6476'}"><span style="height: 30px; width: 52px; border-radius: 10px; background: ${on ? '#ff5a1f' : 'transparent'}; display: flex; align-items: center; justify-content: center">${icon(ic, 18, on ? '#111317' : '#5c6476')}</span>${l}</a>`;
}).join('')}</nav>`;
}
function mHeader({ back, title, search = true, query = '' } = {}) {
  if (back) {
    return `<header style="background: #ffffff; padding: 8px 10px; display: flex; align-items: center; gap: 6px; position: sticky; top: 0; z-index: 10; border-bottom: 1px solid #eceef1">
<a href="${back}" aria-label="Back" style="width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center">${icon('left', 20, '#111317', 2.2)}</a>
<span style="flex: 1; min-width: 0; font-size: 16px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${title ?? ''}</span>
<a href="Search-m.dc.html" aria-label="Search" style="width: 44px; height: 44px; border-radius: 12px; background: #f1f2f4; display: flex; align-items: center; justify-content: center">${icon('search', 18, '#111317')}</a>
<a href="#" aria-label="Share" style="width: 44px; height: 44px; border-radius: 12px; background: #f1f2f4; display: flex; align-items: center; justify-content: center">${icon('share', 18, '#111317')}</a>
</header>`;
  }
  return `<header style="background: #ffffff; padding: 10px 16px 12px">
<div style="display: flex; align-items: center; gap: 8px">
<a href="Main.dc.html" aria-label="sofo home" style="display: flex; align-items: center; gap: 7px; flex: 1">
<span style="width: 30px; height: 30px; border-radius: 8px; background: #ff5a1f; color: #ffffff; font-family: Nunito, sans-serif; font-weight: 900; font-size: 21px; display: flex; align-items: center; justify-content: center; line-height: 1">s</span>
<span style="font-family: Nunito, sans-serif; font-weight: 900; font-size: 23px; letter-spacing: -0.02em">sofo</span></a>
<a href="Editions-m.dc.html" style="height: 44px; padding: 0 12px; border-radius: 12px; background: #f1f2f4; display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700">${icon('pin', 14, '#b93a0c', 2.2)}TR · EN</a>
<a href="MyList-m.dc.html" aria-label="Alerts, 3 new" style="position: relative; width: 44px; height: 44px; border-radius: 12px; background: #f1f2f4; display: flex; align-items: center; justify-content: center">${icon('bell', 18, '#111317')}<span style="position: absolute; top: -3px; right: -3px; width: 18px; height: 18px; border-radius: 50%; background: #ff5a1f; font-size: 10px; font-weight: 800; display: flex; align-items: center; justify-content: center; border: 2px solid #ffffff">3</span></a>
</div>
${search ? `<label style="margin-top: 10px; display: flex; align-items: center; gap: 8px; height: 50px; border-radius: 14px; background: ${query ? '#ffffff' : '#f1f2f4'}; padding: 0 5px 0 14px; box-shadow: inset 0 0 0 ${query ? '2px #111317' : '1px #e3e5e9'}">
${icon('search', 18, '#5c6476')}
<input aria-label="Search" value="${query}" placeholder="Title, actor or service" style="border: 0; background: transparent; font: inherit; font-size: 16px; font-weight: ${query ? 700 : 400}; outline: none; flex: 1; min-width: 0">
<span style="flex: none; font-size: 12px; font-weight: 700; border-radius: 10px; padding: 9px 10px; background: #ffffff; box-shadow: 0 0 0 1px #dfe1e6" lang="tr">dublaj ▾</span>
</label>` : ''}
</header>`;
}

const HELMET = `<helmet>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&amp;family=Nunito:wght@900&amp;display=swap" rel="stylesheet">
<style>
body{margin:0;background:#eef0f3}
a{color:inherit;text-decoration:none}a:hover{color:#b93a0c}
.dk a:hover{color:#ff7a47}
.pc img{transition:transform .45s cubic-bezier(.22,1,.36,1)}.pc:hover img{transform:scale(1.05)}
.scr{scrollbar-width:none}.scr::-webkit-scrollbar{display:none}
details>summary{list-style:none;cursor:pointer}details>summary::-webkit-details-marker{display:none}
</style>
</helmet>`;

export function doc({ title, w, h: ht, body }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
${HELMET}
${body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${ht}}}'>
class Component extends DCLogic {
  renderVals() { return {}; }
}
</script>
</body>
</html>
`;
}
/** Desktop page: header + main + footer. */
export function desktop({ active, main, menuOpen, query, bg = '#eef0f3', overlay = '' }) {
  return `<div style="font-family: Manrope, system-ui, sans-serif; color: #111317; background: ${bg}; min-height: 100%; position: relative">
${header(active, { menuOpen, query })}
<main id="main-content" style="max-width: 1376px; margin: 0 auto; padding: 16px 32px 40px; display: flex; flex-direction: column; gap: 16px">
${main}
</main>
${footer()}
${overlay}
</div>`;
}
/** Mobile page (390 wide): header + main + tab bar. */
export function mobile({ tab = 'Home', main, back, title, search, query, foot = true, overlay = '', bar = true }) {
  return `<div style="width: 390px; font-family: Manrope, system-ui, sans-serif; color: #111317; background: #eef0f3; position: relative; min-height: 100%">
${mHeader({ back, title, search, query })}
<main id="main-content" style="padding: 10px 10px ${bar ? 100 : 20}px; display: flex; flex-direction: column; gap: 10px">
${main}
${foot ? `<footer class="dk" style="background: #0d0e11; color: #c7cad1; border-radius: 24px; padding: 18px; font-size: 13px; line-height: 1.5">
<span style="font-family: Nunito, sans-serif; font-weight: 900; font-size: 22px; color: #ffffff">sofo</span>
<p style="margin: 6px 0 12px">Legal services only. We never host video.</p>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 12px"><a href="#">Movies</a><a href="#">Netflix</a><a href="#">Series</a><a href="#">Disney+</a><a href="#" lang="tr">Türkçe dublaj</a><a href="#">How it works</a><a href="#">Anime</a><a href="#">Privacy</a></div>
</footer>` : ''}
</main>
${bar ? tabbar(tab) : ''}
${overlay}
</div>`;
}
