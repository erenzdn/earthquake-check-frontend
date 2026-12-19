import React from "react";
import { getEra } from "../data/eras";
import { explainScore, formatPoints } from "../data/scoring";

// 100 puandan sonuca giden hesap, alt alta toplanabilen bir döküm olarak.
function ScoreLedger({ result }) {
  const { yearBuilt, floorCount, locationText } = result.input;
  const reason = explainScore(result);
  const rows = [
    { name: "Yapım yılı", value: yearBuilt, note: `${getEra(yearBuilt).years} yönetmelik dönemi.`, points: reason?.yearPoints },
    { name: "Kat sayısı", value: floorCount, note: "Kat sayısı arttıkça puan düşer.", points: reason?.floorPoints },
    { name: "Konum", value: locationText, note: reason?.hazard, points: reason?.locationPoints }
  ];

  return (
    <div className="ledger">
      <h4>{reason ? "Bu not neden çıktı?" : "Değerlendirilen bina"}</h4>
      <dl>
        {reason && (
          <div>
            <dt>Başlangıç</dt>
            <dd className="ledger-points">100</dd>
          </div>
        )}
        {rows.map(({ name, value, note, points }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              <strong>{value}</strong>
              {note && <span>{note}</span>}
            </dd>
            {reason && <dd className="ledger-points">{formatPoints(points)}</dd>}
          </div>
        ))}
        {reason && (
          <div className="ledger-total">
            <dt>Güvenlik puanı</dt>
            <dd className="ledger-points">{reason.score}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}

export default ScoreLedger;
