const header = document.querySelector('.site-header');
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-navigation');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});


function updateHeaderHeight() {
  header.classList.toggle('is-scrolled', window.scrollY > 56);
}

window.addEventListener('scroll', updateHeaderHeight, { passive: true });
window.addEventListener('pageshow', updateHeaderHeight);
updateHeaderHeight();
