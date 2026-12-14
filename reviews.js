const viewer = document.querySelector('#review-viewer');
const title = viewer.querySelector('#review-viewer-title');
const image = viewer.querySelector('.review-viewer-image');
let opener;

document.querySelectorAll('.review-screenshot').forEach(button => {
  button.addEventListener('click', () => {
    opener = button;
    title.textContent = `Отзыв: ${button.dataset.author}`;
    image.src = button.querySelector('img').getAttribute('src');
    image.alt = `Оригинальный скриншот отзыва: ${button.dataset.author}`;
    viewer.showModal();
    viewer.scrollTop = 0;
    document.body.classList.add('review-viewer-open');
  });
});

viewer.querySelector('.review-viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
});
viewer.addEventListener('close', () => {
  document.body.classList.remove('review-viewer-open');
  opener?.focus({ preventScroll: true });
});
