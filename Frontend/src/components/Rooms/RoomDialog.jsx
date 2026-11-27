import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BedDouble, ChevronLeft, ChevronRight, Maximize, UsersRound, X } from 'lucide-react'
import { photos } from '../../Constants/hotel'
import { formatPrice } from '../../services/booking'
import Photo from '../Hotel/Photo'
import ReservationForm from '../Booking/ReservationForm'

export default function RoomDialog({ room, search, onClose }) {
  const dialog = useRef(null)
  const chooseButton = useRef(null)
  const [index, setIndex] = useState(0)
  const [booking, setBooking] = useState(false)
  const source = room.photos[index]
  useEffect(() => {
    const node = dialog.current
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    node.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      node.close()
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true })
    }
  }, [])
  function move(direction) {
    setIndex((previous) => (previous + direction + room.photos.length) % room.photos.length)
  }
  return <dialog className="room-dialog" ref={dialog} aria-labelledby="room-title"
    onCancel={(event) => { event.preventDefault(); onClose() }}
    onClick={(event) => { if (event.target === dialog.current) onClose() }}
    onKeyDown={(event) => {
      if (booking) return
      if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
      if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
    }}>
    <div className={'dialog-layout' + (booking ? ' is-booking' : '')}>
      <div className="detail-photo">
        <Photo name={source} sizes="(max-width: 700px) 100vw, 50vw" priority />
        <button type="button" className="photo-close icon-button" onClick={onClose} aria-label="Cerrar habitación"><X size={19} /></button>
        {!booking && <div className="gallery-controls">
          <button type="button" className="icon-button" aria-label="Foto anterior" onClick={() => move(-1)}><ChevronLeft size={19} /></button>
          <span aria-live="polite">{index + 1} / {room.photos.length}</span>
          <button type="button" className="icon-button" aria-label="Foto siguiente" onClick={() => move(1)}><ChevronRight size={19} /></button>
        </div>}
      </div>
      {booking ? <ReservationForm room={room} search={search} onBack={() => {
        setBooking(false)
        requestAnimationFrame(() => chooseButton.current?.focus())
      }} /> : <div className="detail-panel">
        <p className="overline"><span />{room.view}</p>
        <h2 id="room-title">{room.name}</h2>
        <div className="detail-chips"><span><UsersRound />{room.capacity} huéspedes</span><span><Maximize />{room.area} m²</span><span><BedDouble />{room.bed}</span></div>
        <p className="detail-description">{room.description}</p>
        <h3>Galería</h3>
        <div className="thumbnails">{room.photos.map((item, i) => <button type="button" key={item} aria-label={'Ver foto ' + (i + 1) + ', ' + photos[item].label} aria-pressed={i === index} onClick={() => setIndex(i)}>
          <img src={'/images/' + item + '-sm.webp'} width="84" height="60" alt="" />
        </button>)}</div>
        <div className="detail-price"><span>Por noche</span><strong>{formatPrice(room.nightlyRate)} <small>COP</small></strong></div>
        <button type="button" ref={chooseButton} className="button wide" onClick={() => setBooking(true)}>Elegir habitación <ArrowRight size={17} /></button>
      </div>}
    </div>
  </dialog>
}
