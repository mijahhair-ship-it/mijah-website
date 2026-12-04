(function () {
  const config = window.MIJAH_CMS_CONFIG;
  if (!config) return;

  function pageSlug() {
    const path = location.pathname.replace(/\/$/, '');
    return path || '/';
  }

  function textElements(root) {
    return [...root.querySelectorAll('h1,h2,h3,p,li,span,a,button,label')]
      .filter(el => !el.closest('nav,footer,script,style,[hidden],[aria-hidden="true"]') && el.children.length === 0 && el.textContent.trim());
  }

  function applyContent(content) {
    if (!content || typeof content !== 'object') return;

    if (typeof content.title === 'string') {
      document.title = content.title;
      document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]').forEach(meta => { meta.content = content.title; });
    }
    if (typeof content.description === 'string') {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.content = content.description;
      document.querySelectorAll('meta[property="og:description"],meta[name="twitter:description"]').forEach(item => { item.content = content.description; });
    }

    const main = document.querySelector('main');
    if (!main) return;
    const language = document.documentElement.lang === 'en' ? 'en' : 'fr';
    const nodes = textElements(main);
    for (const [index, value] of Object.entries(content.texts || {})) {
      const node = nodes[Number(index)];
      if (!node || !value || typeof value !== 'object') continue;
      const fr = String(value.fr ?? '');
      const en = String(value.en ?? fr);
      node.setAttribute('data-fr', fr);
      node.setAttribute('data-en', en);
      node.textContent = language === 'en' ? en : fr;
    }

    const images = [...main.querySelectorAll('img')];
    for (const [index, value] of Object.entries(content.images || {})) {
      const image = images[Number(index)];
      if (!image || !value || typeof value !== 'object') continue;
      if (typeof value.src === 'string' && /^https:\/\//.test(value.src)) image.src = value.src;
      if (typeof value.alt === 'string') image.alt = value.alt;
    }

    const backgrounds = [...main.querySelectorAll('[style]')]
      .filter(element => /url\(/i.test(element.style.backgroundImage));
    for (const [index, value] of Object.entries(content.backgrounds || {})) {
      const element = backgrounds[Number(index)];
      if (!element || !value || typeof value !== 'object' || typeof value.src !== 'string' || !/^https:\/\//.test(value.src)) continue;
      const safeUrl = value.src.replace(/["\\]/g, '\\$&');
      element.style.backgroundImage = `url("${safeUrl}")`;
    }
  }

  async function loadPublished() {
    const url = `${config.supabaseUrl}/rest/v1/site_content_published?page_slug=eq.${encodeURIComponent(pageSlug())}&select=content`;
    const response = await fetch(url, { headers: { apikey: config.publishableKey, Authorization: `Bearer ${config.publishableKey}` } });
    if (!response.ok) return;
    const rows = await response.json();
    if (rows[0]?.content) applyContent(rows[0].content);
  }

  window.MIJAH_APPLY_CMS_PREVIEW = applyContent;
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== parent || event.data?.type !== 'mijah-cms-preview') return;
    applyContent(event.data.content);
  });

  loadPublished().catch(() => {});
})();
