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
