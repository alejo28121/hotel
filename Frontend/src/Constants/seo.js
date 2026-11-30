export const pages = {
  '/': {
    title: 'Casa Bruma · Hotel boutique en el Eje Cafetero',
    description: 'Descubre las habitaciones de Casa Bruma, un hotel boutique entre montañas en Colombia. Explora las galerías y calcula tu estancia en pesos colombianos.',
  },
  '/login': { title: 'Acceso del personal · Casa Bruma', description: 'Acceso del equipo de administración de Casa Bruma.' },
  '/dashboard': { title: 'Administración · Casa Bruma', description: 'Panel privado de administración del hotel.' },
}
const notFound = { title: 'Página no encontrada · Casa Bruma', description: 'Volver al inicio de Casa Bruma.' }

export function siteOrigin(value) {
  if (!value) return ''
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Expected an HTTPS site origin.')
  return url.origin
}

export function pageMetadata(path, publicOrigin, previewOrigin) {
  const { title, description } = pages[path] || notFound
  const home = path === '/'
  const origin = publicOrigin || previewOrigin
  const url = home && origin ? origin + '/' : ''
  const image = url ? url + 'images/hero-hotel.webp' : ''
  const tags = {
    description,
    robots: home && publicOrigin ? 'index,follow' : 'noindex,nofollow',
    'og:locale': 'es_CO', 'og:type': 'website', 'og:title': title, 'og:description': description,
    'og:url': url, 'og:image': image, 'og:image:alt': image ? 'Casa Bruma frente a las montañas del Eje Cafetero' : '',
    'twitter:card': home ? 'summary_large_image' : 'summary', 'twitter:title': title,
    'twitter:description': description, 'twitter:image': image,
  }
  const hotel = home ? {
    '@context': 'https://schema.org', '@type': 'Hotel', name: 'Casa Bruma', description,
    ...(url && { url, image }), address: { '@type': 'PostalAddress', addressCountry: 'CO' },
  } : null
  return { title, tags, canonical: home && publicOrigin ? publicOrigin + '/' : '', hotel }
}
