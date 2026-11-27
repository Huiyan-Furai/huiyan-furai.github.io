(() => {
  const sidebar = document.getElementById('sidebar');
  const contact = sidebar?.querySelector('.qq-contact');
  if (!contact) return;

  const close = () => { contact.open = false; };

  document.addEventListener('pointermove', (event) => {
    if (!contact.open || event.pointerType !== 'mouse') return;
    const bounds = sidebar.getBoundingClientRect();
    if (
      event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top + bounds.height * 0.6 || event.clientY > bounds.bottom
    ) close();
  }, { passive: true });

  sidebar.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') close();
  });
  document.documentElement.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });
  window.addEventListener('blur', close);
})();
