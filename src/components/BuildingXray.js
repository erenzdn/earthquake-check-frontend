import React from "react";
import { BODY_LEFT, BODY_WIDTH, VIEW_WIDTH, measure } from "./Building";
import { getEra } from "../data/eras";

// Kolon boyunca etriye yerleri (0 alt, 1 üst).
const TIES = {
  oncesi: [0.2, 0.5, 0.8],
  y1975: [0.06, 0.18, 0.4, 0.6, 0.82, 0.94],
  y1998: [0.04, 0.12, 0.2, 0.36, 0.52, 0.68, 0.8, 0.88, 0.96],
  y2007: [0.04, 0.12, 0.2, 0.36, 0.52, 0.68, 0.8, 0.88, 0.96],
  y2018: [0.04, 0.1, 0.16, 0.22, 0.34, 0.46, 0.58, 0.7, 0.8, 0.86, 0.92, 0.97]
};

/*
 * Binanın sıvasız hali: kolon, kiriş, etriye ve perde duvarlar. Building ile aynı
 * ölçüde çizilir, üstüne tam oturur. Donatı düzeni temsilidir.
 */
function BuildingXray({ year, floors }) {
  const era = getEra(year).id;
  const { fh, height } = measure(floors);
  const isOld = era === "oncesi" || era === "y1975";
  const columnWidth = isOld ? 11 : 17;
  const beam = isOld ? 11 : 9;
  const clear = fh - beam;
  const hasWalls = era === "y2007" || era === "y2018";
  const columns = [0, 1, 2, 3].map((i) => BODY_LEFT + 2 + (i * (BODY_WIDTH - 4 - columnWidth)) / 3);

  return (
    <svg className="building building-xray" viewBox={`0 ${-height} ${VIEW_WIDTH} ${height}`} aria-hidden="true">
      {Array.from({ length: floors }, (_, floor) => {
        const top = -fh * (floor + 1);
        return (
          <g key={floor}>
            <rect className="xray-concrete" x={BODY_LEFT} y={top} width={BODY_WIDTH} height={beam} />
            <path
              className="xray-bar"
              d={`M${BODY_LEFT + 3} ${top + 2.5}h${BODY_WIDTH - 6}M${BODY_LEFT + 3} ${top + beam - 2.5}h${BODY_WIDTH - 6}`}
            />
            {hasWalls && (
              <>
                <rect className="xray-concrete" x={BODY_LEFT + 78} y={top + beam} width={44} height={clear} />
                <path
                  className="xray-bar"
                  d={[0, 1, 2, 3, 4].map((i) => `M${BODY_LEFT + 82 + i * 9} ${top + beam}v${clear}`).join("")}
                />
              </>
            )}
            {columns.map((x) => (
              <g key={x}>
                <rect className="xray-concrete" x={x} y={top + beam} width={columnWidth} height={clear} />
                <path className="xray-bar" d={`M${x + 2.5} ${top}v${fh}M${x + columnWidth - 2.5} ${top}v${fh}`} />
                <path
                  className="xray-tie"
                  d={TIES[era].map((at) => `M${x + 1} ${top + fh - at * clear}h${columnWidth - 2}`).join("")}
                />
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export default BuildingXray;
