/**
 * The Seed Company — region engine.
 *
 * Liquid can't read localStorage, so cached pages never know the region on the
 * server. This saves the visitor's region in localStorage, reflects it to
 * `<html data-seed-region>`, fires a `seed:region:change` event, writes it to a
 * cart attribute, and updates region-aware sections (show/hide + "sow now"
 * badge) on load and on change. No framework dependency, so it stays robust
 * across Horizon updates and works for all four regions.
 *
 * DOM contracts used by sections (built in later phases):
 *   - Region control:     <button data-seed-region="highveld" data-seed-region-label="Highveld" aria-pressed="false">
 *   - Container toggle:    <input type="checkbox" data-seed-container>
 *   - Postcode lookup:     <input data-seed-postal> (+ optional <button data-seed-postal-submit>)
 *   - Region-aware item:   <article data-seed-region-aware
 *                             data-months-western-cape="8,9,10,11,12,1,2,3,4"
 *                             data-months-highveld="…" data-months-kzn-coast-lowveld="…"
 *                             data-months-container-balcony="…">
 *                           Add data-seed-region-filter to hide the item when it is
 *                           not in season for the saved region.
 *   - "Sow now" badge:     [data-seed-sow-badge] inside a region-aware item.
 *   - Region name echo:    [data-seed-region-name]
 *   - Current month echo:  [data-seed-month-name]
 *   - Newsletter tag field:[data-seed-region-tag] → value becomes "region-<handle>"
 */

const STORAGE_KEY = 'seed:region';
const CONTAINER_KEY = 'seed:container';
const TZ = 'Africa/Johannesburg';
const CHANGE_EVENT = 'seed:region:change';

/** Built-in display names; a control's data-seed-region-label overrides these. */
const REGION_NAMES = {
  'western-cape': 'Western Cape',
  'highveld': 'Highveld',
  'kzn-coast-lowveld': 'KZN Coast & Lowveld',
  'container-balcony': 'Container & balcony',
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

let postalRanges = null;

/* --------------------------------------------------------------- storage */

function getRegion() {
  try {
    return localStorage.getItem(STORAGE_KEY) || '';
  } catch (e) {
    return '';
  }
}

function getContainer() {
  try {
    return localStorage.getItem(CONTAINER_KEY) === '1';
  } catch (e) {
    return false;
  }
}

function storeRegion(handle) {
  try {
    if (handle) localStorage.setItem(STORAGE_KEY, handle);
    else localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    /* storage blocked — in-memory for this page only */
  }
}

/* ------------------------------------------------------------------ time */

function currentMonth() {
  try {
    const m = new Intl.DateTimeFormat('en-ZA', { timeZone: TZ, month: 'numeric' }).format(new Date());
    return Number(m);
  } catch (e) {
    return new Date().getMonth() + 1;
  }
}

function regionName(handle) {
  const control = document.querySelector(`[data-seed-region="${handle}"][data-seed-region-label]`);
  if (control) return control.getAttribute('data-seed-region-label');
  return REGION_NAMES[handle] || '';
}

function monthsFor(el, handle) {
  const raw = el.getAttribute(`data-months-${handle}`);
  if (!raw) return [];
  return raw
    .split(',')
    .map((n) => Number(n.trim()))
    .filter((n) => n >= 1 && n <= 12);
}

/* -------------------------------------------------------- region-aware DOM */

function applyRegionAware(root = document) {
  const handle = getRegion();
  const month = currentMonth();
  const items = root.querySelectorAll('[data-seed-region-aware]');

  items.forEach((el) => {
    const months = handle ? monthsFor(el, handle) : [];
    const inSeason = handle ? months.includes(month) : false;

    // Hide out-of-season items only where the section opted into filtering.
    if (el.hasAttribute('data-seed-region-filter')) {
      el.hidden = handle ? !inSeason : false;
    }

    el.classList.toggle('is-sow-now', inSeason);

    el.querySelectorAll('[data-seed-sow-badge]').forEach((badge) => {
      badge.hidden = !inSeason;
    });
  });
}

function updateEchoes() {
  const handle = getRegion();
  const name = regionName(handle);

  document.querySelectorAll('[data-seed-region-name]').forEach((el) => {
    el.textContent = name;
  });

  const monthName = MONTHS[currentMonth() - 1];
  document.querySelectorAll('[data-seed-month-name]').forEach((el) => {
    el.textContent = monthName;
  });

  document.querySelectorAll('[data-seed-region-tag]').forEach((el) => {
    if ('value' in el) el.value = handle ? `region-${handle}` : '';
  });

  // Reflect pressed state on every region control.
  document.querySelectorAll('[data-seed-region]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.getAttribute('data-seed-region') === handle));
  });
}

/* -------------------------------------------------------------- cart sync */

async function syncCartAttribute(handle) {
  const base = (window.Theme && window.Theme.routes && window.Theme.routes.cart_update_url) || '/cart/update';
  try {
    await fetch(`${base}.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ attributes: { Region: regionName(handle) || handle } }),
    });
  } catch (e) {
    /* best effort — a failed cart sync must never block the UI */
  }
}

/* ---------------------------------------------------------------- postal */

async function loadPostalRanges() {
  if (postalRanges) return postalRanges;
  const url = window.SEED_REGION_POSTAL_URL;
  if (!url) return (postalRanges = []);
  try {
    const res = await fetch(url);
    const data = await res.json();
    postalRanges = data;
  } catch (e) {
    postalRanges = { regions: [], fallback: '' };
  }
  return postalRanges;
}

async function postalToRegion(code) {
  const n = Number(String(code).trim().slice(0, 4));
  if (!n) return '';
  const map = await loadPostalRanges();
  for (const region of map.regions || []) {
    for (const [min, max] of region.ranges || []) {
      if (n >= min && n <= max) return region.handle;
    }
  }
  return map.fallback || '';
}

/* --------------------------------------------------------------- public */

function setRegion(handle, { persist = true, syncCart = true } = {}) {
  if (persist) storeRegion(handle);
  if (handle) document.documentElement.setAttribute('data-seed-region', handle);
  else document.documentElement.removeAttribute('data-seed-region');

  applyRegionAware(document);
  updateEchoes();

  document.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { region: handle } }));
  if (syncCart && handle) syncCartAttribute(handle);
}

function setContainer(on) {
  try {
    localStorage.setItem(CONTAINER_KEY, on ? '1' : '0');
  } catch (e) {
    /* ignore */
  }
  document.documentElement.toggleAttribute('data-seed-container', !!on);
}

/* ----------------------------------------------------------------- bind */

function bindControls(root = document) {
  root.querySelectorAll('[data-seed-region]').forEach((btn) => {
    if (btn.dataset.seedBound) return;
    btn.dataset.seedBound = '1';
    btn.addEventListener('click', () => setRegion(btn.getAttribute('data-seed-region')));
  });

  root.querySelectorAll('[data-seed-container]').forEach((box) => {
    if (box.dataset.seedBound) return;
    box.dataset.seedBound = '1';
    box.addEventListener('change', () => setContainer(box.checked));
  });

  root.querySelectorAll('[data-seed-postal]').forEach((input) => {
    if (input.dataset.seedBound) return;
    input.dataset.seedBound = '1';
    const submit = async () => {
      const handle = await postalToRegion(input.value);
      if (handle) setRegion(handle);
    };
    const trigger = input.hasAttribute('data-seed-postal-submit-id')
      ? document.getElementById(input.getAttribute('data-seed-postal-submit-id'))
      : input.closest('form')?.querySelector('[data-seed-postal-submit]');
    if (trigger) {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        submit();
      });
    } else {
      input.addEventListener('change', submit);
    }
  });
}

/* ------------------------------------------------------------------ init */

function refresh(root = document) {
  bindControls(root);
  applyRegionAware(root);
  updateEchoes();
}

function init() {
  const saved = getRegion();
  if (saved) document.documentElement.setAttribute('data-seed-region', saved);
  if (getContainer()) document.documentElement.toggleAttribute('data-seed-container', true);
  refresh(document);

  // Re-bind sections re-rendered by the theme editor.
  document.addEventListener('shopify:section:load', (e) => refresh(e.target || document));
}

window.SeedRegion = {
  get: getRegion,
  set: setRegion,
  setContainer,
  getContainer,
  month: currentMonth,
  monthName: (n) => MONTHS[(n || currentMonth()) - 1],
  regionName,
  postalToRegion,
  refresh,
  REGION_NAMES,
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
