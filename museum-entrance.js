const museumEntrance = document.querySelector('.museum-entrance');
const legacyPages = {'#work':'work.html','#about':'about.html','#contact':'contact.html'};
if (Object.hasOwn(legacyPages, location.hash)) location.replace(legacyPages[location.hash]);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const slides = Array.from(museumEntrance.querySelectorAll('.intro-slide'));
let currentSlide = 0;
let slideshowTimer;

function updateBackdrop() {
  museumEntrance.style.setProperty('--slide-backdrop', 'url("' + slides[currentSlide].src + '")');
}

updateBackdrop();

function stopSlideshow() {
  window.clearInterval(slideshowTimer);
  slideshowTimer = undefined;
}

function startSlideshow() {
  if (slideshowTimer !== undefined) return;
  slideshowTimer = window.setInterval(() => {
    if (document.hidden || museumEntrance.getBoundingClientRect().bottom <= 0) return;

    const next = (currentSlide + 1) % slides.length;
    if (!slides[next].complete || !slides[next].naturalWidth) return;

    slides[currentSlide].classList.remove('is-current');
    slides[next].classList.add('is-current');
    currentSlide = next;
    updateBackdrop();
  }, 3000);
}

prefersReducedMotion.addEventListener('change', event => {
  if (event.matches) stopSlideshow();
  else startSlideshow();
});
if (prefersReducedMotion.matches) stopSlideshow();
else startSlideshow();

