for (const button of document.querySelectorAll('.make-preview-toggle')) {
  button.addEventListener('click', () => {
    const active = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!active));
    button.closest('.make-preview').classList.toggle('is-previewing', !active);
  });
}
