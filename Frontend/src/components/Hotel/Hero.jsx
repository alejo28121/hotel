import { useState } from "react";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { heroSlides } from "../../Constants/hotel";
import Header from "../Layout/Header";
import Photo from "./Photo";

export default function Hero() {
  const [index, setIndex] = useState(0);
  const slide = heroSlides[index];
  const move = (direction) =>
    setIndex(
      (current) =>
        (current + direction + heroSlides.length) % heroSlides.length,
    );
  return (
    <section className="hero" aria-label="Casa Bruma">
      <Header />
      <Photo
        key={slide.photo}
        name={slide.photo}
        className="hero-image"
        sizes="100vw"
        priority
      />
      <div className="hero-shade" />
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="location">
            <MapPin size={15} /> Eje Cafetero, Colombia
          </p>
          <h1>
            El arte de
            <br />
            <em>habitar la calma.</em>
          </h1>
          <p className="hero-intro">
            Una casa entre montañas, jardines y el aroma del café.
          </p>
        </div>
        <div className="hero-gallery" aria-label="Fotografías del hotel">
          <span className="slide-caption" aria-live="polite">
            <b>{String(index + 1).padStart(2, "0")}</b>
            <span className="slide-line" />
            {slide.label}
          </span>
          <button
            className="hero-arrow"
            type="button"
            aria-label="Foto anterior del hotel"
            onClick={() => move(-1)}
          >
            <ArrowLeft size={17} />
          </button>
          <button
            className="hero-arrow"
            type="button"
            aria-label="Foto siguiente del hotel"
            onClick={() => move(1)}
          >
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
