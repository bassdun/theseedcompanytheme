/**
 * The Seed Company — product buy-box enhancements (kit + packet).
 *
 * Plain, framework-light vanilla JS in the same spirit as region.js. Everything
 * here is a progressive enhancement over markup that already works without it:
 *
 *   - Gallery:    clicking a thumbnail swaps the main image.
 *                 ([data-seed-gallery] / [data-seed-gallery-thumb] / [data-seed-gallery-main])
 *   - Gift note:  a "Gift note" textarea only carries its name when it has
 *                 content, so an empty note never attaches to the line item.
 *                 ([data-seed-gift-note])
 *   - Sticky bar: on narrow viewports a fixed add-to-cart bar appears once the
 *                 real buy button scrolls out of view; its button forwards the
 *                 click to Horizon's real add-to-cart button, matched by the
 *                 data-testid named in [data-seed-buybar-target], within the
 *                 nearest [data-seed-buybox] scope.
 *                 ([data-seed-buybar] / [data-seed-buybar-add] /
 *                  [data-seed-buybar-watch])
 *
 * Idempotent and safe to run again on shopify:section:load.
 */

const MOBILE_QUERY = '(max-width: 749.98px)';

function initGallery(root) {
  root.querySelectorAll('[data-seed-gallery]').forEach((gallery) => {
    if (gallery.dataset.seedBound) return;
    gallery.dataset.seedBound = '1';

    const main = gallery.querySelector('[data-seed-gallery-main]');
    const thumbs = gallery.querySelectorAll('[data-seed-gallery-thumb]');
    if (!main || thumbs.length === 0) return;

    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const full = thumb.getAttribute('data-full');
        if (!full) return;
        main.removeAttribute('srcset');
        main.src = full;
        const inner = thumb.querySelector('img');
        if (inner && inner.alt) main.alt = inner.alt;
        thumbs.forEach((t) => t.classList.toggle('is-active', t === thumb));
      });
    });
  });
}

function initGiftNote(root) {
  root.querySelectorAll('[data-seed-gift-note]').forEach((field) => {
    if (field.dataset.seedBound) return;
    field.dataset.seedBound = '1';

    const sync = () => {
      if (field.value.trim()) field.setAttribute('name', 'properties[Gift note]');
      else field.removeAttribute('name');
    };
    field.addEventListener('input', sync);
    sync();
  });
}

function initBuyBar(root) {
  root.querySelectorAll('[data-seed-buybar]').forEach((bar) => {
    if (bar.dataset.seedBound) return;
    bar.dataset.seedBound = '1';

    const scope = bar.closest('[data-seed-buybox]') || document;
    const targetId = bar.getAttribute('data-seed-buybar-target');
    const realButton = targetId ? scope.querySelector(`[data-testid="${targetId}"]`) : null;
    const stickyButton = bar.querySelector('[data-seed-buybar-add]');
    const anchor = scope.querySelector('[data-seed-buybar-watch]');
    const mq = window.matchMedia(MOBILE_QUERY);

    if (stickyButton && realButton) {
      stickyButton.addEventListener('click', () => {
        if (realButton.disabled) return;
        realButton.click();
      });
    }

    let visibleInView = true;
    const apply = () => {
      bar.hidden = !(mq.matches && !visibleInView);
    };

    if (anchor && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) visibleInView = entry.isIntersecting;
          apply();
        },
        { rootMargin: '0px 0px -40% 0px' }
      );
      observer.observe(anchor);
    } else {
      // No anchor to watch — just mirror the viewport.
      visibleInView = false;
    }

    mq.addEventListener('change', apply);
    apply();
  });
}

function init(root = document) {
  initGallery(root);
  initGiftNote(root);
  initBuyBar(root);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
} else {
  init(document);
}

document.addEventListener('shopify:section:load', (event) => init(event.target || document));
