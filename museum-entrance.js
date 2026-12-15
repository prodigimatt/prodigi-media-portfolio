const museumEntrance = document.querySelector('.museum-entrance');
const galleryEntry = museumEntrance.querySelector('.gallery-entry');
const legacyPages = {'#work':'work.html','#about':'about.html','#contact':'contact.html'};
if (Object.hasOwn(legacyPages, location.hash)) location.replace(legacyPages[location.hash]);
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
  window.setTimeout(() => location.assign(galleryEntry.href), 620);
});

window.addEventListener('pageshow', () => {
  museumEntrance.classList.remove('is-entering');
});
