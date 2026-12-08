const images = {
  sculptural: 'sculptural.webp',
  macro: 'macro.webp',
  lab: 'lab-silver.webp',
};
const requested = new URLSearchParams(location.search).get('concept');
const concept = Object.hasOwn(images, requested) ? requested : 'sculptural';
const hero = document.querySelector('.hero');
const image = hero.querySelector('img');
const swatches = hero.querySelector('.swatches');
const finishes = [...swatches.querySelectorAll('button')];

document.body.dataset.concept = concept;
if (concept !== 'sculptural') image.src = 'assets/' + images[concept];
swatches.hidden = concept !== 'lab';

document.querySelectorAll('.concepts a').forEach(link => {
  if (new URL(link.href).searchParams.get('concept') === concept) {
    link.setAttribute('aria-current', 'page');
  } else {
    link.removeAttribute('aria-current');
  }
});

function setFinish(button) {
  hero.dataset.finish = button.dataset.finish;
  finishes.forEach(swatch => swatch.setAttribute('aria-pressed', String(swatch === button)));
}

if (concept === 'lab') {
  finishes.forEach(button => button.addEventListener('click', () => setFinish(button)));
}
