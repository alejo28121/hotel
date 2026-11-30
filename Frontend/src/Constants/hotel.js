export const photos = {
  'hero-hotel': { alt: 'Pabellón de madera y piscina frente a las montañas del Eje Cafetero', label: 'La casa', width: 1672, height: 941, smallWidth: 800 },
  'room-jardin': { alt: 'Habitación con cama doble y ventanal abierto a un jardín de helechos', label: 'La habitación', width: 1280, height: 853 },
  'room-terraza': { alt: 'Dormitorio de madera con terraza privada y vistas al valle', label: 'La habitación', width: 1280, height: 853 },
  'room-suite': { alt: 'Suite con sala de estar, butaca terracota y vista a la montaña', label: 'La suite', width: 1280, height: 720 },
  terrace: { alt: 'Terraza cubierta con sillones y vista sobre las colinas', label: 'La terraza de la casa', width: 1280, height: 853 },
  lounge: { alt: 'Salón común con sofás de lino junto a un ventanal con vista al valle', label: 'El salón de la casa', width: 1280, height: 853 },
  bath: { alt: 'Lavamanos de piedra y espejo redondo junto al jardín interior', label: 'Detalle del baño', width: 1280, height: 853 },
}

export const heroSlides = [
  { photo: 'hero-hotel', label: 'La casa' },
  { photo: 'terrace', label: 'La terraza' },
  { photo: 'lounge', label: 'El salón' },
]

export const rooms = [
  {
    id: 'jardin', name: 'Habitación Jardín', category: 'room', view: 'Vista al jardín',
    capacity: 2, area: 28, bed: '1 cama queen', nightlyRate: 380000,
    description: 'Un refugio íntimo entre helechos. El ventanal de piso a techo acerca el jardín a la cama, con madera natural y luz suave para despertar despacio.',
    photos: ['room-jardin', 'bath', 'lounge'],
  },
  {
    id: 'terraza', name: 'Habitación Terraza', category: 'room', view: 'Terraza privada',
    capacity: 2, area: 35, bed: '1 cama king', nightlyRate: 490000,
    description: 'Abre las puertas al valle desde tu propia terraza. Una cama king y un rincón al aire libre hacen espacio para el café de la mañana o una tarde de lectura.',
    photos: ['room-terraza', 'terrace', 'lounge'],
  },
  {
    id: 'bruma', name: 'Suite Bruma', category: 'suite', view: 'Vista al valle',
    capacity: 4, area: 54, bed: '1 king y 1 sofá cama', nightlyRate: 690000,
    description: 'La estancia más amplia de la casa reúne un dormitorio y una sala con sofá cama. Los ventanales enmarcan las montañas y dejan entrar la última luz de la tarde.',
    photos: ['room-suite', 'bath', 'terrace'],
  },
]

export const MAX_GUESTS = Math.max(...rooms.map((room) => room.capacity))
export const emptySearch = { arrival: '', departure: '', guests: 2 }
