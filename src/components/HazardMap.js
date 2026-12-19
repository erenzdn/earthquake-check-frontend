import React, { useId } from "react";
import { MAP_HEIGHT, MAP_WIDTH, TURKEY_PATH, project } from "../data/turkeyMap";
import { HAZARD_NORTH, HAZARD_ROWS, HAZARD_STEP, HAZARD_WEST } from "../data/hazardMap";

const COLORS = ["#F7F1DC", "#F9E4A0", "#F4C63D", "#EE9A3A", "#C93A22", "#7E1717"];
const CITIES = [
  ["İstanbul", 28.98, 41.01],
  ["İzmir", 27.14, 38.42],
  ["Ankara", 32.86, 39.93],
  ["Konya", 32.48, 37.87],
  ["Hatay", 36.16, 36.2],
  ["Erzincan", 39.5, 39.75],
  ["Van", 43.38, 38.5]
];

// Yan yana aynı sınıftaki kareler tek dikdörtgen olarak çizilir.
const PATHS = COLORS.map((_, level) =>
  HAZARD_ROWS.map((row, index) => {
    const north = HAZARD_NORTH - index * HAZARD_STEP;
    return [...row.matchAll(new RegExp(`${level}+`, "g"))]
      .map(({ 0: run, index: start }) => {
        const [x1, y1] = project(HAZARD_WEST + start * HAZARD_STEP, north);
        const [x2, y2] = project(HAZARD_WEST + (start + run.length) * HAZARD_STEP, north - HAZARD_STEP);
        return `M${x1.toFixed(1)} ${y1.toFixed(1)}H${x2.toFixed(1)}V${y2.toFixed(1)}H${x1.toFixed(1)}z`;
      })
      .join("");
  }).join("")
);

// Backend'in okuduğu yer ivmesi tablosunun haritası.
function HazardMap() {
  const clipId = `tr-${useId().replace(/:/g, "")}`;
  return (
    <figure className="hazard">
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="img"
        aria-label="Türkiye deprem tehlikesi haritası: Kuzey Anadolu, Doğu Anadolu ve Ege’deki fay kuşakları koyu, Konya ve Karaman çevresi açık renkte."
      >
        <clipPath id={clipId}><path d={TURKEY_PATH} /></clipPath>
        <path d={TURKEY_PATH} fill={COLORS[2]} />
        <g clipPath={`url(#${clipId})`} shapeRendering="crispEdges">
          {PATHS.map((d, level) => <path key={COLORS[level]} d={d} fill={COLORS[level]} />)}
        </g>
        <path d={TURKEY_PATH} className="hazard-border" />
        {CITIES.map(([name, longitude, latitude]) => {
          const [x, y] = project(longitude, latitude);
          return (
            <g key={name} className="hazard-city">
              <circle cx={x} cy={y} r="6" />
              <text x={x} y={y - 14}>{name}</text>
            </g>
          );
        })}
      </svg>
      <figcaption>
        <span className="hazard-legend" aria-hidden="true">
          {COLORS.map((color) => <i key={color} style={{ background: color }} />)}
        </span>
        <span className="hazard-ends"><span>0,1 g altı</span><span>0,5 g üstü</span></span>
      </figcaption>
    </figure>
  );
}

export default HazardMap;
