const filter = document.querySelector('.dealer-filter');
const region = document.querySelector('#dealer-region');
const cards = [...document.querySelectorAll('.dealer-card')];
const results = document.querySelector('.dealer-grid');
const status = document.querySelector('#dealer-status');
const fallback = document.querySelector('.dealer-fallback');

function updateDealers() {
  const selected = region.value;
  const match = cards.find(card => card.dataset.region === selected);

  for (const card of cards) {
    card.hidden = Boolean(selected && card !== match);
  }

  const missing = Boolean(selected && !match);
  results.hidden = !match;
  fallback.hidden = !missing;
  status.textContent = missing
    ? 'В списке производителя пока нет дилера для выбранного региона.'
    : match ? 'Дилер в выбранном регионе' : 'Выберите регион, чтобы увидеть контакты дилера.';
}

filter.hidden = false;
region.addEventListener('change', updateDealers);
window.addEventListener('pageshow', updateDealers);
updateDealers();
