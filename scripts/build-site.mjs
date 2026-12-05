import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateMetaCatalog } from './generate-meta-catalog.mjs';
import { generateSitemap } from './generate-sitemap.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');

if (path.dirname(output) !== root || path.basename(output) !== 'dist') {
  throw new Error(`Refusing to clean unexpected output path: ${output}`);
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

const rootFiles = await readdir(root, { withFileTypes: true });
const allowedExtensions = new Set(['.html']);
const allowedFiles = new Set([
  '_redirects',
  '_headers',
  'BingSiteAuth.xml',
  'cart.js',
  'cms-config.js',
  'consent.js',
  'admin-cms.js',
  'site-cms.js',
  'supabase-client.js',
  'favicon.png',
  'lang.js',
  'llms.txt',
  'output.css',
  'robots.txt',
  '04fadf5d466d34f519e9a95b78627bec.txt', // IndexNow key
]);

// Drafts with unfilled legal placeholders must never go live.
// newsletter-welcome-email.html is a Brevo email template, not a site page.
const draftFiles = new Set(['mentions-legales.html', 'newsletter-welcome-email.html']);
const excludedCmsPages = new Set([...draftFiles, 'admin.html', '404.html', 'merci.html']);
const cmsPages = [];

for (const entry of rootFiles) {
  if (!entry.isFile()) continue;
  if (draftFiles.has(entry.name)) continue;
  if (!allowedFiles.has(entry.name) && !allowedExtensions.has(path.extname(entry.name))) continue;
  const source = path.join(root, entry.name);
  if (entry.name.endsWith('.html') && entry.name !== 'admin.html') {
    let html = await readFile(source, 'utf8');
    if (!excludedCmsPages.has(entry.name)) {
      const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1];
      const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]*>/g, '').trim();
      if (canonical) {
        const url = new URL(canonical);
        if (url.hostname === 'mijah.fr' || url.hostname === 'www.mijah.fr') {
          cmsPages.push({ path: url.pathname.replace(/\/$/, '') || '/', file: `/${entry.name}`, label: title || entry.name });
        }
      }
    }
    if (!excludedCmsPages.has(entry.name) && !/<script[^>]+src=["']\/site-cms\.js["']/i.test(html)) {
      const scripts = '\n  <script src="/cms-config.js" defer></script>\n  <script src="/site-cms.js" defer></script>\n';
      html = html.replace(/<\/body>/i, `${scripts}</body>`);
    }
    await writeFile(path.join(output, entry.name), html);
  } else {
    await cp(source, path.join(output, entry.name));
  }
}

await writeFile(path.join(output, 'cms-pages.json'), JSON.stringify(cmsPages.sort((a, b) => a.path.localeCompare(b.path)), null, 2));

await cp(path.join(root, 'photosAndvideos'), path.join(output, 'photosAndvideos'), {
  recursive: true,
});
await cp(path.join(root, 'fonts'), path.join(output, 'fonts'), { recursive: true });

await generateMetaCatalog(root, path.join(output, 'meta-catalog.csv'));
const sitemapCount = await generateSitemap(root, path.join(output, 'sitemap.xml'), draftFiles);
console.log(`sitemap.xml: ${sitemapCount} URLs`);

console.log('Built public site in dist/');
