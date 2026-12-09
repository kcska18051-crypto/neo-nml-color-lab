const filter = document.querySelector('.dealer-filter');
const region = document.querySelector('#dealer-region');
const cards = document.querySelector('#dealer-cards').content;
const results = document.querySelector('.dealer-result .dealer-grid');
const selectedLabel = document.querySelector('.dealer-selected');
const status = document.querySelector('#dealer-status');
const marketTemplate = document.querySelector('#dealer-market-options');
const markets = marketTemplate.content.firstElementChild.cloneNode(true);
const marketGrid = markets.querySelector('.dealer-market-grid');

for (const source of document.querySelectorAll('.dealers-market-links a')) {
  const logo = source.querySelector('img').cloneNode(true);
  const action = document.createElement('span');
  const card = document.createElement('a');
  card.href = source.href;
  card.className = 'dealer-market-card';
  action.textContent = 'Перейти в магазин';
  card.append(logo, action);
  marketGrid.append(card);
}

function updateDealers() {
  const selected = region.value;
  const matches = selected ? [...cards.querySelectorAll(`[data-region="${CSS.escape(selected)}"]`)] : [];

  results.replaceChildren(...matches.map(card => card.cloneNode(true)));
  results.hidden = !matches.length;
  if (selected && matches.length === 0) {
    marketTemplate.after(markets);
  } else {
    markets.remove();
  }
  selectedLabel.hidden = !selected;
  selectedLabel.textContent = selected ? region.selectedOptions[0].textContent : '';
  status.textContent = !selected
    ? 'Выберите регион, чтобы увидеть доступные способы покупки.'
    : matches.length ? 'Контакты дилеров' : 'Дилера в выбранном регионе пока нет';
}

updateDealers();
filter.hidden = false;
region.addEventListener('change', updateDealers);
window.addEventListener('pageshow', updateDealers);
