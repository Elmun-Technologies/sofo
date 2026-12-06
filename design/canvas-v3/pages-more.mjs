import * as BR from './pages-browse.mjs';
import * as DS from './pages-ds.mjs';
import * as ST from './pages-states.mjs';
const V = await import('./pages-variants.mjs').catch((e) => (e.code === 'ERR_MODULE_NOT_FOUND' ? {} : Promise.reject(e)));
const L = await import('./pages-live.mjs').catch((e) => (e.code === 'ERR_MODULE_NOT_FOUND' ? {} : Promise.reject(e)));
const ME = await import('./pages-me.mjs').catch((e) => (e.code === 'ERR_MODULE_NOT_FOUND' ? {} : Promise.reject(e)));
export function groups({ D, Mo, F, rows }) {
  const g = [
    { id: 'browse', name: 'Catalogue & search', rows: rows(
      { title: 'Catalogue (movies / series / anime / free)', boards: [D('Catalog.dc.html', 'Catalogue — desktop', BR.catalogD), Mo('Catalog-m.dc.html', 'Catalogue — mobile', BR.catalogM), F('Catalog-filters-m.dc.html', 'Catalogue — mobile filter sheet', 390, 844, BR.catalogFiltersM)] },
      { title: 'Catalogue menu', boards: [F('MegaMenu.dc.html', 'Catalogue mega-menu — desktop', 1440, 900, BR.megaMenuD), Mo('Catalogue-m.dc.html', 'Catalogue tab — mobile', BR.catalogueTabM)] },
      { title: 'Search (noindex)', boards: [D('Search.dc.html', 'Search results — desktop', BR.searchD), Mo('Search-m.dc.html', 'Search results — mobile', BR.searchM), F('Search-suggest.dc.html', 'Search suggestions — desktop', 1440, 900, BR.searchSuggestD)] },
      { title: 'No results', boards: [D('Search-empty.dc.html', 'No results — desktop', BR.searchEmptyD), Mo('Search-empty-m.dc.html', 'No results — mobile', BR.searchEmptyM)] },
    ) },
  ];
  g.unshift({ id: 'ds', name: 'Design system', rows: rows({ title: 'Design system v3 — tokens & components', boards: [D('DesignSystem.dc.html', 'Design system v3', DS.designSystemD)] }) });
  g.push({ id: 'states', name: 'States, dialogs & flows', rows: rows(
    { title: 'Title states (short answer)', boards: [D('Title-states.dc.html', 'Title hero states — desktop', ST.titleStatesD), Mo('Title-states-m.dc.html', 'Short answer states — mobile', ST.titleStatesM)] },
    { title: 'Something wrong? (report)', boards: [F('Report.dc.html', 'Report dialog — desktop', 1440, 900, ST.reportD), F('Report-m.dc.html', 'Report sheet — mobile', 390, 844, ST.reportM)] },
    { title: 'Alerts flow (Telegram)', boards: [F('Alert-1-m.dc.html', 'Alerts 1 · choose', 390, 844, ST.alertStep1), F('Alert-2-m.dc.html', 'Alerts 2 · connect', 390, 844, ST.alertStep2), F('Alert-3-m.dc.html', 'Alerts 3 · done', 390, 844, ST.alertStep3), F('Request-sent-m.dc.html', 'Title request sent', 390, 844, ST.requestSentM)] },
    { title: 'Onboarding — other steps', boards: [F('Onboarding-3.dc.html', 'Onboarding step 3 — desktop', 1440, 900, ST.onboarding3D), F('Onboarding-1-m.dc.html', 'Onboarding step 1 — mobile', 390, 844, ST.onboarding1M)] },
  ) });
  if (V.groups) g.push(...V.groups({ D, Mo, F, rows }));
  if (L.groups) g.push(...L.groups({ D, Mo, F, rows }));
  if (ME.groups) g.push(...ME.groups({ D, Mo, F, rows }));
  return g;
}
