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
