(() => {
  const counts = new Map();
  const compact = new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1,roundingMode:"trunc"});
  const full = new Intl.NumberFormat('en-US');
  const selector = '[data-testid="User-Name"]';
  const mark = '[data-follower-count]';
  function render(row) {
    const old = row.querySelector(mark);
    const links = [...row.querySelectorAll('a[href]')].filter(a => /^\/\w{1,15}\/?$/.test(a.pathname));
    const profile = links[0];
    if (links.some(a => a.pathname.split('/')[1].toLowerCase() !== profile.pathname.split('/')[1].toLowerCase())) {
      old?.remove();
      return;
    }
    const name = profile?.pathname.split('/')[1].toLowerCase();
    const handle = name && [...row.querySelectorAll('span,div')].find(s =>
      !s.childElementCount && s.textContent.trim().toLowerCase() === '@' + name);
    // X places the handle link inside a vertical container. Insert beside
    // that container so the timestamp and count share one baseline.
    let anchor = handle?.closest('a') || handle || profile;
    while (anchor && anchor.parentElement !== row &&
           getComputedStyle(anchor.parentElement).flexDirection === 'column') {
      anchor = anchor.parentElement;
    }
    const value = counts.get(name);
    if (value === undefined) { old?.remove(); return; }
    if (old && old.previousSibling === anchor && old.dataset.followerCount === String(value)) return;
    old?.remove();
    const tag = document.createElement('span');
    tag.dataset.followerCount = value;
    tag.dataset.countTier = value < 1000 ? 'slate' : value < 10000 ? 'sky' :
      value < 1000000 ? 'violet' : 'gold';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const outline = document.createElementNS(svg.namespaceURI, 'path');
    outline.setAttribute('d', 'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20c0-3.6 2.5-5.5 7-5.5s7 1.9 7 5.5H2ZM16 4.5a3.7 3.7 0 0 1 0 7.2M18 14.8c2.7.6 4 2.5 4 5.2h-3');
    svg.append(outline);
    const metric = document.createElement('span');
    metric.append(svg, compact.format(value));
    tag.append('· ', metric);
    tag.title = full.format(value) + (value === 1 ? ' follower' : ' followers');
    tag.setAttribute('aria-label', tag.title);
    const style = getComputedStyle(row.querySelector('time') || handle || profile);
    for (const key of ["fontFamily", "fontSize", "fontWeight", "lineHeight"]) tag.style[key] = style[key];
    tag.style.color = style.color;
    const [r, g, b] = getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number);
    tag.dataset.countTheme = (r * .21 + g * .72 + b * .07) < 128 ? 'dark' : 'light';
    tag.style.letterSpacing = style.letterSpacing;
    anchor.after(tag);
  }
  let frame;
  function refresh() {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      document.querySelectorAll(selector).forEach(render);
    });
  }
  document.addEventListener('count-x-authors', event => {
    try {
      if (typeof event.detail !== 'string') return;
      for (const [name,value] of JSON.parse(event.detail)) {
        if (typeof name !== 'string' || !/^\w{1,15}$/.test(name) || !Number.isSafeInteger(value) || value < 0) continue;
        counts.delete(name);
        counts.set(name,value);
        if (counts.size > 5000) counts.delete(counts.keys().next().value);
      }
      refresh();
    } catch {}
  });
  new MutationObserver(records => {
    for (const record of records) {
      if ((record.target.parentElement?.closest(selector) || record.target.closest?.(selector)) ||
          [...record.addedNodes].some(node => node.matches?.(selector) || node.querySelector?.(selector))) {
        refresh();
        return;
      }
    }
  }).observe(document,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['href','data-testid']});
  refresh();
})();
