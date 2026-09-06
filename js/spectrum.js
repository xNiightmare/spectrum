(() => {
  'use strict';
  const revealCatalog = () => {
    if (location.hash === '#soluciones') {
      const disclosure = document.querySelector('.catalog-disclosure');
      if (disclosure) disclosure.open = true;
    }
  };
  revealCatalog();
  window.addEventListener('hashchange', revealCatalog);
  const menu = document.querySelector('#spectrum-navigation');
  const toggle = document.querySelector('.spectrum-menu-toggle');
  if (menu && toggle) {
    toggle.hidden = false;
    const close = () => { menu.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); };
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') { close(); toggle.focus(); }
    });
    document.addEventListener('click', event => { if (!event.target.closest('.spectrum-header')) close(); });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', close));
    matchMedia('(min-width: 901px)').addEventListener('change', close);
  }
  const current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.spectrum-header a').forEach(link => {
    if (link.getAttribute('href') === current) link.setAttribute('aria-current', 'page');
  });
  const catalog = document.querySelector('[data-catalog]');
  if (!catalog) return;
  const search = catalog.querySelector('input');
  const category = catalog.querySelector('select');
  const items = [...catalog.querySelectorAll('[data-category]')];
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const filter = () => {
    const query = normalize(search.value);
    let count = 0;
    items.forEach(item => {
      const show = (category.value === 'all' || item.dataset.category === category.value) && normalize(item.textContent).includes(query);
      item.hidden = !show;
      if (show) count++;
    });
    catalog.querySelector('[role="status"]').textContent = `${count} ${count === 1 ? 'solución' : 'soluciones'}`;
    catalog.querySelector('.catalog-empty').hidden = count !== 0;
  };
  search.addEventListener('input', filter);
  category.addEventListener('change', filter);
  catalog.querySelector('[data-reset]').addEventListener('click', () => { search.value = ''; category.value = 'all'; filter(); search.focus(); });
  catalog.querySelector('.catalog-controls').hidden = false;
  filter();
})();
