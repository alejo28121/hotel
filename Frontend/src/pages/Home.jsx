import { useState } from 'react'
import Header from '../components/Layout/Header'
import Footer from '../components/Layout/Footer'
import Hero from '../components/Hotel/Hero'
import HotelStory from '../components/Hotel/HotelStory'
import SearchBar from '../components/Booking/SearchBar'
import RoomList from '../components/Rooms/RoomList'
import RoomDialog from '../components/Rooms/RoomDialog'

export default function Home() {
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [search, setSearch] = useState(null)
  const [searchCount, setSearchCount] = useState(0)
  function findRooms(criteria) {
    setSearch(criteria)
    setSearchCount((value) => value + 1)
    requestAnimationFrame(() => {
      document.getElementById('habitaciones')?.scrollIntoView({ block: 'start' })
      document.getElementById('rooms-title')?.focus({ preventScroll: true })
    })
  }
  return <div id="inicio">
    <a className="skip-link" href="#habitaciones">Ir a las habitaciones</a>
    <Header />
    <main><Hero /><SearchBar onSearch={findRooms} />
      <RoomList key={searchCount} search={search} onSelect={setSelectedRoom} />
      <HotelStory />
    </main>
    <Footer />
    {selectedRoom && <RoomDialog room={selectedRoom} search={search} onClose={() => setSelectedRoom(null)} />}
  </div>
}
