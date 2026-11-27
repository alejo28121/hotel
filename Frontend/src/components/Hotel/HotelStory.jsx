import { Coffee, TreeDeciduous } from 'lucide-react'
import Photo from './Photo'

export default function HotelStory() {
  return <section id="hotel" className="hotel-story" aria-labelledby="hotel-title">
    <div className="shell story-inner">
      <div className="story-photo"><Photo name="terrace" sizes="(max-width: 720px) 92vw, 48vw" /></div>
      <div className="story-copy">
        <p className="overline"><span />El hotel</p>
        <h2 id="hotel-title">Una casa abierta<br /><em>al paisaje.</em></h2>
        <p>La terraza mira al valle. El salón se abre al jardín. En Casa Bruma, cada espacio invita a acercarse al paisaje del Eje Cafetero y compartir un café sin mirar el reloj.</p>
        <ul className="story-details"><li><Coffee size={20} /> Café de la región</li><li><TreeDeciduous size={20} /> Jardines y terrazas</li></ul>
      </div>
    </div>
  </section>
}
