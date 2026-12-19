import React, { useEffect, useId, useRef } from "react";
import { getEra } from "../data/eras";
import "./Building.css";

/*
 * Yapım yılı ve kat sayısına göre çizilen apartman cephesi.
 * Zemin y = 0, bina yukarı (negatif y) doğru büyür.
 */
export const BODY_LEFT = 30;
export const BODY_WIDTH = 200;
export const VIEW_WIDTH = 260;
const MAX_FLOOR_HEIGHT = 46;
const MAX_BODY_HEIGHT = 552;
const ROOF_ROOM = 48;
const RAISE_STEP = 95; // ilk çizimde kat başına süre (ms)

export function measure(count) {
  const fh = Math.min(MAX_FLOOR_HEIGHT, MAX_BODY_HEIGHT / count);
  const bodyHeight = fh * count;
  return { fh, bodyHeight, height: Math.ceil(bodyHeight + ROOF_ROOM) };
}

const PALETTES = {
  oncesi: { wall: "#E88F7A", trim: "#FBE9DF", glass: "#2E4A6B", frame: "#FFFFFF", accent: "#2C6A55", roof: "#A63F2A", door: "#5B3A29" },
  y1975: { wall: "#F4C63D", trim: "#FFFFFF", glass: "#2E4A6B", frame: "#FFFFFF", accent: "#12429B", roof: "#D9DEE6", door: "#12429B" },
  y1998: { wall: "#5FA8A8", trim: "#F3FAF8", glass: "#24455C", frame: "#FFFFFF", accent: "#E8F3F1", roof: "#A63F2A", door: "#F3FAF8" },
  y2007: { wall: "#F0E3CF", trim: "#B8503C", glass: "#2E4A6B", frame: "#FFFFFF", accent: "#B8503C", roof: "#8E3526", door: "#7B3023" },
  y2018: { wall: "#F5F8FA", trim: "#C7D2DC", glass: "#37597A", frame: "#14264F", accent: "#14264F", roof: "#14264F", door: "#14264F" }
};
const GHOST = { wall: "#AFCBAA", trim: "#BED5B9", glass: "#9ABB95", frame: "#AFCBAA", accent: "#9ABB95", roof: "#9ABB95", door: "#9ABB95" };

function Window({ x, y, w, h, palette }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill={palette.frame} />
      <rect x={x + 2} y={y + 2} width={w / 2 - 3} height={Math.max(h - 4, 1)} fill={palette.glass} />
      <rect x={x + w / 2 + 1} y={y + 2} width={w / 2 - 3} height={Math.max(h - 4, 1)} fill={palette.glass} />
    </>
  );
}

function Awning({ x, y, w, color, trim }) {
  const stripes = 7;
  const step = w / stripes;
  return (
    <>
      {Array.from({ length: stripes }, (_, i) => (
        <path
          key={i}
          d={`M${x + i * step} ${y}h${step}l${(i + 1 - stripes / 2) * 1.2} 11h${-step - 1.2}z`}
          fill={i % 2 ? trim : color}
        />
      ))}
    </>
  );
}

// Her dönemin iki yan açıklığı (pencere, balkon, cam balkon) farklı çizilir.
function Bay({ era, x, y, fh, floor, side, palette, ghost }) {
  const w = 58;
  const h = fh * 0.56;
  const top = y + fh * 0.2;
  const tiny = fh < 20;

  if (era === "oncesi") {
    return (
      <>
        <Window x={x + 13} y={top} w={32} h={h} palette={palette} />
        <rect x={x + 3} y={top} width={9} height={h} fill={palette.accent} />
        <rect x={x + 46} y={top} width={9} height={h} fill={palette.accent} />
        <rect x={x + 1} y={top + h} width={56} height={2.5} fill={palette.trim} />
      </>
    );
  }

  if (era === "y2018") {
    return (
      <>
        <Window x={x + 4} y={y + fh * 0.14} w={50} h={fh * 0.74} palette={palette} />
        {!tiny && <path d={`M${x + 2} ${y + fh * 0.58}h54M${x + 2} ${y + fh * 0.72}h54`} stroke={palette.trim} strokeWidth="1.6" />}
      </>
    );
  }

  const railTop = y + fh * 0.55;
  const railBottom = y + fh * 0.93;
  // Balkonun dışarı taşması, dönemin en tanınır özelliği.
  const bx = side === "left" ? x - 12 : x;
  const bw = w + 12;

  if (era === "y1975") {
    const awningColor = (floor * 7 + (side === "left" ? 0 : 3)) % 5;
    return (
      <>
        <Window x={x + 8} y={y + fh * 0.16} w={42} h={fh * 0.7} palette={palette} />
        {!tiny && awningColor < 3 && (
          <Awning x={bx + 2} y={y + 3} w={bw - 4} color={ghost ? palette.accent : awningColor === 0 ? "#C93A22" : "#2C7A58"} trim={palette.trim} />
        )}
        {!tiny && (
          <path
            d={Array.from({ length: 12 }, (_, i) => `M${bx + 3 + (i * (bw - 6)) / 11} ${railTop}V${railBottom}`).join("")}
            stroke={palette.accent}
            strokeWidth="1.3"
          />
        )}
        <path d={`M${bx + 2} ${railTop}h${bw - 4}`} stroke={palette.accent} strokeWidth="2.2" />
        <rect x={bx} y={railBottom} width={bw} height={Math.max(fh * 0.08, 1.5)} fill={palette.trim} />
      </>
    );
  }

  // 1998–2018: kapatılmış cam balkonlar ve söveli pencereler dönüşümlü.
  const enclosed = (floor + (side === "left" ? 0 : 1) + (era === "y2007" ? 1 : 0)) % 2 === 0;
  if (enclosed) {
    return (
      <>
        <rect x={bx} y={y + fh * 0.14} width={bw} height={fh * 0.79} fill={palette.trim} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={bx + 3 + i * ((bw - 6) / 4) + 1} y={y + fh * 0.2} width={(bw - 6) / 4 - 2} height={fh * 0.4} fill={palette.glass} />
        ))}
      </>
    );
  }
  return (
    <>
      <rect x={x + 6} y={top - 3} width={46} height={h + 6} fill={palette.trim} />
      <Window x={x + 9} y={top} w={40} h={h} palette={palette} />
      {!tiny && floor % 3 === 1 && (
        <g>
          <rect x={x + 18} y={top + h + 1} width={17} height={7} rx="1" fill={ghost ? palette.glass : "#FFFFFF"} />
          <circle cx={x + 24} cy={top + h + 4.5} r="2.4" fill={ghost ? palette.wall : "#AEBBC8"} />
        </g>
      )}
    </>
  );
}

function Roof({ era, y, palette }) {
  const l = BODY_LEFT;
  const r = BODY_LEFT + BODY_WIDTH;
  if (era === "oncesi") {
    return (
      <>
        <path d={`M${l - 10} ${y}L${l + 30} ${y - 32}H${r - 30}L${r + 10} ${y}z`} fill={palette.roof} />
        <rect x={r - 62} y={y - 44} width={14} height={22} fill={palette.trim} />
        <rect x={l - 10} y={y - 2} width={BODY_WIDTH + 20} height={5} fill={palette.trim} />
      </>
    );
  }
  if (era === "y1975") {
    // Düz çatı: güneş enerjisi, su deposu, çanak anten.
    return (
      <>
        <rect x={l - 4} y={y - 9} width={BODY_WIDTH + 8} height={10} fill={palette.trim} />
        <path d={`M${l + 22} ${y - 9}l22 -24h26l-22 24z`} fill={palette.glass} />
        <rect x={l + 42} y={y - 41} width={36} height={10} rx="5" fill={palette.roof} />
        <path d={`M${l + 72} ${y - 32}v23`} stroke={palette.roof} strokeWidth="2.5" />
        <path d={`M${r - 40} ${y - 9}v-15`} stroke={palette.roof} strokeWidth="2.5" />
        <path d={`M${r - 52} ${y - 34}a15 15 0 0 0 23 17z`} fill={palette.trim} />
      </>
    );
  }
  if (era === "y2018") {
    return (
      <>
        <rect x={l + 60} y={y - 20} width={80} height={20} fill={palette.trim} />
        <path d={`M${l + 4} ${y - 11}H${r - 4}M${l + 5} ${y}v-11M${r - 5} ${y}v-11M${l + 32} ${y}v-11M${r - 32} ${y}v-11`} stroke={palette.accent} strokeWidth="2" fill="none" />
        <rect x={l} y={y - 2} width={BODY_WIDTH} height={4} fill={palette.accent} />
      </>
    );
  }
  return (
    <>
      <path d={`M${l - 8} ${y}L${l + 50} ${y - 26}H${r - 50}L${r + 8} ${y}z`} fill={palette.roof} />
      <rect x={l - 8} y={y - 2} width={BODY_WIDTH + 16} height={5} fill={palette.trim} />
    </>
  );
}

/*
 * street: binanın bağlı olduğu ortak sarsıntı (motion/street), main: sismografın izlediği bina.
 * raise: verilirse bina ilk çizimde kat kat yükselir; değer başlangıç gecikmesidir (ms).
 */
function Building({ year, floors, ghost = false, street, main = false, raise, viewHeight = 0, className = "", label }) {
  const patternId = `btb-${useId().replace(/:/g, "")}`;
  const era = getEra(year).id;
  const palette = ghost ? GHOST : PALETTES[era];
  const count = Math.max(1, Math.min(100, Math.trunc(Number(floors)) || 1));
  const { fh, bodyHeight, height: ownHeight } = measure(count);
  const height = Math.max(viewHeight, ownHeight);
  const raised = raise !== undefined;

  const svgRef = useRef(null);
  const bodyRef = useRef(null);
  if (!bodyRef.current) {
    bodyRef.current = { q1: 0, q2: 0, v1: 0, v2: 0, held: null, parts: [], count, floorHeight: fh, main };
  }

  useEffect(() => street?.add(bodyRef.current), [street]);

  // Katlar değişince çizim parçaları yenilenir; eklenen ya da çıkan kat binayı hafifçe oynatır.
  useEffect(() => {
    const body = bodyRef.current;
    const changed = body.count !== count;
    body.parts = [...svgRef.current.querySelectorAll(".building-sway")];
    body.count = count;
    body.floorHeight = fh;
    if (changed) street?.push(body, 45);
  }, [street, era, count, fh]);

  // Dönem değişince cephe alttan üste yenilenir.
  const drawnEra = useRef(null);
  useEffect(() => {
    drawnEra.current = era;
  }, [era]);
  const delayOf = (floor) => {
    if (drawnEra.current === null) return raised ? raise + floor * RAISE_STEP : 0;
    return drawnEra.current === era ? 0 : Math.min(floor * 28, 420);
  };

  const grab = (event) => {
    if (event.button !== 0) return;
    const body = bodyRef.current;
    const svg = event.currentTarget;
    const startX = event.clientX;
    const unit = VIEW_WIDTH / svg.getBoundingClientRect().width;
    const move = (moveEvent) => street.hold(body, (moveEvent.clientX - startX) * unit);
    const drop = () => {
      svg.removeEventListener("pointermove", move);
      svg.removeEventListener("pointerup", drop);
      svg.removeEventListener("pointercancel", drop);
      street.release(body);
    };
    svg.setPointerCapture(event.pointerId);
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerup", drop);
    svg.addEventListener("pointercancel", drop);
  };
  const wall = era === "y1975" && !ghost ? `url(#${patternId})` : palette.wall;
  const doorHeight = Math.min(fh * 0.84, 38);

  return (
    <svg
      ref={svgRef}
      className={["building", street && "can-sway", raised && "is-raised", className].filter(Boolean).join(" ")}
      style={raised ? { "--rise-delay": `${raise}ms`, "--rise-time": `${count * RAISE_STEP}ms` } : undefined}
      onPointerDown={street ? grab : undefined}
      viewBox={`0 ${-height} ${VIEW_WIDTH} ${height}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : "true"}
    >
      {era === "y1975" && !ghost && (
        <defs>
          <pattern id={patternId} width="15" height="15" patternUnits="userSpaceOnUse">
            <rect width="15" height="15" fill="#F9DF8B" />
            {[
              "#F4C63D", "#EDB92B", "#F4C63D",
              "#F7D263", "#F4C63D", "#E2A91F",
              "#F4C63D", "#FFFFFF", "#F4C63D"
            ].map((fill, i) => (
              <rect key={i} x={(i % 3) * 5 + 0.4} y={Math.floor(i / 3) * 5 + 0.4} width="4.2" height="4.2" fill={fill} />
            ))}
          </pattern>
        </defs>
      )}

      <g className="building-sway">
        <g className="building-roof" style={{ transform: `translateY(${-bodyHeight}px)` }}>
          <Roof era={era} y={0} palette={palette} />
        </g>
      </g>

      {Array.from({ length: count }, (_, floor) => {
        const y = -fh * (floor + 1);
        const isGround = floor === 0;
        return (
          <g key={`${era}-${floor}`} className="building-sway">
            <g className="building-floor" style={{ animationDelay: `${delayOf(floor)}ms` }}>
              <rect x={BODY_LEFT} y={y} width={BODY_WIDTH} height={fh + 0.5} fill={wall} />
              {era === "y1998" && <rect x={BODY_LEFT + 76} y={y} width={48} height={fh + 0.5} fill={palette.trim} />}
              {era === "y2007" && <rect x={BODY_LEFT} y={y} width={BODY_WIDTH} height={Math.max(fh * 0.07, 1)} fill={palette.trim} />}
              {era === "oncesi" && <rect x={BODY_LEFT} y={y} width={BODY_WIDTH} height={1.5} fill={palette.trim} />}

              {isGround ? (
                <>
                  <rect x={BODY_LEFT} y={-5} width={BODY_WIDTH} height={5} fill={palette.accent} opacity={ghost ? 0.6 : 1} />
                  {[BODY_LEFT + 14, BODY_LEFT + 138].map((x) => (
                    <g key={x}>
                      <Window x={x} y={y + fh * 0.24} w={48} h={fh * 0.48} palette={palette} />
                      <path
                        d={Array.from({ length: 6 }, (_, i) => `M${x + 4 + i * 8} ${y + fh * 0.24}v${fh * 0.48}`).join("")}
                        stroke={palette.frame}
                        strokeWidth="1.2"
                      />
                    </g>
                  ))}
                  <rect x={BODY_LEFT + 82} y={-doorHeight} width={36} height={doorHeight} fill={palette.door} />
                  <rect x={BODY_LEFT + 86} y={-doorHeight + 4} width={12} height={doorHeight * 0.55} fill={palette.glass} />
                  <rect x={BODY_LEFT + 102} y={-doorHeight + 4} width={12} height={doorHeight * 0.55} fill={palette.glass} />
                </>
              ) : (
                <>
                  <Bay era={era} side="left" x={BODY_LEFT + 10} y={y} fh={fh} floor={floor} palette={palette} ghost={ghost} />
                  <Bay era={era} side="right" x={BODY_LEFT + 132} y={y} fh={fh} floor={floor} palette={palette} ghost={ghost} />
                  <rect x={BODY_LEFT + 90} y={y + fh * 0.3} width={20} height={fh * 0.4} fill={era === "y1998" ? palette.wall : palette.frame} />
                  <rect x={BODY_LEFT + 92} y={y + fh * 0.3 + 2} width={16} height={Math.max(fh * 0.4 - 4, 1)} fill={palette.glass} />
                </>
              )}
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export default Building;
