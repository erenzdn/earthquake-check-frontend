import React, { useEffect, useRef } from "react";
import Building from "./Building";
import BuildingXray from "./BuildingXray";
import { ERAS } from "../data/eras";
import { prefersStill } from "../motion/street";

const FLOORS = [3, 5, 6, 7, 6];

/*
 * Röntgen şeridi: sayfa kaydırıldıkça sokağı soldan sağa geçer, fare üstteyken onu izler.
 * Altında kalan binalarda sıva yerine kolon ve etriyeler görünür.
 */
function useXray(stageRef) {
  useEffect(() => {
    const stage = stageRef.current;
    const band = stage.querySelector(".xray-band");
    const street = stage.querySelector(".eras-building");
    const row = stage.querySelector(".eras-row");
    const films = [...stage.querySelectorAll(".building-xray")];
    let pointer = null;
    let position = null;
    let frame = 0;

    const tick = () => {
      frame = 0;
      const still = prefersStill();
      const box = stage.getBoundingClientRect();
      if (!box.width || box.bottom < 0 || box.top > window.innerHeight) return;

      const bandWidth = band.offsetWidth;
      const scrolled = (window.innerHeight * 0.6 - box.top) / (window.innerHeight * 0.55);
      const progress = still ? 0.3 : Math.max(0, Math.min(1, scrolled));
      const target = pointer === null ? progress * box.width : pointer - box.left;
      if (position === null || still) position = target;
      position += (target - position) * 0.16;

      const left = Math.max(0, Math.min(box.width - bandWidth, position - bandWidth / 2));
      band.style.height = `${street.offsetHeight}px`;
      band.style.transform = `translateX(${left}px)`;
      films.forEach((film) => {
        const rect = film.getBoundingClientRect();
        const start = box.left + left - rect.left;
        const end = rect.right - (box.left + left + bandWidth);
        film.style.clipPath = `inset(-60px ${end}px 0 ${start}px)`;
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
    row.addEventListener("scroll", wake, { passive: true });
    stage.addEventListener("pointermove", follow);
    stage.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      row.removeEventListener("scroll", wake);
      stage.removeEventListener("pointermove", follow);
      stage.removeEventListener("pointerleave", leave);
    };
  }, [stageRef]);
}

function EraStreet() {
  const stageRef = useRef(null);
  useXray(stageRef);

  return (
    <section className="eras" aria-labelledby="eras-title">
      <div className="wrap">
        <h2 id="eras-title">Yapım yılı neden bu kadar önemli?</h2>
        <p className="section-lead">
          Her bina, ruhsat aldığı günün deprem yönetmeliğine göre yapılır. Aynı sokaktaki iki apartman bu yüzden aynı depreme çok farklı hazırlanmış olabilir.
        </p>
        <div className="eras-stage" ref={stageRef}>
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
