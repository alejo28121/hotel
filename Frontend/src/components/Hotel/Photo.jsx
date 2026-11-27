import { photos } from '../../Constants/hotel'

export default function Photo({ name, sizes, priority = false, ...props }) {
  const photo = photos[name]
  return <img
    src={'/images/' + name + '.webp'}
    srcSet={'/images/' + name + '-sm.webp ' + (photo.smallWidth || 580) + 'w, /images/' + name + '.webp ' + photo.width + 'w'}
    sizes={sizes} alt={photo.alt} width={photo.width} height={photo.height}
    loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined}
    decoding="async" {...props}
  />
}
