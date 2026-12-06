import * as TT from './pages-title.mjs';
const M = await import('./pages-more.mjs').catch(() => ({}));
const D = (file, title, render) => ({ file, title, w: 1440, render });
const Mo = (file, title, render) => ({ file, title, w: 390, render });
const F = (file, title, w, h, render) => ({ file, title, w, h, fixed: true, render });
const rows = (...r) => r.filter((x) => x.boards.every((b) => b.render));
export const GROUPS = [
  { id: 'title', name: 'Title pages', rows: rows(
    { title: 'Film', boards: [D('Title-film.dc.html', 'Film — desktop', TT.filmD), Mo('Title-film-m.dc.html', 'Film — mobile', TT.filmM)] },
    { title: 'Series', boards: [D('Title-series.dc.html', 'Series — desktop', TT.seriesD), Mo('Title-series-m.dc.html', 'Series — mobile', TT.seriesM)] },
    { title: 'Season (noindex)', boards: [D('Title-season.dc.html', 'Season — desktop', TT.seasonD), Mo('Title-season-m.dc.html', 'Season — mobile', TT.seasonM)] },
  ) },
  ...(M.groups ? M.groups({ D, Mo, F, rows }) : []),
];
