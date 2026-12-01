const money = new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'COP', maximumFractionDigits: 0,
})
const dayFormat = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const datePattern = /^\d{4}-\d{2}-\d{2}$/
const dayMs = 86400000

export function formatPrice(value) {
  return money.format(value)
}

export function localDay(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

function dateValue(day) {
  if (!datePattern.test(day)) return NaN
  const timestamp = Date.parse(day + 'T00:00:00Z')
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== day) return NaN
  return timestamp
}

export function nextDay(day) {
  const time = dateValue(day)
  return Number.isFinite(time) ? new Date(time + dayMs).toISOString().slice(0, 10) : ''
}

export function formatDay(day) {
  return dayFormat.format(dateValue(day))
}

export function countNights(arrival, departure) {
  return (dateValue(departure) - dateValue(arrival)) / dayMs
}

export function validateStay({ arrival, departure, guests }, capacity, today = localDay()) {
  if (!Number.isFinite(dateValue(arrival)) || arrival < today) return 'Elige una llegada a partir de hoy.'
  if (!(countNights(arrival, departure) > 0)) return 'La salida debe ser posterior a la llegada.'
  if (!Number.isInteger(guests) || guests < 1 || guests > capacity) return 'Revisa el número de huéspedes para esta habitación.'
  return ''
}

export function buildQuote(room, stay, today = localDay()) {
  const error = validateStay(stay, room.capacity, today)
  if (error) throw new Error(error)
  const nights = countNights(stay.arrival, stay.departure)
  return { ...stay, roomName: room.name, roomId: room.id, nightlyRate: room.nightlyRate, nights, total: nights * room.nightlyRate }
}

export function calculateStayTotal(nightlyRate, nights, ratePlan) {
  const subtotal = nightlyRate * nights;

  if (ratePlan === "NON_REFUNDABLE") {
    return Math.floor((subtotal * 9 + 5) / 10);
  }

  return subtotal;
}

export function downloadQuote(quote) {
  const lines = [
    'Casa Bruma · Cotización de estancia', '', quote.roomName,
    'Llegada: ' + formatDay(quote.arrival), 'Salida: ' + formatDay(quote.departure),
    'Huéspedes: ' + quote.guests, 'Noches: ' + quote.nights,
    'Valor por noche: ' + formatPrice(quote.nightlyRate),
    'Total estimado: ' + formatPrice(quote.total) + ' COP', '',
    'Cotización sujeta a confirmación de disponibilidad por el hotel.',
  ]
  const url = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'Casa-Bruma-' + quote.roomId + '-' + quote.arrival + '.txt'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
