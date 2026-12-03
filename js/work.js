/* Work page filter: a card shows if its data-tags include the active filter. */
(function () {
  const btns = document.querySelectorAll('.filter');
  const cards = document.querySelectorAll('#work-grid .project-card');
  const empty = document.querySelector('.work-empty');
  btns.forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    btns.forEach(b => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
    let shown = 0;
    cards.forEach(c => {
      const show = f === 'all' || c.dataset.tags.split(' ').includes(f);
      c.hidden = !show;
      shown += show;
    });
    if (empty) empty.hidden = shown > 0;
  }));
})();
