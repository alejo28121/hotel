import { useState } from 'react'
import { rooms } from '../../Constants/hotel'
import { formatDay } from '../../services/booking'
import RoomCard from './RoomCard'

const categories = [['all', 'Todas'], ['room', 'Habitaciones'], ['suite', 'Suites']]

export default function RoomList({ search, onSelect }) {
  const [category, setCategory] = useState('all')
  const visible = rooms.filter((room) => (category === 'all' || room.category === category) && room.capacity >= (search?.guests || 1))
  return <section id="habitaciones" className="shell rooms-section" aria-labelledby="rooms-title">
    <p className="overline"><span />Las habitaciones</p>
    <div className="rooms-heading">
      <h2 id="rooms-title" tabIndex="-1">Elige tu <em>refugio.</em></h2>
      <div className="room-tabs" aria-label="Tipo de habitación" role="group">
        {categories.map(([value, label]) => <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}>{label}</button>)}
      </div>
    </div>
    {search && <p role="status" className="search-summary">{visible.length} {visible.length === 1 ? 'opción' : 'opciones'} para {search.guests} {search.guests === 1 ? 'persona' : 'personas'}{search.arrival ? ' · ' + formatDay(search.arrival) + ' – ' + formatDay(search.departure) : ''}</p>}
    <div className="room-grid">
      {visible.map((room) => <RoomCard key={room.id} room={room} onSelect={onSelect} />)}
    </div>
    {!visible.length && <div className="empty-list">En esta categoría no hay habitaciones para ese número de huéspedes. <button type="button" className="text-button" onClick={() => setCategory('all')}>Ver todas las categorías</button></div>}
  </section>
}
