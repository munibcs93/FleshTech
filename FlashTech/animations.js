// Visible scroll-reveal motion for home and login pages.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  const selectors = [
    '.features', '.section-heading', '.feature', '.tutorials',
    '.tutorial-placeholder', 'footer', '.points > div', '.card',
    '.intro', '.tutorial-head'
  ];
  const nodes = [...new Set(selectors.flatMap(s => [...document.querySelectorAll(s)]))];
  nodes.forEach((el, i) => {
    el.classList.add('ft-reveal');
    el.style.transitionDelay = `${(i % 4) * 100}ms`;
  });
  const io = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('ft-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: 0.08, rootMargin: '0px 0px -24px 0px'});
  nodes.forEach(el => io.observe(el));
})();
