const viewer = document.querySelector('dialog');
if (viewer) {
  const photos = Array.from(document.querySelectorAll('.photo'));
  const image = viewer.querySelector('img');
  let position = 0;
  function show(next) {
    position = (next + photos.length) % photos.length;
    image.src = photos[position].querySelector('img').src;
    image.alt = photos[position].getAttribute('aria-label').replace('Open ', '');
  }
  photos.forEach((photo, index) => photo.addEventListener('click', () => {
    show(index);
    viewer.showModal();
  }));
  viewer.querySelector('#close').onclick = () => viewer.close();
  viewer.querySelector('#previous').onclick = () => show(position - 1);
  viewer.querySelector('#next').onclick = () => show(position + 1);
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(position - 1);
    if (event.key === 'ArrowRight') show(position + 1);
  });
}

const navigation = document.querySelector('.masthead nav');
if (navigation) {
  const darkPreference = window.matchMedia('(prefers-color-scheme: dark)');
  const themeToggle = document.createElement('button');
  themeToggle.type = 'button';
  themeToggle.className = 'theme-toggle';
  themeToggle.setAttribute('aria-label', 'Dark mode');

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    themeToggle.textContent = theme === 'dark' ? '☀' : '☾';
  }

  let savedTheme;
  try { savedTheme = localStorage.getItem('prodigi-theme'); } catch {}
  applyTheme(savedTheme || (darkPreference.matches ? 'dark' : 'light'));
  navigation.append(themeToggle);

  themeToggle.addEventListener('click', () => {
    savedTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(savedTheme);
    try { localStorage.setItem('prodigi-theme', savedTheme); } catch {}
  });
  window.addEventListener('storage', event => {
    if (event.storageArea !== localStorage || (event.key !== 'prodigi-theme' && event.key !== null)) return;
    savedTheme = event.newValue;
    applyTheme(savedTheme || (darkPreference.matches ? 'dark' : 'light'));
  });

  darkPreference.addEventListener('change', event => {
    if (!savedTheme) applyTheme(event.matches ? 'dark' : 'light');
  });
}

const homeLink = document.querySelector('.masthead .brand');
const logo = homeLink?.querySelector('.logo');
if (logo && typeof logo.animate === 'function') {
  let logoClickAnimation;
  homeLink.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    event.preventDefault();
    logoClickAnimation?.cancel();
    logoClickAnimation = logo.animate([
      {transform: 'scale(.88)', filter: 'drop-shadow(0 0 0 transparent)'},
      {transform: 'scale(1.22) rotate(-7deg)', filter: 'drop-shadow(0 0 8px #ff2727)', offset: .45},
      {transform: 'scale(1)', filter: 'drop-shadow(0 0 0 transparent)'}
    ], {duration: 360, easing: 'ease-out'});

    const target = new URL(homeLink.href);
    const onHome = location.origin === target.origin &&
      (location.pathname === target.pathname || location.pathname === target.pathname + 'index.html');
    if (!onHome) logoClickAnimation.onfinish = () => location.assign(target.href);
  });
}

const tabAccents = {'work.html': '--work-hover', 'about.html': '--about-hover', 'contact.html': '--contact-hover'};
let pendingTabAnimation;
let themePressAnimation;
function animatePress(event) {
  const tab = event.target.closest('a[href], .theme-toggle');
  if (!tab || typeof tab.animate !== 'function' || event.defaultPrevented ||
      event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey ||
      event.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const isLink = tab.matches('a[href]');
  if (isLink) {
    event.preventDefault();
    pendingTabAnimation?.cancel();
  } else {
    themePressAnimation?.cancel();
  }

  const style = getComputedStyle(tab);
  const accent = style.getPropertyValue(tabAccents[tab.getAttribute('href')] || '--red').trim() || style.color;
  const press = tab.animate([
    {transform: 'scale(.92)'},
    {transform: 'scale(1.08)', color: accent, filter: 'drop-shadow(0 0 5px ' + accent + ')', offset: .48},
    {transform: 'scale(1)'}
  ], {duration: 260, easing: 'ease-out'});

  if (isLink) {
    pendingTabAnimation = press;
    if (!tab.hasAttribute('aria-current')) {
      press.onfinish = () => {
        if (tab.matches('.gallery-entry')) {
          try { sessionStorage.setItem('gallery-entry-time', String(Date.now())); } catch {}
        }
        location.assign(tab.href);
      };
    }
  } else {
    themePressAnimation = press;
  }
}

navigation?.addEventListener('click', animatePress);
document.querySelector('.work .work-grid')?.addEventListener('click', animatePress);
document.querySelector('.museum-entrance .gallery-entry')?.addEventListener('click', animatePress);
