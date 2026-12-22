// Only the V6 organizer landing page and the two participating detail pages.
(() => {
  const landing = '/car-trunk-organizer-manufacturer/';
  const details = new Map([
    ['037-18', '/products/car-organizers/037-18/'],
    ['262800', '/products/car-organizers/262800/']
  ]);
  const form = document.querySelector('#contact form[data-rfq-form]');
  const sku = form?.elements.namedItem('sku');
  const marker = form?.elements.namedItem('campaign_marker');
  if (!sku || !marker) return;
  const manufacturer = location.pathname === landing;
  const detailSku = manufacturer ? null : sku.value;
  if (!manufacturer && details.get(detailSku) !== location.pathname) return;

  const source = 'ads_search_us';
  const params = new URLSearchParams(location.search);
  const tags = params.getAll('rfq_src');
  const keys = params.getAll('rfq_for');
  const bound = keys.length === 1 && details.has(keys[0]) ? keys[0] : null;
  const us = tags.length === 1 && tags[0] === source;
  const qualified = us && (manufacturer ? !keys.length || !!bound : bound === detailSku);

  if (manufacturer) {
    // Preselect on return only. The existing quote buttons and manual selection still win.
    if (bound && (!tags.length || us) && !sku.value) sku.value = bound;
  } else {
    form.addEventListener('submit', event => {
      const ok = qualified && sku.value === detailSku && !event.defaultPrevented && form.checkValidity();
      marker.value = ok ? source : '';
      marker.disabled = !ok;
    });
  }
  window.addEventListener('pageshow', () => {
    marker.value = '';
    marker.disabled = true;
  });

  // Copy only approved constants to exact local links. No referrer, campaign IDs or persistent state.
  for (const link of document.querySelectorAll('a[href]')) {
    const original = link.getAttribute('href');
    const target = original.split('#', 1)[0];
    if (!target) continue;
    const hash = original.slice(target.length);
    if (manufacturer) {
      if (!qualified) continue;
      for (const [key, path] of details) {
        if (target === path && (!bound || bound === key)) {
          link.setAttribute('href', path + '?rfq_src=' + source + '&rfq_for=' + key + hash);
        }
      }
    } else if (target === landing) {
      // A model is useful for organic visitors too. It never establishes ad origin.
      link.setAttribute('href', landing + '?' + (qualified ? 'rfq_src=' + source + '&' : '') +
        'rfq_for=' + detailSku + hash);
    }
  }
})();
