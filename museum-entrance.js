const museumEntrance = document.querySelector('.museum-entrance');
const legacyPages = {'#work':'work.html','#about':'about.html','#contact':'contact.html'};
if (Object.hasOwn(legacyPages, location.hash)) location.replace(legacyPages[location.hash]);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const slides = Array.from(museumEntrance.querySelectorAll('.intro-slide'));
const photos = shuffle(slides.filter(slide => !slide.dataset.video));
const videos = shuffle(slides.filter(slide => slide.dataset.video));
let currentSlide = slides[0];
let photoIndex = 0;
let videoIndex = 0;
let position = videos.length ? Math.floor(Math.random() * 4) : 0;
let nextSlide;

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

function selectNextSlide() {
  if (position === 3 && videos.length) {
    return videos[videoIndex++ % videos.length];
  }
  const photo = photos[photoIndex++ % photos.length];
  return photo === currentSlide && photos.length > 1 ? photos[photoIndex++ % photos.length] : photo;
}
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
  const slide = currentSlide;
  museumEntrance.style.setProperty('--slide-backdrop', 'url("' + slide.src + '")');
  removePlayer();
  if (!slide.dataset.video) {
    scheduleNext(4500);
    return;
  }

  const posterHold = Number(slide.dataset.posterHold);
  if (posterHold > 0) {
    window.clearTimeout(slideshowTimer);
    slideshowTimer = window.setTimeout(() => startVideo(slide), posterHold);
    return;
  }

  startVideo(slide);
}

function startVideo(slide) {
  if (slide.dataset.video.startsWith('assets/')) {
    const video = document.createElement('video');
    video.className = 'intro-video';
    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.setAttribute('aria-hidden', 'true');
    video.addEventListener('playing', () => {
      if (player !== video) return;
      video.classList.add('is-playing');
      scheduleNext((video.duration + 2) * 1000);
    }, {once: true});
    video.addEventListener('ended', () => {
      if (player === video) advanceSlide();
    });
    video.src = slide.dataset.video;
    player = video;
    museumEntrance.insertBefore(video, museumEntrance.querySelector('.hero-inner'));
    scheduleNext(8000);
    video.play().catch(() => {
      if (player === video) scheduleNext();
    });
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
    const duration = Number(currentSlide.dataset.videoDuration);
    scheduleNext((duration + 2) * 1000);
  } else if (data?.event === 'ended') {
    advanceSlide();
  }
});

function advanceSlide() {
  if (prefersReducedMotion.matches || document.hidden) return;
  nextSlide ??= selectNextSlide();
  nextSlide.loading = 'eager';
  if (!nextSlide.complete) {
    scheduleNext(150);
    return;
  }
  if (nextSlide.naturalWidth) {
    currentSlide.classList.remove('is-current');
    currentSlide = nextSlide;
    currentSlide.classList.add('is-current');
    position = (position + 1) % 4;
  } else {
    nextSlide = undefined;
    scheduleNext();
    return;
  }
  nextSlide = undefined;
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
