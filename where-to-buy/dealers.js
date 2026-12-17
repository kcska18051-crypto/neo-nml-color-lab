const filter = document.querySelector('.dealer-filter');
const region = document.querySelector('#dealer-region');
const cards = document.querySelector('#dealer-cards').content;
const results = document.querySelector('.dealer-result .dealer-grid');
const instruction = filter.querySelector('.dealers-directory-lead');
const emptyState = document.querySelector('#dealer-status');
const markets = document.querySelector('.dealer-market-options');
const marketGrid = document.querySelector('.dealers-market-links').cloneNode(true);
marketGrid.classList.remove('dealers-market-links');
markets.append(marketGrid);

function updateDealers() {
  const selected = region.value;
  const matches = [...cards.children].filter(card => card.dataset.region === selected);

  emptyState.hidden = Boolean(selected);
  instruction.hidden = !selected;
  results.replaceChildren(...matches.map(card => card.cloneNode(true)));
  results.hidden = !matches.length;
  markets.hidden = !selected || matches.length > 0;
}

updateDealers();
filter.hidden = false;
region.addEventListener('change', updateDealers);
window.addEventListener('pageshow', updateDealers);
