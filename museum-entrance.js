const museumEntrance = document.querySelector('.museum-entrance');
const galleryEntry = museumEntrance.querySelector('.gallery-entry');
const galleryWork = document.querySelector('#work');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

galleryEntry.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || prefersReducedMotion.matches) return;
  event.preventDefault();
  if (museumEntrance.classList.contains('is-entering')) return;

  museumEntrance.classList.add('is-entering');
  window.setTimeout(() => {
    document.documentElement.classList.add('museum-transition');
    if (location.hash !== '#work') history.pushState(null, '', '#work');
    galleryWork.scrollIntoView();
    galleryWork.focus({preventScroll: true});
    museumEntrance.classList.remove('is-entering');
    requestAnimationFrame(() => document.documentElement.classList.remove('museum-transition'));
  }, 620);
});
