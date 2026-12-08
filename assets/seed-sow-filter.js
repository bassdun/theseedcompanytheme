/**
 * The Seed Company — sow-now / collection grid filters.
 *
 * Client-side category + "show only" sidebar. Used by two sections:
 *   - sections/sow-now-grid.liquid (browser mode) — the What-to-sow-now page.
 *   - sections/collection-browser.liquid — every collection page.
 *
 * It layers over assets/region.js: region.js owns each card's `hidden` state
 * (region-aware, out-of-season cards) and sets `.is-sow-now` on in-season cards,
 * this controller owns a `.seed-is-filtered` class, and the live count + empty
 * state reflect both. On a region landing page the in-season set is server-
 * rendered and never region-hidden, so only the sidebar filters apply.
 *
 * DOM contract (set by the section):
 *   [data-seed-sow-filter-root]   wrapper; data-month-name fallback for the count.
 *                                 Optional data-count-noun / data-count-noun-singular
 *                                 switch the status line to a plain "<n> products"
 *                                 form (collection pages) instead of the sow-now
 *                                 "<n> packets to sow in <month>." form.
 *   [data-seed-cat="all|vegetable|herb|flower"]   category chips (single-select)
 *   [data-seed-toggle="beginner|container|sownow"] show-only chips (multi). The
 *                                 sownow toggle keeps only cards region.js has
 *                                 marked .is-sow-now for the saved region + month.
 *   [data-seed-sow-cards]         grid; [data-seed-sow-card] each card with
 *                                 data-category / data-beginner / data-container
 *   [data-seed-sow-status]        live count line (owned here)
 *   [data-seed-sow-empty]         no-results block
 *   [data-seed-sow-clear]         reset button inside the empty block
 */
(function () {
  'use strict';

  function monthName(root) {
    if (window.SeedRegion && typeof window.SeedRegion.monthName === 'function') {
      try {
        return window.SeedRegion.monthName();
      } catch (e) {
        /* fall through to the server-rendered month */
      }
    }
    return root.getAttribute('data-month-name') || '';
  }

  function matches(card, state) {
    if (state.cat !== 'all' && (card.getAttribute('data-category') || '') !== state.cat) {
      return false;
    }
    if (state.beginner && card.getAttribute('data-beginner') !== 'true') return false;
    if (state.container && card.getAttribute('data-container') !== 'true') return false;
    // sownow reads region.js's in-season flag (set only when a region is chosen).
    if (state.sownow && !card.classList.contains('is-sow-now')) return false;
    return true;
  }

  function Controller(root) {
    this.root = root;
    this.cards = Array.prototype.slice.call(root.querySelectorAll('[data-seed-sow-card]'));
    this.grid = root.querySelector('[data-seed-sow-cards]');
    this.status = root.querySelector('[data-seed-sow-status]');
    this.empty = root.querySelector('[data-seed-sow-empty]');
    this.catBtns = Array.prototype.slice.call(root.querySelectorAll('[data-seed-cat]'));
    this.toggleBtns = Array.prototype.slice.call(root.querySelectorAll('[data-seed-toggle]'));
    this.state = { cat: 'all', beginner: false, container: false, sownow: false };
    this.bind();
    this.apply();
    // region.js sets card.hidden / .is-sow-now during its own load pass; recount next frame.
    var self = this;
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(function () { self.apply(); });
    }
  }

  Controller.prototype.bind = function () {
    var self = this;

    this.catBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        self.state.cat = btn.getAttribute('data-seed-cat') || 'all';
        self.apply();
      });
    });

    this.toggleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-seed-toggle');
        self.state[key] = !self.state[key];
        self.apply();
      });
    });

    var clear = this.root.querySelector('[data-seed-sow-clear]');
    if (clear) {
      clear.addEventListener('click', function () {
        self.state = { cat: 'all', beginner: false, container: false, sownow: false };
        self.apply();
      });
    }

    // The saved region changing re-hides cards / re-flags .is-sow-now in region.js; recount after.
    document.addEventListener('seed:region:change', function () {
      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(function () { self.apply(); });
      } else {
        self.apply();
      }
    });
  };

  Controller.prototype.apply = function () {
    var state = this.state;
    var visible = 0;

    this.cards.forEach(function (card) {
      var filterOk = matches(card, state);
      card.classList.toggle('seed-is-filtered', !filterOk);
      // card.hidden is region.js's out-of-season flag; honour it in the count.
      if (filterOk && !card.hidden) visible += 1;
    });

    this.catBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String((btn.getAttribute('data-seed-cat') || 'all') === state.cat));
    });
    this.toggleBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(!!state[btn.getAttribute('data-seed-toggle')]));
    });

    if (this.status) {
      var noun = this.root.getAttribute('data-count-noun');
      if (noun) {
        var singular = this.root.getAttribute('data-count-noun-singular') || noun;
        this.status.textContent = visible + ' ' + (visible === 1 ? singular : noun);
      } else {
        var mn = monthName(this.root);
        var word = visible === 1 ? ' packet' : ' packets';
        this.status.textContent = visible + word + (mn ? ' to sow in ' + mn + '.' : ' to sow this month.');
      }
    }
    if (this.empty) this.empty.hidden = visible !== 0;
    if (this.grid) this.grid.hidden = visible === 0;
  };

  function init(root) {
    (root || document).querySelectorAll('[data-seed-sow-filter-root]').forEach(function (el) {
      if (el.dataset.seedSowBound) return;
      el.dataset.seedSowBound = '1';
      new Controller(el);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(document); }, { once: true });
  } else {
    init(document);
  }
  document.addEventListener('shopify:section:load', function (e) { init(e.target || document); });
})();
