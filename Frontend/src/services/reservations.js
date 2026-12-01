import { apiFetch, csrfHeader } from "./api.js";

// A same-API path supplied by the operator when the public reservation module exists.
const reservationPath = import.meta.env?.VITE_RESERVATION_PATH?.trim();
export const canRequestReservation = Boolean(
  reservationPath && /^\/(?!\/)/.test(reservationPath),
);

export async function requestReservation(
  { roomTypeId, arrival, departure, guests, guestName, guestEmail, ratePlan },
  requestId,
  signal,
) {
  if (!canRequestReservation) throw new Error("RESERVATIONS_UNAVAILABLE");
  const csrf = await csrfHeader(signal);
  const response = await apiFetch(reservationPath, {
    method: "POST",
    signal,
    headers: {
      ...csrf,
      Accept: "application/json",
      "Content-Type": "application/json",
      "Idempotency-Key": requestId,
    },
    body: JSON.stringify({
      roomTypeId,
      arrival,
      departure,
      guests,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      ratePlan,
    }),
  });
  if (response.status === 409) throw new Error("DATES_UNAVAILABLE");
  if (!response.ok) throw new Error("RESERVATION_FAILED");
  const result = await response.json();
  if (typeof result.reference !== "string" || !result.reference.trim())
    throw new Error("RESERVATION_FAILED");
  return result.reference;
}
