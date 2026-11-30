import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createServer, loadEnv } from 'vite'
import { pageMetadata, pages, siteOrigin } from '../src/Constants/seo.js'

const template = await readFile('dist/index.html', 'utf8')
const env = loadEnv('production', process.cwd(), '')
const origin = siteOrigin(env.VITE_SITE_URL)
const previewOrigin = siteOrigin(env.VITE_PREVIEW_ORIGIN)
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

function head({ title, tags, canonical, hotel }) {
  const lines = ['<title>' + escape(title) + '</title>']
  for (const [name, content] of Object.entries(tags)) {
    if (!content) continue
    const attr = name.startsWith('og:') ? 'property' : 'name'
    lines.push('<meta ' + attr + '="' + name + '" content="' + escape(content) + '">')
  }
  if (canonical) lines.push('<link rel="canonical" href="' + escape(canonical) + '">')
  if (hotel) lines.push('<script id="hotel-schema" type="application/ld+json">' + JSON.stringify(hotel).replaceAll('<', '\\u003c') + '</script>')
  return lines.join('\n    ')
}

const server = await createServer({ mode: 'production', appType: 'custom', server: { middlewareMode: true, hmr: false } })
try {
  const { render } = await server.ssrLoadModule('/src/entry-server.jsx')
  for (const path of [...Object.keys(pages), '/404']) {
    const metadata = pageMetadata(path, origin, previewOrigin)
    const html = template.replace(/<!--page-meta-start-->[\s\S]*?<!--page-meta-end-->/, () => head(metadata))
      .replace('<div id="root"></div>', () => '<div id="root" data-route="' + path + '">' + render(path) + '</div>')
    const dir = path === '/404' ? 'dist' : join('dist', path)
    await mkdir(dir, { recursive: true })
    await writeFile(join(dir, path === '/404' ? '404.html' : 'index.html'), html)
  }
} finally { await server.close() }

const robots = origin ? 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n' : 'User-agent: *\nDisallow: /\n'
await writeFile('dist/robots.txt', robots)
if (origin) await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + escape(origin) + '/</loc></url></urlset>\n')
