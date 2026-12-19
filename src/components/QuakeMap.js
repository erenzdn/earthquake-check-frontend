import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { MAP_HEIGHT, MAP_WIDTH, TURKEY_PATH, project } from "../data/turkeyMap";
import { canPlayOnView, useFirstView } from "../motion/hooks";

const QUAKE_URL = "https://api.orhanaydogdu.com.tr/deprem/kandilli/live?limit=100";
const REFRESH_MS = 60000;
const REPLAY_MS = 8000;

const magnitudeFormat = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// API saatleri Türkiye saatiyle, "2026-12-19 15:13:51" biçiminde gelir.
const timeFormat = new Intl.DateTimeFormat("tr-TR", {
  weekday: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Istanbul"
});

export function parseQuake(raw) {
  const magnitude = Number(raw?.mag);
  const [longitude, latitude] = raw?.geojson?.coordinates || [];
  const date = new Date(`${String(raw?.date_time || "").replace(" ", "T")}+03:00`);
  if (!Number.isFinite(magnitude) || !Number.isFinite(longitude) || !Number.isFinite(latitude) || Number.isNaN(date.getTime())) {
    return null;
  }

  const city = raw.location_properties?.closestCity;
  return {
    id: raw.earthquake_id,
    magnitude,
    depth: raw.depth,
    date,
    place: raw.location_properties?.epiCenter?.name || city?.name || raw.title,
    near: city?.name ? `${city.name} merkezine ${Math.round(city.distance / 1000)} km` : "",
    point: project(longitude, latitude)
  };
}

const depthFormat = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });

const isOnMap = ({ point: [x, y] }) => x >= 0 && x <= MAP_WIDTH && y >= 0 && y <= MAP_HEIGHT;

const radius = (magnitude) => 3 + Math.max(magnitude, 0) ** 2 * 0.85;

// Ekrana geldiği anda merkezinden bir dalga yayılır.
const QuakeDot = memo(function QuakeDot({ x, y, magnitude }) {
  const r = radius(magnitude);
  return (
    <>
      <circle cx={x} cy={y} r={r * 3 + 8} className="quake-wave" />
      <circle cx={x} cy={y} r={r} className={magnitude >= 4 ? "quake-dot is-strong" : "quake-dot"} />
    </>
  );
});

// Seçilen depremden art arda üç dalga çıkar.
function SelectedQuake({ quake }) {
  const [x, y] = quake.point;
  const r = radius(quake.magnitude);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r * 4 + 40}
          className="quake-wave is-selected"
          style={{ animationDelay: `${i * 260}ms` }}
        />
      ))}
      <circle cx={x} cy={y} r={r + 7} className="quake-ring" />
    </>
  );
}

// Depremlerin zaman şeridi: her çizgi bir kayıt, boyu büyüklüğü.
function QuakeTimeline({ quakes, positionOf, progress, clock, shownCount, onScrub }) {
  return (
    <div className="quakes-track">
      <svg viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
        {quakes.map((quake) => {
          const at = positionOf(quake);
          const height = Math.min(38, 4 + Math.max(quake.magnitude, 0) ** 2 * 1.5);
          return <path key={quake.id} d={`M${at * 1000} 40v${-height}`} className={at <= progress ? "is-past" : undefined} />;
        })}
      </svg>
      <input
        type="range"
        min="0"
        max="1000"
        value={Math.round(progress * 1000)}
        aria-label="Haritada gösterilen zaman"
        aria-valuetext={`${clock}, ${shownCount} deprem`}
        onChange={(event) => onScrub(Number(event.target.value) / 1000)}
      />
    </div>
  );
}

function QuakeMap() {
  const [quakes, setQuakes] = useState([]);
  const [status, setStatus] = useState("loading");
  const [selectedId, setSelectedId] = useState(null);
  // 0 en eski kayıt, 1 en yenisi. Harita ilk görüldüğünde kayıtlar baştan oynar.
  const [progress, setProgress] = useState(() => (canPlayOnView() ? 0 : 1));
  const [playing, setPlaying] = useState(false);
  const bodyRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch(QUAKE_URL);
      const data = await response.json();
      if (!data?.status || !Array.isArray(data.result)) {
        throw new Error("Geçersiz veri");
      }
      setQuakes(data.result.map(parseQuake).filter((quake) => quake && isOnMap(quake)));
      setStatus("ready");
    } catch (error) {
      // Daha önce veri geldiyse onu göstermeye devam et.
      setStatus((current) => (current === "ready" ? "ready" : "error"));
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  useFirstView(bodyRef, () => setPlaying(true), { ready: status === "ready" && quakes.length > 0, threshold: 0.3 });

  useEffect(() => {
    if (!playing) return undefined;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const elapsed = Math.max(0, Math.min(now - last, 100));
      last = now;
      setProgress((current) => Math.min(1, current + elapsed / REPLAY_MS));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  useEffect(() => {
    if (progress >= 1) setPlaying(false);
  }, [progress]);

  const strongest = [...quakes].sort((a, b) => b.magnitude - a.magnitude).slice(0, 5);
  const selected = quakes.find((quake) => quake.id === selectedId) || strongest[0];
  const oldest = quakes.reduce((min, quake) => (!min || quake.date < min ? quake.date : min), null);
  const newest = quakes.reduce((max, quake) => (!max || quake.date > max ? quake.date : max), null);
  const span = Math.max(newest - oldest, 1);
  const positionOf = (quake) => (quake.date - oldest) / span;
  const shown = quakes.filter((quake) => positionOf(quake) <= progress);
  const clock = oldest ? timeFormat.format(new Date(oldest.getTime() + span * progress)) : "";

  const select = (quake) => {
    setSelectedId(quake.id);
    setProgress((current) => Math.max(current, positionOf(quake)));
  };

  const togglePlay = () => {
    if (!playing && progress >= 1) setProgress(0);
    setPlaying(!playing);
  };

  return (
    <section className="quakes" aria-labelledby="quakes-title">
      <div className="wrap">
        <div className="quakes-head">
          <h2 id="quakes-title">Türkiye’de yer her gün oynuyor.</h2>
          {status === "ready" && quakes.length > 0 && (
            <p>
              Kandilli Rasathanesi’nin Türkiye ve çevresinden son {quakes.length} kaydı. En eskisi {timeFormat.format(oldest).toLocaleLowerCase("tr-TR")}. Daire ne kadar büyükse deprem o kadar büyük.
            </p>
          )}
        </div>

        {status === "loading" && <p className="quakes-state" role="status">Son depremler yükleniyor…</p>}

        {status === "error" && (
          <div className="quakes-state" role="status">
            <p>Son depremlere şu an ulaşılamıyor. Bu, binanızın değerlendirmesini etkilemez.</p>
            <button type="button" className="button button-light" onClick={() => { setStatus("loading"); load(); }}>
              Yeniden dene
            </button>
            <a href="https://deprem.afad.gov.tr" target="_blank" rel="noopener noreferrer">AFAD listesini aç</a>
          </div>
        )}

        {status === "ready" && quakes.length === 0 && <p className="quakes-state">Son 24 saat için kayıt yok.</p>}

        {status === "ready" && selected && (
          <div className="quakes-body" ref={bodyRef}>
            <div>
              <svg className="quakes-map" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} role="img" aria-label="Son depremlerin Türkiye haritasındaki yerleri">
                <path d={TURKEY_PATH} className="quakes-land" />
                {shown.map((quake) => (
                  <QuakeDot key={quake.id} x={quake.point[0]} y={quake.point[1]} magnitude={quake.magnitude} />
                ))}
                {shown.includes(selected) && <SelectedQuake key={selected.id} quake={selected} />}
              </svg>

              <div className="quakes-time">
                <button type="button" className="button button-light" onClick={togglePlay}>
                  {playing ? "Duraklat" : progress >= 1 ? "Baştan oynat" : "Oynat"}
                </button>
                <QuakeTimeline
                  quakes={quakes}
                  positionOf={positionOf}
                  progress={progress}
                  clock={clock}
                  shownCount={shown.length}
                  onScrub={(value) => {
                    setPlaying(false);
                    setProgress(value);
                  }}
                />
                <p>
                  <strong>{clock}</strong>
                  <span>{shown.length} deprem</span>
                </p>
              </div>
            </div>

            <div className="quakes-list">
              <h3>En büyük beşi</h3>
              <ol>
                {strongest.map((quake) => (
                  <li key={quake.id}>
                    <button type="button" aria-pressed={quake.id === selected.id} onClick={() => select(quake)}>
                      <span className="quake-mag">{magnitudeFormat.format(quake.magnitude)}</span>
                      <span className="quake-place">
                        <strong>{quake.place}</strong>
                        <span>{quake.near}</span>
                        <span>{timeFormat.format(quake.date)}, {depthFormat.format(quake.depth)} km derinde</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default QuakeMap;
