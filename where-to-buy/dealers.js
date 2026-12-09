const filter = document.querySelector('.dealer-filter');
const region = document.querySelector('#dealer-region');
const cards = document.querySelector('#dealer-cards').content;
const results = document.querySelector('.dealer-grid');
const status = document.querySelector('#dealer-status');
const fallback = document.querySelector('.dealer-fallback');

function updateDealers() {
  const selected = region.value;
  const match = selected && cards.querySelector(`[data-region="${CSS.escape(selected)}"]`);
  const missing = Boolean(selected && !match);

  results.replaceChildren(...(match ? [match.cloneNode(true)] : []));
  results.hidden = !match;
  fallback.hidden = !missing;
  status.textContent = missing
    ? 'В выбранном регионе пока нет дилера. Эмаль можно купить на маркетплейсах.'
    : match ? 'Дилер в выбранном регионе' : 'Выберите регион, чтобы увидеть контакты дилера.';
}

updateDealers();
filter.hidden = false;
region.addEventListener('change', updateDealers);
window.addEventListener('pageshow', updateDealers);
