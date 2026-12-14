const museumEntrance = document.querySelector('.museum-entrance');
const galleryEntry = museumEntrance.querySelector('.gallery-entry');
const galleryWork = document.querySelector('#work');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const slides = Array.from(museumEntrance.querySelectorAll('.intro-slide'));
let currentSlide = 0;
let slideshowTimer;

function stopSlideshow() {
  window.clearInterval(slideshowTimer);
  slideshowTimer = undefined;
}

function startSlideshow() {
  if (slideshowTimer !== undefined) return;
  slideshowTimer = window.setInterval(() => {
    if (document.hidden || museumEntrance.getBoundingClientRect().bottom <= 0 ||
        museumEntrance.classList.contains('is-entering')) return;

    const next = (currentSlide + 1) % slides.length;
    if (!slides[next].complete || !slides[next].naturalWidth) return;

    slides[currentSlide].classList.remove('is-current');
    slides[next].classList.add('is-current');
    currentSlide = next;
  }, 3000);
}

prefersReducedMotion.addEventListener('change', event => {
  if (event.matches) stopSlideshow();
  else startSlideshow();
});
if (prefersReducedMotion.matches) stopSlideshow();
else startSlideshow();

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
