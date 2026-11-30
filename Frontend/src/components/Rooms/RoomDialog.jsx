import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Maximize,
  UsersRound,
  X,
} from "lucide-react";
import { formatPrice } from "../../services/booking";
import ReservationForm from "../Booking/ReservationForm";

export default function RoomDialog({ room, search, onClose }) {
  const dialog = useRef(null);
  const chooseButton = useRef(null);
  const [index, setIndex] = useState(0);
  const [booking, setBooking] = useState(false);

  const photos = room.photos;
  const currentPhoto = photos[index];
  const hasMultiplePhotos = photos.length > 1;

  useEffect(() => {
    const node = dialog.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    node.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      node.close();
      document.body.style.overflow = previousOverflow;

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  function move(direction) {
    setIndex((previous) => (previous + direction + photos.length) % photos.length);
  }

  function handleKeyDown(event) {
    if (booking || !hasMultiplePhotos) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    }
  }

  function backToDetails() {
    setBooking(false);
    requestAnimationFrame(() => chooseButton.current?.focus());
  }

  return (
    <dialog
      className="room-dialog"
      ref={dialog}
      aria-labelledby="room-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div className={"dialog-layout" + (booking ? " is-booking" : "")}>
        <div className="detail-photo">
          {currentPhoto && (
            <img src={currentPhoto.imagePath} alt={currentPhoto.altText} />
          )}

          <button
            type="button"
            className="photo-close icon-button"
            onClick={onClose}
            aria-label="Cerrar habitación"
          >
            <X size={19} />
          </button>

          {!booking && hasMultiplePhotos && (
            <div className="gallery-controls">
              <button
                type="button"
                className="icon-button"
                aria-label="Foto anterior"
                onClick={() => move(-1)}
              >
                <ChevronLeft size={19} />
              </button>

              <span aria-live="polite">
                {index + 1} / {photos.length}
              </span>

              <button
                type="button"
                className="icon-button"
                aria-label="Foto siguiente"
                onClick={() => move(1)}
              >
                <ChevronRight size={19} />
              </button>
            </div>
          )}
        </div>

        {booking ? (
          <ReservationForm room={room} search={search} onBack={backToDetails} />
        ) : (
          <div className="detail-panel">
            <p className="overline">
              <span />
              {room.viewLabel}
            </p>

            <h2 id="room-title">{room.name}</h2>

            <div className="detail-chips">
              <span><UsersRound /> {room.capacity} huéspedes</span>
              <span><Maximize /> {room.areaM2} m²</span>
              <span><BedDouble /> {room.bedDescription}</span>
            </div>

            <p className="detail-description">{room.description}</p>

            {photos.length > 0 && (
              <>
                <h3>Galería</h3>
                <div className="thumbnails">
                  {photos.map((photo, photoIndex) => (
                    <button
                      type="button"
                      key={`${photoIndex}-${photo.imagePath}`}
                      aria-label={`Ver foto ${photoIndex + 1}: ${photo.altText}`}
                      aria-pressed={photoIndex === index}
                      onClick={() => setIndex(photoIndex)}
                    >
                      <img
                        src={photo.imagePath}
                        width="84"
                        height="60"
                        alt=""
                      />
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className="detail-price">
              <span>Por noche</span>
              <strong>
                {formatPrice(room.nightlyRateCop)} <small>COP</small>
              </strong>
            </div>

            <button
              type="button"
              ref={chooseButton}
              className="button wide"
              onClick={() => setBooking(true)}
            >
              Elegir habitación <ArrowRight size={17} />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}