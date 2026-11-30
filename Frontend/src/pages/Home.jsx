import { useEffect, useRef, useState } from "react";
import Footer from "../components/Layout/Footer";
import Hero from "../components/Hotel/Hero";
import HotelStory from "../components/Hotel/HotelStory";
import SearchBar from "../components/Booking/SearchBar";
import RoomList from "../components/Rooms/RoomList";
import RoomDialog from "../components/Rooms/RoomDialog";
import { getRoomTypeBySlug } from "../services/rooms";

export default function Home() {
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [search, setSearch] = useState(null);
  const [searchCount, setSearchCount] = useState(0);
  const [roomMessage, setRoomMessage] = useState("");
  const detailRequest = useRef(null);

  useEffect(() => {
    return () => detailRequest.current?.abort();
  }, []);

  function findRooms(criteria) {
    detailRequest.current?.abort();
    setRoomMessage("");
    setSearch(criteria);
    setSearchCount((value) => value + 1);

    requestAnimationFrame(() => {
      document
        .getElementById("habitaciones")
        ?.scrollIntoView({ block: "start" });
      document.getElementById("rooms-title")?.focus({ preventScroll: true });
    });
  }

  async function openRoom(summary) {
    detailRequest.current?.abort();

    const controller = new AbortController();
    detailRequest.current = controller;
    setRoomMessage(`Cargando ${summary.name}…`);

    try {
      const detail = await getRoomTypeBySlug(summary.slug, controller.signal);

      if (controller.signal.aborted) return;

      if (!detail) {
        setRoomMessage("Esta habitación ya no está disponible.");
        return;
      }

      setSelectedRoom({
        ...detail,
        nightlyRate: detail.nightlyRateCop,
      });
      setRoomMessage("");
    } catch {
      if (!controller.signal.aborted) {
        setRoomMessage("No pudimos cargar la habitación. Inténtalo de nuevo.");
      }
    }
  }

  return (
    <div id="inicio">
      <a className="skip-link" href="#habitaciones">
        Ir a las habitaciones
      </a>

      <main>
        <Hero />
        <SearchBar onSearch={findRooms} />

        <RoomList key={searchCount} search={search} onSelect={openRoom} />
        <div className="shell" role="status">
          {roomMessage && <p>{roomMessage}</p>}
        </div>

        <HotelStory />
      </main>

      <Footer />

      {selectedRoom && (
        <RoomDialog
          room={selectedRoom}
          search={search}
          onClose={() => setSelectedRoom(null)}
        />
      )}
    </div>
  );
}