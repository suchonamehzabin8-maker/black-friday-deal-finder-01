// The deal finder: hash routes, search, filters, sort and saved deals.
//
//   #/              the board, with search and filters
//   #/deal/<id>     one deal, with its verdict and the facts behind it
//
// Saved deals live in localStorage when the browser allows it and fall back
// to memory otherwise. window.__shotReady is false while a page renders and
// true once it is on screen, so a screenshot script knows when to capture.

import { deals, categories, stores } from './data.js';
import { listPage, dealPage, missingPage, percentOff, saving } from './views.js';

const app = document.getElementById('app');
const CYBER_MONDAY_END = Date.parse('2026-12-01T08:00:00Z');

let saved = new Set();
try {
  saved = new Set(JSON.parse(localStorage.getItem('bf-deals-saved') || '[]'));
} catch {
  saved = new Set();
}

function persistSaved() {
  try {
    localStorage.setItem('bf-deals-saved', JSON.stringify([...saved]));
  } catch {
    // Private mode or a host that blocks storage: memory still holds them.
  }
}

const state = {
  query: '',
  category: 'All categories',
  store: 'All stores',
  minOff: 0,
  sort: 'discount',
  savedOnly: false,
  saved,
  allCategories: categories,
  allStores: stores,
};

function filtered() {
  const q = state.query.trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
      (state.category === 'All categories' || d.category === state.category) &&
      (state.store === 'All stores' || d.store === state.store) &&
      percentOff(d) >= state.minOff &&
      (!state.savedOnly || saved.has(d.id)),
  );
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a),
    saving: (a, b) => saving(b) - saving(a),
    price: (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
  }[state.sort];
  return [...shown].sort(by);
}

function stats() {
  const totalSaving = deals.reduce((sum, d) => sum + saving(d), 0);
  const avgOff = Math.round(deals.reduce((sum, d) => sum + percentOff(d), 0) / deals.length);
  return { count: deals.length, stores: stores.length, avgOff, totalSaving };
}

function tickCountdown() {
  const el = document.getElementById('countdown');
  if (!el) return;
  const left = CYBER_MONDAY_END - Date.now();
  if (left <= 0) {
    el.textContent = 'Cyber Monday is over — prices may have changed.';
    return;
  }
  const days = Math.floor(left / 86400000);
  const hours = Math.floor((left % 86400000) / 3600000);
  const mins = Math.floor((left % 3600000) / 60000);
  const secs = Math.floor((left % 60000) / 1000);
  el.textContent = `Cyber Monday ends in ${days}d ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

function wireList() {
  const q = document.getElementById('q');
  const rerender = () => render(false);
  q.addEventListener('input', () => {
    state.query = q.value;
    rerender();
    const again = document.getElementById('q');
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  document.getElementById('category').addEventListener('change', (e) => {
    state.category = e.target.value;
    rerender();
  });
  document.getElementById('store').addEventListener('change', (e) => {
    state.store = e.target.value;
    rerender();
  });
  document.getElementById('minoff').addEventListener('change', (e) => {
    state.minOff = Number(e.target.value);
    rerender();
  });
  document.getElementById('sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    rerender();
  });
  document.getElementById('savedOnly').addEventListener('change', (e) => {
    state.savedOnly = e.target.checked;
    rerender();
  });
}

function render(resetScroll = true) {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | FridayFind`;
    app.innerHTML = found
      ? dealPage(
          found,
          saved,
          deals.filter((d) => d.category === found.category && d.id !== found.id).slice(0, 3),
        )
      : missingPage();
  } else {
    // A filtered board can be linked to, e.g. #/?category=Audio&store=Target
    const params = new URLSearchParams((location.hash.split('?')[1] || '').replace(/\/$/, ''));
    const cat = params.get('category');
    const store = params.get('store');
    if (cat && categories.includes(cat)) state.category = cat;
    if (store && stores.includes(store)) state.store = store;
    document.title = 'FridayFind — Black Friday deals, checked today';
    app.innerHTML = listPage(state, filtered(), stats());
    wireList();
    tickCountdown();
  }
  if (resetScroll) window.scrollTo(0, 0);
  window.__shotReady = true;
}

app.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-save]');
  if (!btn) return;
  const id = btn.dataset.save;
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  persistSaved();
  render(false);
});

window.addEventListener('hashchange', () => render());
setInterval(tickCountdown, 1000);
render();
