import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Download } from "lucide-react";
import { emptySearch } from "../../Constants/hotel";
import {
  buildQuote,
  calculateStayTotal,
  countNights,
  downloadQuote,
  formatDay,
  formatPrice,
  localDay,
  nextDay,
  validateStay,
} from "../../services/booking";
import {
  canRequestReservation,
  requestReservation,
} from "../../services/reservations";

export default function ReservationForm({ room, search, onBack }) {
  const [stay, setStay] = useState(() => ({
    ...(search || emptySearch),
    guests: Math.min((search || emptySearch).guests, room.capacity),
  }));
  const [contact, setContact] = useState({ guestName: "", guestEmail: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [reference, setReference] = useState("");
  const [ratePlan, setRatePlan] = useState("FLEXIBLE");
  const request = useRef(null);
  const idempotency = useRef(null);
  const title = useRef(null);
  const today = localDay();
  const valid = !validateStay(stay, room.capacity, today);
  const nights = valid ? countNights(stay.arrival, stay.departure) : 0;
  const total = calculateStayTotal(room.nightlyRate, nights, ratePlan);
  useEffect(() => {
    title.current?.focus();
    return () => request.current?.abort();
  }, []);
  function update(next) {
    setStay(next);
    setError("");
    setSaved(false);
  }
  async function submit(event) {
    event.preventDefault();

    if (request.current) return;

    setError("");
    setSaved(false);

    const issue = validateStay(stay, room.capacity);
    if (issue) {
      setError(issue);
      return;
    }

    if (!canRequestReservation) {
      const quote = buildQuote(room, stay);
      const total = calculateStayTotal(quote.nightlyRate, quote.nights, ratePlan);

      downloadQuote({ ...quote, total });
      setSaved(true);
      return;
    }

    const guestName = contact.guestName.trim();
    if (!guestName) {
      setError("Escribe tu nombre.");
      return;
    }

    const booking = {
      roomTypeId: room.id,
      arrival: stay.arrival,
      departure: stay.departure,
      guests: stay.guests,
      guestName,
      guestEmail: contact.guestEmail.trim(),
      ratePlan,
    };

    const key = JSON.stringify(booking);
    if (idempotency.current?.key !== key) {
      idempotency.current = { key, id: crypto.randomUUID() };
    }

    const controller = new AbortController();
    request.current = controller;
    setBusy(true);

    try {
      const receipt = await requestReservation(
        booking,
        idempotency.current.id,
        controller.signal,
      );

      if (!controller.signal.aborted) {
        setReference(receipt);
      }
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(
          failure.message === "DATES_UNAVAILABLE"
            ? "La habitación ya no está disponible en esas fechas."
            : "No pudimos verificar tu solicitud. Puedes volver a intentarlo con los mismos datos.",
        );
      }
    } finally {
      request.current = null;

      if (!controller.signal.aborted) {
        setBusy(false);
      }
    }
  }
  if (reference)
    return (
      <div className="reservation-panel" role="status">
        <Check size={28} />
        <h2 id="room-title">Solicitud recibida.</h2>
        <p>
          {room.name} · {formatDay(stay.arrival)} – {formatDay(stay.departure)}
        </p>
        <p>
          Referencia del hotel <strong>{reference}</strong>
        </p>
      </div>
    );
  return (
    <div className="reservation-panel">
      <button
        type="button"
        className="back-link"
        onClick={onBack}
        disabled={busy}
      >
        <ArrowLeft size={16} /> Detalles
      </button>
      <p className="overline">
        <span />
        {room.name}
      </p>
      <h2 id="room-title" tabIndex="-1" ref={title}>
        Tu <em>estancia.</em>
      </h2>
      <form className="stay-form" onSubmit={submit}>
        <div className="date-pair">
          <label>
            Llegada
            <input
              type="date"
              required
              min={today}
              value={stay.arrival}
              onInput={(event) => {
                const arrival = event.target.value;
                update({
                  ...stay,
                  arrival,
                  departure: arrival < stay.departure ? stay.departure : "",
                });
              }}
            />
          </label>
          <label>
            Salida
            <input
              type="date"
              required
              min={nextDay(stay.arrival >= today ? stay.arrival : today)}
              value={stay.departure}
              onInput={(event) =>
                update({ ...stay, departure: event.target.value })
              }
            />
          </label>
        </div>
        <label>
          Huéspedes
          <select
            value={stay.guests}
            onChange={(event) =>
              update({ ...stay, guests: Number(event.target.value) })
            }
          >
            {Array.from({ length: room.capacity }, (_, i) => (
              <option value={i + 1} key={i}>
                {i + 1} {i === 0 ? "persona" : "personas"}
              </option>
            ))}
          </select>
        </label>
        <label>
        Plan de tarifa
        <select
          value={ratePlan}
          onChange={(event) => setRatePlan(event.target.value)}
          disabled={busy}
        >
          <option value="FLEXIBLE">Flexible</option>
          <option value="NON_REFUNDABLE">No reembolsable · 10 % de descuento</option>
        </select>
      </label>
        {canRequestReservation && (
          <>
            <label>
              Nombre
              <input
                autoComplete="name"
                maxLength={100}
                required
                value={contact.guestName}
                onChange={(e) =>
                  setContact({ ...contact, guestName: e.target.value })
                }
              />
            </label>
            <label>
              Correo electrónico
              <input
                autoComplete="email"
                type="email"
                maxLength={254}
                required
                value={contact.guestEmail}
                onChange={(e) =>
                  setContact({ ...contact, guestEmail: e.target.value })
                }
              />
            </label>
          </>
        )}
        <div className="stay-total" aria-live="polite">
          <div>
            <span>Total estimado</span>
            <small>
              {nights
                ? nights +
                  (nights === 1 ? " noche" : " noches") +
                  " × " +
                  formatPrice(room.nightlyRate)
                : formatPrice(room.nightlyRate) + " COP por noche"}
            </small>
          </div>
          <strong>
            {nights ? formatPrice(total) : "—"}
          </strong>
        </div>
        <p className="form-note">
          {canRequestReservation
            ? "El hotel verificará las fechas al recibir tu solicitud."
            : "Puedes descargar esta cotización. La disponibilidad y la reserva quedan pendientes de confirmación por el hotel."}
        </p>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <button type="submit" className="button wide" disabled={busy}>
          {busy
            ? "Enviando…"
            : canRequestReservation
              ? "Solicitar reserva"
              : "Descargar cotización"}
          {canRequestReservation ? (
            <ArrowRight size={17} />
          ) : (
            <Download size={17} />
          )}
        </button>
        {saved && (
          <p className="form-note" role="status">
            Tu cotización está lista para guardar.
          </p>
        )}
      </form>
    </div>
  );
}
