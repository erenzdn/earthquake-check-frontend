import React from "react";
import Building from "./Building";

// Sokak tabelası, kapı numarası ve üstüne iğne konmuş bina.
function AddressFigure() {
  return (
    <div className="process-figure" aria-hidden="true">
      <div className="process-buildings address-figure">
        <svg className="street-sign" viewBox="0 0 200 230">
          <path d="M36 230V18" stroke="#14264F" strokeWidth="8" />
          <rect x="24" y="30" width="172" height="58" rx="7" fill="#12429B" />
          <rect x="29" y="35" width="162" height="48" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <text x="110" y="69" textAnchor="middle">Moda Caddesi</text>
          <rect x="24" y="98" width="66" height="58" rx="7" fill="#12429B" />
          <rect x="29" y="103" width="56" height="48" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <text x="57" y="139" textAnchor="middle" className="street-number">12</text>
        </svg>
        <div className="pinned">
          <svg className="pin" viewBox="0 0 26 34">
            <path d="M0 0H26V23L13 34L0 23z" fill="#C93A22" />
            <circle cx="13" cy="12" r="5" fill="#FFFFFF" />
          </svg>
          <Building year={1990} floors={5} />
        </div>
      </div>
    </div>
  );
}

export default AddressFigure;
