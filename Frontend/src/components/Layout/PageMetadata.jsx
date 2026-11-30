import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { pageMetadata, siteOrigin } from '../../Constants/seo'

const publicOrigin = siteOrigin(import.meta.env.VITE_SITE_URL)
const previewOrigin = siteOrigin(import.meta.env.VITE_PREVIEW_ORIGIN)

export default function PageMetadata() {
  const { pathname } = useLocation()
  useEffect(() => {
    const path = pathname.replace(/\/+$/, '') || '/'
    const metadata = pageMetadata(path, publicOrigin, previewOrigin)
    document.title = metadata.title
    for (const [name, content] of Object.entries(metadata.tags)) {
      const attr = name.startsWith('og:') ? 'property' : 'name'
      let node = document.head.querySelector('meta[' + attr + '="' + name + '"]')
      if (!content) { node?.remove(); continue }
      if (!node) {
        node = document.createElement('meta')
        node.setAttribute(attr, name)
        document.head.append(node)
      }
      node.content = content
    }
    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (metadata.canonical) {
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical) }
      canonical.href = metadata.canonical
    } else canonical?.remove()
    let schema = document.getElementById('hotel-schema')
    if (metadata.hotel) {
      if (!schema) {
        schema = document.createElement('script')
        schema.type = 'application/ld+json'
        schema.id = 'hotel-schema'
        document.head.append(schema)
      }
      schema.textContent = JSON.stringify(metadata.hotel)
    } else schema?.remove()
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}
