(function () {
  const config = window.MIJAH_CMS_CONFIG;
  const loginView = document.getElementById('login-view');
  const adminView = document.getElementById('admin-view');
  const statusLogin = document.getElementById('login-status');
  const statusSave = document.getElementById('save-status');
  const pageList = document.getElementById('page-list');
  const fields = document.getElementById('fields');
  const preview = document.getElementById('page-preview');
  let supabaseClient;
  let currentPage;
  let currentUser;
  let pageHtml;
  let draft = {};

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);

  async function waitForSupabase() {
    for (let attempt = 0; attempt < 50 && !window.supabase?.createClient; attempt++) await new Promise(resolve => setTimeout(resolve, 100));
    if (!config || !window.supabase?.createClient) throw new Error('Service de connexion indisponible. Recharge la page.');
    supabaseClient = window.supabase.createClient(config.supabaseUrl, config.publishableKey);
  }

  function showAdmin(user) {
    currentUser = user;
    document.getElementById('signed-in-email').textContent = user.email || '';
    loginView.classList.add('hidden');
    adminView.classList.remove('hidden');
    loadPages();
  }

  async function verifyAdmin(session) {
    if (!session) return;
    const { data, error } = await supabaseClient.rpc('cms_is_admin');
    if (error || data !== true) {
      await supabaseClient.auth.signOut();
      statusLogin.textContent = 'Cette adresse ne fait pas partie des comptes administrateurs autorisés.';
      statusLogin.classList.add('error');
      return;
    }
    showAdmin(session.user);
  }

  function bindLogin() {
    document.getElementById('admin-email').value = config.adminEmail;
    document.getElementById('login-form').addEventListener('submit', async event => {
      event.preventDefault();
      statusLogin.textContent = 'Envoi du lien…';
      statusLogin.classList.remove('error');
      const email = document.getElementById('admin-email').value.trim().toLowerCase();
      if (email !== config.adminEmail) {
        statusLogin.textContent = 'Utilise l’adresse e-mail autorisée pour l’administration.';
        statusLogin.classList.add('error');
        return;
      }
      const { error } = await supabaseClient.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: `${location.origin}/admin` } });
      statusLogin.textContent = error ? 'Impossible d’envoyer le lien pour le moment. Vérifie la configuration e-mail Supabase.' : 'Lien envoyé. Ouvre l’e-mail sur cet appareil pour te connecter.';
      if (error) statusLogin.classList.add('error');
    });
  }

  async function loadPages() {
    const response = await fetch('/cms-pages.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Liste des pages indisponible.');
    const pages = await response.json();
    pageList.innerHTML = pages.map((page, index) => `<button class="page-choice${index === 0 ? ' active' : ''}" data-page="${esc(page.path)}">${esc(page.label)}</button>`).join('');
    pageList.addEventListener('click', event => {
      const button = event.target.closest('[data-page]');
      if (!button) return;
      pageList.querySelectorAll('.page-choice').forEach(item => item.classList.toggle('active', item === button));
      selectPage(pages.find(page => page.path === button.dataset.page));
    });
    if (pages.length) selectPage(pages[0]);
  }

  function getTextElements(root) {
    return [...root.querySelectorAll('h1,h2,h3,p,li,span,a,button,label')]
      .filter(el => !el.closest('nav,footer,script,style,[hidden],[aria-hidden="true"]') && el.children.length === 0 && el.textContent.trim());
  }

  function bilingualValue(element) {
    const fr = element.getAttribute('data-fr') ?? element.textContent.trim();
    const en = element.getAttribute('data-en') ?? fr;
    return { fr, en };
  }

  async function selectPage(page) {
    if (!page) return;
    currentPage = page;
    document.getElementById('page-title').textContent = page.label;
    document.getElementById('page-path').textContent = page.path;
    document.getElementById('open-page').href = page.path;
    preview.src = page.path;
    fields.innerHTML = '<p class="muted">Chargement du contenu…</p>';
    try {
      const htmlResponse = await fetch(page.file, { cache: 'no-store' });
      if (!htmlResponse.ok) throw new Error('Impossible de charger cette page.');
      pageHtml = new DOMParser().parseFromString(await htmlResponse.text(), 'text/html');
      const { data, error } = await supabaseClient.from('site_content_drafts').select('content').eq('page_slug', page.path).maybeSingle();
      if (error) throw error;
      const { data: published, error: publishedError } = await supabaseClient.from('site_content_published').select('content').eq('page_slug', page.path).maybeSingle();
      if (publishedError) throw publishedError;
      draft = { ...(published?.content || {}), ...(data?.content || {}) };
      renderFields();
    } catch (error) {
      fields.innerHTML = `<p class="notice error">${esc(error.message || 'Erreur au chargement.')}</p>`;
    }
  }

  function renderFields() {
    const main = pageHtml.querySelector('main') || pageHtml.body;
    const metaDescription = pageHtml.querySelector('meta[name="description"]')?.content || '';
    const textNodes = getTextElements(main);
    const images = [...main.querySelectorAll('img')];
    const title = draft.title ?? pageHtml.title;
    const description = draft.description ?? metaDescription;
    const contentTexts = draft.texts || {};
    const contentImages = draft.images || {};

    let markup = `<div class="field"><label for="cms-title">Titre de la page et aperçu Google</label><input id="cms-title" maxlength="180" value="${esc(title)}" /></div>`;
    markup += `<div class="field"><label for="cms-description">Description Google</label><textarea id="cms-description" maxlength="320">${esc(description)}</textarea></div>`;
    markup += '<div class="field"><label>Textes de la page</label><p class="muted">Les blocs complexes contenant des liens ou une mise en forme gardent leur structure.</p></div>';
    textNodes.forEach((element, index) => {
      const value = contentTexts[index] || bilingualValue(element);
      const fr = typeof value === 'string' ? value : value.fr;
      const en = typeof value === 'string' ? value : value.en;
      const label = `${element.tagName.toLowerCase()} · ${element.textContent.trim().slice(0, 64)}`;
      markup += `<div class="field"><label>${esc(label)}</label><div class="translation"><div><div class="lang">Français</div><textarea data-text-index="${index}" data-language="fr">${esc(fr)}</textarea></div><div><div class="lang">English</div><textarea data-text-index="${index}" data-language="en">${esc(en)}</textarea></div></div></div>`;
    });
    markup += `<div class="field"><label>Images de la page</label><p class="muted">JPEG, PNG, WebP ou AVIF · 10 Mo max</p></div>`;
    images.forEach((image, index) => {
      const value = contentImages[index] || { src: image.getAttribute('src') || '', alt: image.alt || '' };
      markup += `<div class="field"><div class="image-edit"><img data-image-preview="${index}" src="${esc(value.src)}" alt="" /><div><label>Image ${index + 1}</label><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" data-image-file="${index}" /><label for="image-url-${index}" style="margin-top:8px">Adresse de l’image</label><input id="image-url-${index}" data-image-src="${index}" value="${esc(value.src)}" /><label for="image-alt-${index}" style="margin-top:8px">Texte alternatif</label><input id="image-alt-${index}" data-image-alt="${index}" value="${esc(value.alt)}" /></div></div></div>`;
    });
    markup += '<div class="field"><label>Aperçu</label><p class="muted">L’aperçu inclut tes brouillons et n’est visible que dans cette session admin.</p></div>';
    fields.innerHTML = markup;
    fields.querySelector('#cms-title').addEventListener('input', event => { draft.title = event.target.value; sendPreview(); });
    fields.querySelector('#cms-description').addEventListener('input', event => { draft.description = event.target.value; sendPreview(); });
    fields.querySelectorAll('[data-text-index]').forEach(input => input.addEventListener('input', event => {
      const { textIndex, language } = event.target.dataset;
      const previous = draft.texts?.[textIndex] || bilingualValue(textNodes[Number(textIndex)]);
      draft.texts = { ...(draft.texts || {}), [textIndex]: { ...previous, [language]: event.target.value } };
      sendPreview();
    }));
    fields.querySelectorAll('[data-image-src],[data-image-alt]').forEach(input => input.addEventListener('input', event => {
      const index = event.target.dataset.imageSrc ?? event.target.dataset.imageAlt;
      const previous = draft.images?.[index] || { src: images[Number(index)]?.getAttribute('src') || '', alt: images[Number(index)]?.alt || '' };
      draft.images = { ...(draft.images || {}), [index]: { ...previous, [event.target.dataset.imageSrc !== undefined ? 'src' : 'alt']: event.target.value } };
      updateImagePreview(index);
      sendPreview();
    }));
    fields.querySelectorAll('[data-image-file]').forEach(input => input.addEventListener('change', uploadImage));
    document.getElementById('reload-page').onclick = () => selectPage(currentPage);
    document.getElementById('save-draft').onclick = () => saveDraft();
    document.getElementById('publish').onclick = () => publishPage();
    preview.onload = sendPreview;
    statusSave.textContent = '';
    sendPreview();
  }

  function updateImagePreview(index) {
    const image = draft.images?.[index];
    const previewImage = fields.querySelector(`[data-image-preview="${index}"]`);
    if (previewImage && image?.src) previewImage.src = image.src;
  }

  function currentContent() {
    const clean = JSON.parse(JSON.stringify(draft));
    clean.title = fields.querySelector('#cms-title')?.value || '';
    clean.description = fields.querySelector('#cms-description')?.value || '';
    clean.texts ||= {};
    fields.querySelectorAll('[data-text-index]').forEach(input => {
      clean.texts[input.dataset.textIndex] ||= {};
      clean.texts[input.dataset.textIndex][input.dataset.language] = input.value;
    });
    clean.images ||= {};
    fields.querySelectorAll('[data-image-src]').forEach(input => {
      const index = input.dataset.imageSrc;
      clean.images[index] ||= {};
      clean.images[index].src = input.value;
    });
    fields.querySelectorAll('[data-image-alt]').forEach(input => {
      const index = input.dataset.imageAlt;
      clean.images[index] ||= {};
      clean.images[index].alt = input.value;
    });
    return clean;
  }

  function sendPreview() {
    if (!currentPage || !preview.contentWindow) return;
    preview.contentWindow.postMessage({ type: 'mijah-cms-preview', content: currentContent() }, location.origin);
  }

  async function uploadImage(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type) || file.size > 10485760) {
      statusSave.textContent = 'Format non accepté ou fichier supérieur à 10 Mo.';
      statusSave.classList.add('error');
      input.value = '';
      return;
    }
    statusSave.classList.remove('error');
    statusSave.textContent = 'Envoi de la photo…';
    const extension = file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || 'webp';
    const objectPath = `${currentPage.path.replace(/\W+/g, '_').replace(/^_+|_+$/g, '') || 'home'}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabaseClient.storage.from(config.storageBucket).upload(objectPath, file, { contentType: file.type, cacheControl: '31536000', upsert: false });
    if (error) {
      statusSave.textContent = 'Échec de l’envoi. Vérifie que le backend CMS est activé.';
      statusSave.classList.add('error');
      return;
    }
    const { data } = supabaseClient.storage.from(config.storageBucket).getPublicUrl(objectPath);
    const index = input.dataset.imageFile;
    const src = fields.querySelector(`[data-image-src="${index}"]`);
    src.value = data.publicUrl;
    src.dispatchEvent(new Event('input', { bubbles: true }));
    statusSave.textContent = 'Photo ajoutée au brouillon. Enregistre ou publie la page.';
  }

  async function saveDraft() {
    statusSave.classList.remove('error');
    statusSave.textContent = 'Enregistrement…';
    const { error } = await supabaseClient.from('site_content_drafts').upsert({ page_slug: currentPage.path, content: currentContent(), updated_by: currentUser.id });
    statusSave.textContent = error ? 'Brouillon non enregistré. Vérifie le backend CMS.' : 'Brouillon enregistré.';
    if (error) statusSave.classList.add('error');
  }

  async function publishPage() {
    statusSave.classList.remove('error');
    statusSave.textContent = 'Publication…';
    const content = currentContent();
    const draftResult = await supabaseClient.from('site_content_drafts').upsert({ page_slug: currentPage.path, content, updated_by: currentUser.id });
    if (draftResult.error) {
      statusSave.textContent = 'Publication impossible : le brouillon n’a pas été enregistré.';
      statusSave.classList.add('error');
      return;
    }
    const { error } = await supabaseClient.from('site_content_published').upsert({ page_slug: currentPage.path, content, published_by: currentUser.id });
    statusSave.textContent = error ? 'Publication impossible. Vérifie le backend CMS.' : 'Publié sur le site.';
    if (error) statusSave.classList.add('error');
  }

  document.getElementById('signout').addEventListener('click', () => supabaseClient.auth.signOut().then(() => location.reload()));
  waitForSupabase().then(async () => {
    bindLogin();
    const { data } = await supabaseClient.auth.getSession();
    await verifyAdmin(data.session);
    supabaseClient.auth.onAuthStateChange((_event, session) => { if (session) verifyAdmin(session); });
  }).catch(error => { statusLogin.textContent = error.message; statusLogin.classList.add('error'); });
})();
