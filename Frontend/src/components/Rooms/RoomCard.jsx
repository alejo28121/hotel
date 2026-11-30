import { ArrowUpRight, Maximize, UsersRound } from 'lucide-react'
import { formatPrice } from '../../services/booking'
import Photo from '../Hotel/Photo'

export default function RoomCard({ room, onSelect }) {
  return <article className="room-card">
    <div className="card-photo">
      <Photo name={room.photos[0]} sizes="(max-width: 650px) 92vw, (max-width: 950px) 46vw, 32vw" />
      <span className="photo-tag">{room.view}</span>
    </div>
    <div className="card-body">
      <h3><button className="card-trigger" type="button" aria-label={'Ver ' + room.name} onClick={() => onSelect(room)}>{room.name}</button></h3>
      <div className="room-specs"><span><UsersRound size={15} />{room.capacity} huéspedes</span><i /><span><Maximize size={14} />{room.area} m²</span></div>
      <div className="card-bottom"><span><b>{formatPrice(room.nightlyRate)}</b> <small>COP / noche</small></span><span className="card-arrow"><ArrowUpRight size={18} /></span></div>
    </div>
  </article>
}
