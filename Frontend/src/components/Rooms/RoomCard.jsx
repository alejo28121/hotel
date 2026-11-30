import { ArrowUpRight, Maximize, UsersRound } from "lucide-react";
import { formatPrice } from "../../services/booking";


export default function RoomCard({ room, onSelect }) {
  return (
    <article className="room-card">
      <div className="card-photo">
        {room.coverImagePath && (
          <img
            src={room.coverImagePath}
            alt={room.name}
            loading="lazy"
            decoding="async"
          />
        )}
        <span className="photo-tag">{room.view}</span>
      </div>
      <div className="card-body">
        <h3>
          <button
            className="card-trigger"
            type="button"
            aria-label={"Ver " + room.name}
            onClick={() => onSelect(room)}
          >
            {room.name}
          </button>
        </h3>
        <div className="room-specs">
          <span>
            <UsersRound size={15} />
            {room.capacity} huéspedes
          </span>
          <i />
          <span>
            <Maximize size={14} />
            {room.areaM2} m²
          </span>
        </div>
        <div className="card-bottom">
          <span>
            <b>{formatPrice(room.nightlyRateCop)}</b> <small>COP / noche</small>
          </span>
          <span className="card-arrow">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </div>
    </article>
  );
}
