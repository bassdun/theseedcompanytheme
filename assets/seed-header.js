/**
 * The Seed Company — header interactions.
 *
 * Opens/closes our native <dialog>s (the region sheet and the mobile nav
 * menu) through declarative hooks, and toggles a sticky-header shadow.
 * No framework dependency. Horizon's own cart drawer and search modal are
 * opened by their `on:click="#cart-drawer/toggle"` /
 * `on:click="#search-modal/showDialog"` hooks, not by this file.
 *
 * Markup contracts:
 *   - [data-seed-open="<dialogId>"]  opens that <dialog> (showModal)
 *   - [data-seed-close]              closes the <dialog> it sits inside
 *   - <dialog data-seed-dialog>      closes when its backdrop is clicked
 *   - [data-seed-sticky]             gets `.is-stuck` once the page scrolls
 *
 * Loaded as a module (dedupes by URL) from sections/header.liquid.
 */

if (!window.__seedHeaderInit) {
  window.__seedHeaderInit = true;

  const dialogById = (id) => {
    const el = document.getElementById(id);
    return el instanceof HTMLDialogElement ? el : null;
  };

  const openDialog = (id) => {
    const d = dialogById(id);
    if (!d) return;
    if (typeof d.showModal === 'function') {
      if (!d.open) d.showModal();
    } else {
      d.setAttribute('open', '');
    }
  };

  const closeDialog = (d) => {
    if (!d) return;
    if (typeof d.close === 'function' && d.open) d.close();
    else d.removeAttribute('open');
  };

  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-seed-open]');
    if (opener) {
      event.preventDefault();
      openDialog(opener.getAttribute('data-seed-open'));
      return;
    }
    const closer = event.target.closest('[data-seed-close]');
    if (closer) {
      event.preventDefault();
      closeDialog(closer.closest('dialog'));
      return;
    }
    // Native <dialog> backdrop clicks land on the dialog element itself.
    if (event.target instanceof HTMLDialogElement && event.target.hasAttribute('data-seed-dialog')) {
      closeDialog(event.target);
    }
  });

  const initSticky = () => {
    const header = document.querySelector('[data-seed-sticky]');
    if (!header) return;
    const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  };

  /**
   * Desktop image mega-menu. Mouse reveal is pure CSS (:hover); this keeps
   * `aria-expanded` in sync and adds keyboard support: the panel opens while
   * focus is inside the item, closes when focus leaves, and Escape closes it
   * and returns focus to the trigger (a one-shot `escaped` flag stops the
   * refocus from immediately re-opening it).
   */
  const initMega = () => {
    document.querySelectorAll('[data-seed-mega]').forEach((item) => {
      const trigger = item.querySelector('.seed-nav__link');
      if (!trigger) return;
      let escaped = false;
      const open = () => {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      };
      const close = () => {
        item.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      };
      item.addEventListener('focusin', () => {
        if (escaped) { escaped = false; return; }
        open();
      });
      item.addEventListener('focusout', (event) => {
        if (!item.contains(event.relatedTarget)) close();
      });
      item.addEventListener('pointerenter', open);
      item.addEventListener('pointerleave', () => {
        if (!item.contains(document.activeElement)) close();
      });
      item.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && item.classList.contains('is-open')) {
          escaped = true;
          close();
          trigger.focus();
        }
      });
    });
  };

  const init = () => {
    initSticky();
    initMega();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
}
