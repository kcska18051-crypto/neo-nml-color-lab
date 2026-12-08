const about = document.querySelector('.about-brand');

if (about && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    about.classList.add('is-in-view');
    observer.disconnect();
  }, { threshold: 0.2 });

  observer.observe(about);
}
