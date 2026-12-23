/* RadMoon Studios — phone/tablet menu.
   Copies the links already in the page header into a drawer, so the header stays the only list to edit. */
(() => {
  const links = document.querySelector('header .rm-navlinks, header .navlinks');
  if (!links) return;
  const header = links.closest('header');
  const cta = header.querySelector('.rm-navcta, .navcta');

  const drawer = document.createElement('div');
  drawer.className = 'rmx-drawer';
  drawer.id = 'rmxDrawer';
  [...links.querySelectorAll('a'), cta].filter(Boolean).forEach(a => {
    const item = document.createElement('a');
    item.href = a.getAttribute('href');
    item.textContent = a.textContent.trim();
    drawer.appendChild(item);
  });

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'rmx-toggle';
  toggle.setAttribute('aria-label', 'Menu');
  toggle.setAttribute('aria-controls', drawer.id);
  toggle.innerHTML = '<span></span><span></span>';

  const setOpen = open => {
    toggle.setAttribute('aria-expanded', String(open));
    drawer.classList.toggle('is-open', open);
  };
  setOpen(false);

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  drawer.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('click', e => { if (!header.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });

  links.parentElement.appendChild(toggle);
  header.appendChild(drawer);
  header.classList.add('rmx-ready');
})();
