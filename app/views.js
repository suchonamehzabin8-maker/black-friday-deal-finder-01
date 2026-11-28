// HTML for every page, built from the deal data. Every value is escaped
// before it goes into the page, and every price is shown with its usual price
// so a shopper can see the cut at a glance.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export function verdict(d) {
  const p = percentOff(d);
  if (p >= 40) return { label: 'Real deal', cls: 'real', text: `${p}% off — a deep cut, well below the usual price.` };
  if (p >= 25) return { label: 'Strong deal', cls: 'strong', text: `${p}% off — a solid saving on the usual price.` };
  if (p >= 15) return { label: 'Decent saving', cls: 'decent', text: `${p}% off — worth it if you were buying anyway.` };
  return { label: 'Small cut', cls: 'small', text: `${p}% off — a modest cut; check the price again before you buy.` };
}

export const when = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export const saving = (d) => d.was - d.price;

function heart(d, saved) {
  return `<button class="heart ${saved ? 'saved' : ''}" data-save="${escape(d.id)}" aria-label="${saved ? 'Remove from saved deals' : 'Save this deal'}" title="${saved ? 'Saved — click to remove' : 'Save this deal'}">${saved ? '♥' : '♡'}</button>`;
}

export function card(d, saved) {
  const v = verdict(d);
  return `<article class="card">
  <div class="card-top"><span class="badge ${v.cls}">${v.label}</span>${heart(d, saved)}</div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price">${usd(d.price)}${d.perMonth ? '<span class="per">/mo</span>' : ''} <s>${usd(d.was)}${d.perMonth ? '/mo' : ''}</s></p>
  <p class="off">${percentOff(d)}% off · you save ${usd(saving(d))}${d.perMonth ? '/mo' : ''}</p>
  <p class="note">${escape(d.note)}</p>
  <p class="card-links"><a class="btn" href="#/deal/${encodeURIComponent(d.id)}">Details</a> <a class="btn ghost" href="${escape(d.url)}" rel="noopener" target="_blank">At ${escape(d.store)} ↗</a></p>
</article>`;
}

export function listPage(state, shown, stats) {
  const { query, category, store, minOff, sort, savedOnly } = state;
  const catOptions = ['All categories', ...state.allCategories]
    .map((c) => `<option value="${escape(c)}" ${c === category ? 'selected' : ''}>${escape(c)}</option>`)
    .join('');
  const storeOptions = ['All stores', ...state.allStores]
    .map((s) => `<option value="${escape(s)}" ${s === store ? 'selected' : ''}>${escape(s)}</option>`)
    .join('');
  const sortOptions = [
    ['discount', 'Biggest discount'],
    ['saving', 'Biggest saving'],
    ['price', 'Lowest price'],
    ['price-desc', 'Highest price'],
  ]
    .map(([v, label]) => `<option value="${v}" ${v === sort ? 'selected' : ''}>${label}</option>`)
    .join('');
  return `<section class="hero">
  <h1>Black Friday deals, checked today</h1>
  <p class="lede">${stats.count} real deals from ${stats.stores} stores, each with its sale price, usual price and the time it was checked. Average cut ${stats.avgOff}% — ${usd(stats.totalSaving)} of savings on this page.</p>
  <p class="countdown" id="countdown">Cyber Monday ends in …</p>
</section>
<section class="filters" aria-label="Search and filters">
  <label class="search">Search <input type="search" id="q" value="${escape(query)}" placeholder="AirPods, TV, Dyson…"></label>
  <label>Category <select id="category">${catOptions}</select></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Min. discount <select id="minoff">
    ${[0, 25, 40, 50].map((n) => `<option value="${n}" ${n === minOff ? 'selected' : ''}>${n === 0 ? 'Any' : n + '% off or more'}</option>`).join('')}
  </select></label>
  <label>Sort <select id="sort">${sortOptions}</select></label>
  <label class="saved-toggle"><input type="checkbox" id="savedOnly" ${savedOnly ? 'checked' : ''}> Saved only</label>
</section>
<p class="result-count">${shown.length} deal${shown.length === 1 ? '' : 's'} shown</p>
<div class="grid">${shown.map((d) => card(d, state.saved.has(d.id))).join('') || '<p class="empty">No deal matches those filters. Loosen one and try again.</p>'}</div>`;
}

export function dealPage(d, savedSet, related) {
  const v = verdict(d);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="detail-head">
    <div>
      <span class="badge ${v.cls}">${v.label}</span>
      <h1>${escape(d.title)}</h1>
      <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
    </div>
    ${heart(d, savedSet.has(d.id))}
  </div>
  <p class="big-price">${usd(d.price)}${d.perMonth ? '<span class="per">/mo</span>' : ''} <s>${usd(d.was)}${d.perMonth ? '/mo' : ''}</s> <span class="off-big">${percentOff(d)}% off</span></p>
  <p class="saving-line">You save ${usd(saving(d))}${d.perMonth ? ' every month' : ''} against the usual price.</p>
  <h2>Is it really a deal?</h2>
  <p>${v.text} ${escape(d.note)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}${d.perMonth ? ' per month' : ''}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}${d.perMonth ? ' per month' : ''}</dd>
    <dt>Checked</dt><dd>${when(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn big" href="${escape(d.url)}" rel="noopener" target="_blank">Find it at ${escape(d.store)} ↗</a></p>
  ${related.length ? `<h2>More in ${escape(d.category)}</h2><div class="grid">${related.map((r) => card(r, savedSet.has(r.id))).join('')}</div>` : ''}
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at that address. <a href="#/">See all deals</a>.</p>`;
}
