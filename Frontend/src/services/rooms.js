import { apiFetch } from "./api.js";

export async function getRoomTypes(signal) {
    const response = await apiFetch("/room-types", { signal });

    if (!response.ok) {
        throw new Error("ROOM_CATALOG_UNAVAILABLE");
    }

    return response.json();
}

export async function getRoomTypeBySlug(slug, signal) {
    const response = await apiFetch("/room-types/" + encodeURIComponent(slug), {
        signal,
    });

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error("ROOM_DETAIL_UNAVAILABLE");
    }

    return response.json();
}
