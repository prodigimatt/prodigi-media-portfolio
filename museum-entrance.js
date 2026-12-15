const museumEntrance = document.querySelector('.museum-entrance');
const legacyPages = {'#work':'work.html','#about':'about.html','#contact':'contact.html'};
if (Object.hasOwn(legacyPages, location.hash)) location.replace(legacyPages[location.hash]);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const slides = Array.from(museumEntrance.querySelectorAll('.intro-slide'));
let currentSlide = 0;
let slideshowTimer;
let player;

function scheduleNext(delay = 3000) {
  window.clearTimeout(slideshowTimer);
  slideshowTimer = window.setTimeout(advanceSlide, delay);
}

function removePlayer() {
  player?.remove();
  player = undefined;
}

function showSlide() {
  const slide = slides[currentSlide];
  museumEntrance.style.setProperty('--slide-backdrop', 'url("' + slide.src + '")');
  removePlayer();
  if (!slide.dataset.video) {
    scheduleNext();
    return;
  }

  player = document.createElement('iframe');
  player.className = 'intro-video';
  player.title = slide.dataset.videoTitle;
  player.tabIndex = -1;
  player.setAttribute('aria-hidden', 'true');
  player.allow = 'autoplay';
  player.addEventListener('load', () => {
    player?.contentWindow?.postMessage({method:'ping'}, 'https://player.vimeo.com');
  });
  player.src = slide.dataset.video;
  museumEntrance.insertBefore(player, museumEntrance.querySelector('.hero-inner'));
  scheduleNext(8000);
}

window.addEventListener('message', event => {
  if (event.origin !== 'https://player.vimeo.com' || event.source !== player?.contentWindow) return;
  let data = event.data;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch { return; }
  }
  if (data?.event === 'ready' || data?.method === 'ping') {
    for (const name of ['play', 'ended']) {
      player.contentWindow.postMessage({method:'addEventListener',value:name}, event.origin);
    }
    player.contentWindow.postMessage({method:'play'}, event.origin);
  } else if (data?.event === 'play') {
    player.classList.add('is-playing');
    const duration = Number(slides[currentSlide].dataset.videoDuration);
    scheduleNext((duration + 2) * 1000);
  } else if (data?.event === 'ended') {
    advanceSlide();
  }
});

function advanceSlide() {
  if (prefersReducedMotion.matches || document.hidden) return;
  const next = (currentSlide + 1) % slides.length;
  if (!slides[next].complete || !slides[next].naturalWidth) {
    scheduleNext();
    return;
  }
  slides[currentSlide].classList.remove('is-current');
  currentSlide = next;
  slides[currentSlide].classList.add('is-current');
  showSlide();
}

function updateSlideshow() {
  window.clearTimeout(slideshowTimer);
  if (prefersReducedMotion.matches || document.hidden) {
    removePlayer();
    return;
  }
  showSlide();
}

museumEntrance.style.setProperty('--slide-backdrop', 'url("' + slides[0].src + '")');
prefersReducedMotion.addEventListener('change', updateSlideshow);
document.addEventListener('visibilitychange', updateSlideshow);
updateSlideshow();
