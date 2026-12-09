const filter = document.querySelector('.dealer-filter');
const region = document.querySelector('#dealer-region');
const cards = document.querySelector('#dealer-cards').content;
const results = document.querySelector('.dealer-result .dealer-grid');
const selectedLabel = document.querySelector('.dealer-selected');
const status = document.querySelector('#dealer-status');
const markets = document.querySelector('.dealer-market-options');
const marketGrid = document.querySelector('.dealer-market-grid');

for (const source of document.querySelectorAll('.dealers-market-links a')) {
  const logo = source.querySelector('img').cloneNode(true);
  const name = document.createElement('strong');
  const action = document.createElement('span');
  const card = document.createElement('a');
  card.href = source.href;
  card.className = 'dealer-market-card';
  name.textContent = logo.alt;
  logo.alt = '';
  action.textContent = 'Перейти в магазин';
  card.append(logo, name, action);
  marketGrid.append(card);
}

function updateDealers() {
  const selected = region.value;
  const matches = selected ? [...cards.querySelectorAll(`[data-region="${CSS.escape(selected)}"]`)] : [];

  results.replaceChildren(...matches.map(card => card.cloneNode(true)));
  results.hidden = !matches.length;
  markets.hidden = !selected;
  selectedLabel.hidden = !selected;
  selectedLabel.textContent = selected ? region.selectedOptions[0].textContent : '';
  status.textContent = !selected
    ? 'Выберите регион, чтобы увидеть доступные способы покупки.'
    : matches.length ? 'Контакты дилеров' : 'Дилера в выбранном регионе пока нет';
  markets.querySelector('p').textContent = matches.length
    ? 'Эмаль также можно купить на маркетплейсах.'
    : 'Вы можете купить эмаль на маркетплейсах.';
}

updateDealers();
filter.hidden = false;
region.addEventListener('change', updateDealers);
window.addEventListener('pageshow', updateDealers);
