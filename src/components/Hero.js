import React, { useEffect, useRef } from "react";
import Building from "./Building";
import Seismograph from "./Seismograph";
import { getEra } from "../data/eras";
import { useStreet } from "../motion/hooks";
import { periodOf } from "../motion/street";

const MIN_YEAR = 1950;
const MAX_YEAR = new Date().getFullYear();
const MAX_FLOORS = 20;
const SETTLE_MS = 1150;
const periodFormat = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function Hero({ year, floors, onYearChange, onFloorsChange, onStart }) {
  const era = getEra(year);
  const [street, shaking] = useStreet();
  const kerbRef = useRef(null);

  // Bordür de zeminle birlikte kayar.
  useEffect(() => street.onFrame((seconds, roof, groundX) => {
    kerbRef.current.style.backgroundPositionX = `${groundX.toFixed(1)}px`;
  }), [street]);

  // Sokak tamamlanınca binalar bir kez hafifçe yerine oturur.
  useEffect(() => {
    const timer = setTimeout(() => street.pushAll(6), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [street]);

  return (
    <section className="hero">
      <div className="hero-inner">
        <div className="hero-copy">
          <h1>Binanızı depremden önce tanıyın.</h1>
          <p className="hero-lead">
            Konumu, yapım yılını ve kat sayısını girin. Binanız için A’dan F’ye bir ön değerlendirme notu alın. Ücretsiz, kayıt istemiyor.
          </p>

          <div className="hero-controls">
            <div className="hero-control">
              <label htmlFor="heroYear">Binanız hangi yıl yapıldı?</label>
              <div className="year-row">
                <input
                  id="heroYear"
                  type="range"
                  min={MIN_YEAR}
                  max={MAX_YEAR}
                  value={year}
                  onChange={(event) => onYearChange(Number(event.target.value))}
                />
                <output htmlFor="heroYear">{year}</output>
              </div>
            </div>

            <div className="hero-control" role="group" aria-labelledby="heroFloorsLabel">
              <span id="heroFloorsLabel">Kaç katlı?</span>
              <div className="stepper">
                <button type="button" aria-label="Bir kat azalt" disabled={floors <= 1} onClick={() => onFloorsChange(floors - 1)}>
                  −
                </button>
                <output aria-live="polite">{floors}</output>
                <button type="button" aria-label="Bir kat ekle" disabled={floors >= MAX_FLOORS} onClick={() => onFloorsChange(floors + 1)}>
                  +
                </button>
              </div>
            </div>
          </div>

          <p className="hero-era" aria-live="polite">
            <strong>{era.code}.</strong> {era.text}
          </p>

          <a className="button" href="#risk-form" onClick={onStart}>Binamı değerlendir</a>
        </div>

        <div className="hero-street">
          <Building year={1968} floors={4} ghost street={street} raise={150} className="neighbour" />
          <Building
            year={year}
            floors={floors}
            street={street}
            main
            raise={350}
            className="own"
            label={`${year} yapımı, ${floors} katlı apartman çizimi`}
          />
          <Building year={2002} floors={7} ghost street={street} raise={250} className="neighbour" />
          <Building year={1987} floors={5} ghost street={street} raise={450} className="neighbour neighbour-far" />
        </div>
      </div>
      <div className="kerb" ref={kerbRef} aria-hidden="true" />
      <div className="shake-bar">
        <div className="wrap shake-bar-inner">
          <button
            type="button"
            className="button button-plain"
            onClick={() => (shaking ? street.stop() : street.quake())}
          >
            {shaking ? "Durdur" : "Sokağı salla"}
          </button>
          <Seismograph street={street} />
          <p>
            <strong>{floors} katlı bir bina yaklaşık {periodFormat.format(periodOf(floors))} saniyede bir gidip gelir.</strong>{" "}
            Binayı tutup çekerek de deneyin. Salınım, güvenlik notu değildir.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Hero;
