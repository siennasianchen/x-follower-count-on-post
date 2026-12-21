(() => {
  'use strict';
  // Read public author fields from feed data already delivered to this tab.
  const eligible = url => /^https:\/\/(?:api\.)?(?:x|twitter)\.com\/(?:i\/api\/)?(?:graphql|2\/timeline|1\.1\/statuses)\//i.test(url);
  function collect(root) {
    const stack = [root], found = new Map();
    while (stack.length) {
      const item = stack.pop();
      if (!item || typeof item !== 'object') continue;
      const name = item.core?.screen_name ?? item.legacy?.screen_name ?? item.screen_name;
      const count = item.legacy?.followers_count ?? item.followers_count ?? item.relationship_counts?.followers;
      if (typeof name === 'string' && /^\w{1,15}$/.test(name) && Number.isSafeInteger(count) && count >= 0)
        found.set(name.toLowerCase(), count);
      for (const child of Object.values(item))
        if (child && typeof child === 'object') stack.push(child);
    }
    if (found.size) document.dispatchEvent(new CustomEvent('count-x-authors', {detail: JSON.stringify([...found])}));
  }
  const send = XMLHttpRequest.prototype.send;
  function read() {
    try {
      if (this.status !== 200 || !eligible(this.responseURL)) return;
      collect(this.responseType === 'json' ? this.response : JSON.parse(this.responseText));
    } catch {}
  }
  XMLHttpRequest.prototype.send = function(...args) {
    this.addEventListener('load', read, {once:true});
    return send.apply(this,args);
  };
  const fetchOriginal = window.fetch;
  window.fetch = function(...args) {
    const pending = fetchOriginal.apply(this,args);
    pending.then(response => {
      if (response.ok && eligible(response.url)) return response.clone().json().then(collect);
    }).catch(()=>{});
    return pending;
  };
  document.addEventListener('DOMContentLoaded', () => {
    for (const script of document.querySelectorAll('script[type="application/json"]')) {
      try { collect(JSON.parse(script.textContent)); } catch {}
    }
  }, {once:true});
})();
