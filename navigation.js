const header = document.querySelector('.site-header');
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-navigation, .catalog-header-nav');
const subnav = navigation.querySelector('.site-subnav');
const subnavToggle = subnav?.querySelector('summary');

function setMenu(open) {
  menu?.setAttribute('aria-expanded', String(open));
  if (!open && subnav) subnav.open = false;
}

menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', event => {
  if (subnav?.open && !subnav.contains(event.target)) subnav.open = false;
});
navigation.addEventListener('focusout', event => {
  if (subnav?.open && event.relatedTarget && !subnav.contains(event.relatedTarget)) {
    subnav.open = false;
  }
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;

  if (subnav?.open) {
    subnav.open = false;
    subnavToggle.focus();
  } else if (menu?.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});


function updateHeaderHeight() {
  header?.classList.toggle('is-scrolled', window.scrollY > 56);
}

window.addEventListener('scroll', updateHeaderHeight, { passive: true });
window.addEventListener('pageshow', updateHeaderHeight);
updateHeaderHeight();

function showBrowserDataNotice(privacyUrl) {
  const storageKey = 'neo-browser-data-notice-dismissed';
  try {
    if (localStorage.getItem(storageKey) === '1') return;
  } catch {
    // Browsers can block local storage.
  }

  const notice = document.createElement('section');
  notice.className = 'browser-data-notice';
  notice.setAttribute('aria-label', 'Уведомление о данных браузера');
  notice.innerHTML = `
    <p>Сайт запоминает, что вы закрыли это уведомление.
      <a href="${privacyUrl}#cookies">Подробнее о данных браузера</a>.
      <a href="${privacyUrl}">Политика конфиденциальности</a>
    </p>
    <button type="button">Понятно</button>
  `;
  document.querySelector('.site-footer').before(notice);

  const callback = document.querySelector('.callback-section #callback');
  function keepFormClear() {
    if (!callback) return;
    const form = callback.getBoundingClientRect();
    notice.classList.toggle('browser-data-notice-inline',
      form.top < innerHeight && form.bottom > innerHeight - notice.offsetHeight - 24);
  }
  window.addEventListener('scroll', keepFormClear, { passive: true });
  window.addEventListener('resize', keepFormClear);
  keepFormClear();

  notice.querySelector('button').addEventListener('click', () => {
    try {
      localStorage.setItem(storageKey, '1');
    } catch {
      // Dismiss for the current page even if the preference cannot be saved.
    }
    window.removeEventListener('scroll', keepFormClear);
    window.removeEventListener('resize', keepFormClear);
    notice.remove();
  });
}

showBrowserDataNotice(new URL('privacy/', document.currentScript.src).href);

// The static preview has no lead receiver. Keep direct links available until Tilda is configured.
document.querySelectorAll('form[data-form-preview]').forEach(form => {
  form.addEventListener('submit', event => event.preventDefault());
});
