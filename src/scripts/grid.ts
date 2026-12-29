// The 5 mm drafting grid. G shows it, and so does the drawing number in the footer. The letter can be switched off on
// the Colophon, because single-letter shortcuts get in the way of speech input (WCAG 2.1.4).
const root = document.documentElement;
const off = () => {
  try {
    return localStorage.getItem('g-key') === 'off';
  } catch {
    return false;
  }
};
const label = () =>
  document.querySelectorAll<HTMLElement>('[data-gkey]').forEach((b) => (b.textContent = off() ? 'Off. Turn on' : 'On. Turn off'));

document.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 'g' || e.ctrlKey || e.metaKey || e.altKey || e.repeat || off()) return;
  if ((e.target as Element).closest('input, textarea, select, [contenteditable]')) return;
  root.toggleAttribute('data-grid');
});
document.addEventListener('click', (e) => {
  const t = e.target as Element;
  if (t.closest('[data-grid]:not(html)')) root.toggleAttribute('data-grid');
  if (t.closest('[data-gkey]')) {
    try {
      localStorage.setItem('g-key', off() ? 'on' : 'off');
    } catch {}
    label();
  }
});
document.addEventListener('astro:page-load', label);
label();
