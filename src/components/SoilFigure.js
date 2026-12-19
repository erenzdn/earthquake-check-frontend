import React from "react";
import Building from "./Building";

// Aynı iki bina, biri kayada biri dere yatağında: notun göremediği fark.
function SoilFigure() {
  return (
    <figure className="soil">
      <div className="soil-scene" aria-hidden="true">
        <svg viewBox="0 0 400 260" className="soil-ground">
          <path d="M0 110H150C200 110 205 168 250 168H400V260H0z" fill="#6E7A94" />
          <path d="M30 150l34 -14l30 18M110 200l40 -20l34 22M20 225l46 -12" stroke="#4A5776" strokeWidth="4" fill="none" />
          <path d="M206 150C222 168 232 168 250 168H400V260H262C226 246 208 200 206 150z" fill="#D9B27C" />
          <path d="M232 206H400V260H262C248 254 238 232 232 206z" fill="#7FA9C9" />
          {[[250, 186], [282, 192], [316, 184], [350, 193], [384, 186], [272, 228], [306, 240], [340, 226], [374, 240]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="4" fill="#14264F" opacity="0.35" />
          ))}
        </svg>
        <div className="soil-rock"><Building year={1990} floors={4} /></div>
        <div className="soil-creek"><Building year={1990} floors={4} /></div>
      </div>
      <figcaption>
        <span>Yamaçta, kaya üstünde</span>
        <span>Dere yatağında, suya doygun zeminde</span>
      </figcaption>
    </figure>
  );
}

export default SoilFigure;
