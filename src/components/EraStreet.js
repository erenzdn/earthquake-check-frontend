import React, { useEffect, useRef, useState } from "react";
import Building from "./Building";
import BuildingXray from "./BuildingXray";
import { ERAS } from "../data/eras";
import { prefersStill } from "../motion/street";

const FLOORS = [3, 5, 6, 7, 6];
// App.css'teki dar ekran sınırıyla aynı olmalı; altında sokak yana kaydırılır.
const NARROW = "(max-width: 760px)";

/*
 * Röntgen şeridi: sayfa kaydırıldıkça sokağı soldan sağa geçer, fare üstteyken onu izler.
 * Altında kalan binalarda sıva yerine kolon ve etriyeler görünür.
 * Dar ekranda şerit ekranın ortasında durur, sokak yana kaydırıldıkça binalar altından geçer.
 */
function useXray(stageRef) {
  useEffect(() => {
    const stage = stageRef.current;
    const band = stage.querySelector(".xray-band");
    const street = stage.querySelector(".eras-building");
    const row = stage.querySelector(".eras-row");
    const films = [...stage.querySelectorAll(".building-xray")].map((element) => ({ element, clip: "" }));
    const narrow = window.matchMedia?.(NARROW);
    let pointer = null;
    let position = null; // şeridin ortası, sahnenin görünen sol kenarına göre
    let frame = 0;
    let size = null;

    // Ölçüler yalnızca genişlik değişince alınır; kaydırırken yeniden hesaplanmaz.
    const measure = (box) => {
      const origin = box.left - stage.scrollLeft;
      films.forEach((film) => {
        const rect = film.element.getBoundingClientRect();
        film.left = rect.left - origin;
        film.width = rect.width;
      });
      size = { width: box.width, street: row.offsetWidth, band: band.offsetWidth };
      band.style.height = `${street.offsetHeight}px`;
    };

    const tick = () => {
      frame = 0;
      const still = prefersStill();
      const box = stage.getBoundingClientRect();
      if (!box.width || box.bottom < 0 || box.top > window.innerHeight) return;
      if (size?.width !== box.width) measure(box);

      const [from, span, end, rest] = narrow?.matches ? [0.95, 0.45, 0.5, 1] : [0.6, 0.55, 1, 0.3];
      const scrolled = (from - box.top / window.innerHeight) / span;
      const progress = still ? rest : Math.max(0, Math.min(1, scrolled));
      const target = pointer === null ? progress * end * box.width : pointer - box.left;
      if (position === null || still) position = target;
      position += (target - position) * 0.16;

      const left = Math.max(0, Math.min(size.street - size.band, stage.scrollLeft + position - size.band / 2));
      band.style.transform = `translateX(${left}px)`;
      films.forEach((film) => {
        const start = Math.max(0, Math.min(film.width, left - film.left));
        const stop = Math.max(0, Math.min(film.width, film.left + film.width - left - size.band));
        const clip = `inset(-60px ${stop}px 0 ${start}px)`;
        if (clip === film.clip) return;
        film.clip = clip;
        film.element.style.clipPath = clip;
      });
      if (Math.abs(target - position) > 0.3) wake();
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const follow = (event) => {
      if (event.pointerType !== "mouse") return;
      pointer = event.clientX;
      wake();
    };
    const leave = () => {
      pointer = null;
      wake();
    };

    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    stage.addEventListener("scroll", wake, { passive: true });
    stage.addEventListener("pointermove", follow);
    stage.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      stage.removeEventListener("scroll", wake);
      stage.removeEventListener("pointermove", follow);
      stage.removeEventListener("pointerleave", leave);
    };
  }, [stageRef]);
}

// Dar ekranda yana kaydırılan sokağın hangi döneminde olunduğunu izler.
function useEraScroll(stageRef) {
  const [current, setCurrent] = useState(0);
  const last = ERAS.length - 1;

  const onScroll = () => {
    const stage = stageRef.current;
    const room = stage.scrollWidth - stage.clientWidth;
    if (room > 0) setCurrent(Math.max(0, Math.min(last, Math.round((stage.scrollLeft / room) * last))));
  };
  const goTo = (index) => {
    const stage = stageRef.current;
    const room = stage.scrollWidth - stage.clientWidth;
    stage.scrollTo({ left: (room * index) / last, behavior: prefersStill() ? "auto" : "smooth" });
  };
  return [current, onScroll, goTo];
}

function EraStreet() {
  const stageRef = useRef(null);
  useXray(stageRef);
  const [current, onScroll, goTo] = useEraScroll(stageRef);

  return (
    <section className="eras" aria-labelledby="eras-title">
      <div className="wrap">
        <h2 id="eras-title">Yapım yılı neden bu kadar önemli?</h2>
        <p className="section-lead">
          Her bina, ruhsat aldığı günün deprem yönetmeliğine göre yapılır. Aynı sokaktaki iki apartman bu yüzden aynı depreme çok farklı hazırlanmış olabilir.
        </p>
        <div className="eras-nav" role="group" aria-label="Yapım dönemi seçin">
          <p>
            Yana kaydırın ya da bir dönem seçin <span aria-hidden="true">→</span>
          </p>
          <div className="eras-years">
            {ERAS.map((era, index) => (
              <button
                key={era.id}
                type="button"
                aria-label={era.years}
                aria-current={index === current ? "true" : undefined}
                onClick={() => goTo(index)}
              >
                {index === 0 ? "Öncesi" : era.from}
              </button>
            ))}
          </div>
        </div>
        <div className="eras-stage" ref={stageRef} onScroll={onScroll}>
          <ol className="eras-row">
            {ERAS.map((era, index) => (
              <li key={era.id}>
                <div className="eras-building">
                  <Building year={era.sample} floors={FLOORS[index]} />
                  <BuildingXray year={era.sample} floors={FLOORS[index]} />
                </div>
                <h3>{era.years}</h3>
                <p>{era.text}</p>
              </li>
            ))}
          </ol>
          <div className="xray-band" aria-hidden="true" />
        </div>
        <p className="eras-note">
          Koyu şerit sıvanın altını gösterir: beyaz çizgiler kolon ve kiriş demirleri, onları saran sarı çizgiler etriyelerdir. Çizimler temsilidir, sizin binanızı göstermez.
        </p>
      </div>
    </section>
  );
}

export default EraStreet;
