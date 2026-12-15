const depthMotion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

document.querySelectorAll('.gallery-depth .project').forEach(frame => {
  frame.addEventListener('pointermove', event => {
    if (!depthMotion.matches) return;
    const box = frame.getBoundingClientRect();
    frame.style.setProperty('--turn-y', `${((event.clientX - box.left) / box.width - .5) * 12}deg`);
    frame.style.setProperty('--turn-x', `${((event.clientY - box.top) / box.height - .5) * -12}deg`);
  });

  frame.addEventListener('pointerleave', () => {
    frame.style.removeProperty('--turn-x');
    frame.style.removeProperty('--turn-y');
  });
});
