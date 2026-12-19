import React, { useEffect, useState } from "react";
import Building from "./Building";
import GradePlate from "./GradePlate";
import { getEra } from "../data/eras";
import { GRADES, GRADE_LETTERS } from "../data/grades";
import { explainScore, formatPoints } from "../data/scoring";
import "./PrintReport.css";

// Yalnızca rapor ekrandayken geçerli; diğer sayfalar normal yazdırılır.
// Sıfır kenar boşluğu, tarayıcının kendi üst ve alt bilgisini de kaldırır.
const PAGE_RULES = "@page { size: A4; margin: 0; } @media print { #root { display: none; } }";

const LOW_RISK_STEPS = [
  ["Taşıyıcı sisteme dokunulmadığından emin olun", "Zemin kattaki dükkân ve daire tadilatlarında kolon, kiriş ya da perde kesilmiş mi, yönetime sorun."],
  ["Binanın belgelerini bulun", "Ruhsat, statik proje ve iskan belgesi belediyenin imar arşivinde bulunur. Yapım yılını buradan doğrulayın."],
  ["Değişiklikleri izleyin", "Yeni çatlak, beton dökülmesi ya da bodrumda su görürseniz bir inşaat mühendisine gösterin."]
];
const MEDIUM_RISK_STEPS = [
  ["Bir inşaat mühendisine baktırın", "Bodrum ve zemin kattaki kolonlarda çatlak, beton dökülmesi ve paslı demir olup olmadığını yerinde incelesin."],
  ["Binanın belgelerini bulun", "Ruhsat ve statik proje belediyenin imar arşivinde bulunur. Mühendisin işini kolaylaştırır, yapım yılını da doğrular."],
  ["Konuyu apartman toplantısına taşıyın", "İnceleme masrafını ve gerekirse performans analizini kat malikleriyle birlikte karara bağlayın."]
];
const HIGH_RISK_STEPS = [
  ["Resmi risk tespiti için başvurun", "Bakanlığın lisanslandırdığı bir kuruluşa başvurun. 6306 sayılı Kanun kapsamında kat maliklerinden birinin başvurusu yeterlidir."],
  ["Gözle görülür hasarı bekletmeyin", "Kolonlarda geniş çatlak, ezilme ya da açığa çıkmış demir varsa binaya girmeyin, belediyeye ve 112’ye haber verin."],
  ["Komşularınızı ve yönetimi bilgilendirin", "Güçlendirme ya da yenileme kararı ortak alınır. Bu raporu toplantıda konuyu açmak için kullanabilirsiniz."]
];
const NEXT_STEPS = {
  A: LOW_RISK_STEPS,
  B: LOW_RISK_STEPS,
  C: MEDIUM_RISK_STEPS,
  D: MEDIUM_RISK_STEPS,
  E: HIGH_RISK_STEPS,
  F: HIGH_RISK_STEPS
};

const HOME_CHECKLIST = [
  "Dolap, kitaplık ve kombi duvara sabitlendi.",
  "Yatakların üstünde ağır raf, ayna ya da tablo yok.",
  "Çıkış yolunu kapatacak eşya kaldırıldı.",
  "Gaz, su ve elektrik vanalarının yerini evdeki herkes biliyor.",
  "Çantada su, yiyecek, ilaç, fener, düdük ve pilli radyo var.",
  "Kimlik, tapu ve sigorta belgelerinin kopyası çantada.",
  "Çök, kapan, tutun hareketi evde birlikte denendi.",
  "Şehir dışından aranacak ortak bir kişi belirlendi."
];

function ReportHeader({ id, date }) {
  return (
    <header className="report-header">
      <span className="report-brand">EarthquakeCheck</span>
      <span>
        {id != null && `Rapor no: ${id} · `}
        {date.toLocaleDateString("tr-TR", { year: "numeric", month: "long", day: "numeric" })}
      </span>
    </header>
  );
}

// Yalnızca yazdırmada görünen iki sayfalık rapor.
function PrintReport({ evaluationResult }) {
  const [date] = useState(() => new Date());
  const { id, safetyGrade, safetyGradePercentage, evaluationNotes, input } = evaluationResult;
  const { yearBuilt, floorCount, address, coordinates } = input;
  const grade = GRADES[safetyGrade];
  const era = getEra(yearBuilt);
  const reason = explainScore(evaluationResult);

  // PDF olarak kaydederken tarayıcı dosya adını sayfa başlığından alır.
  useEffect(() => {
    let siteTitle = null;
    const applyReportTitle = () => {
      siteTitle = document.title;
      document.title = `Deprem ön değerlendirme raporu ${date.toLocaleDateString("sv-SE")}`;
    };
    const restoreTitle = () => {
      if (siteTitle !== null) document.title = siteTitle;
      siteTitle = null;
    };
    window.addEventListener("beforeprint", applyReportTitle);
    window.addEventListener("afterprint", restoreTitle);
    return () => {
      window.removeEventListener("beforeprint", applyReportTitle);
      window.removeEventListener("afterprint", restoreTitle);
      restoreTitle();
    };
  }, [date]);

  return (
    <article className="report" lang="tr">
      <style>{PAGE_RULES}</style>

      <section className="report-page">
        <ReportHeader id={id} date={date} />
        <h1>Deprem ön değerlendirme raporu</h1>

        <div className="report-summary">
          <GradePlate grade={safetyGrade} size="lg" />
          <div>
            <p className="report-grade">{grade.text}</p>
            {Number.isFinite(safetyGradePercentage) && (
              <p className="report-score">Güvenlik puanı 100 üzerinden <strong>{safetyGradePercentage}</strong></p>
            )}
            <p className="report-advice">{evaluationNotes || grade.recommendation}</p>
          </div>
          <Building year={yearBuilt} floors={floorCount} viewHeight={300} />
        </div>

        <ol className="report-scale">
          {GRADE_LETTERS.map((letter) => (
            <li
              key={letter}
              className={letter === safetyGrade ? "is-current" : undefined}
              style={{ "--plate": GRADES[letter].color, "--plate-ink": GRADES[letter].ink }}
            >
              {letter}
            </li>
          ))}
        </ol>
        <p className="report-scale-ends"><span>En güvenli</span><span>En riskli</span></p>

        <h2>Değerlendirilen bina</h2>
        <dl className="report-facts">
          {address && (
            <div>
              <dt>Adres</dt>
              <dd>{address}</dd>
            </div>
          )}
          {coordinates && (
            <div>
              <dt>Haritadaki konum</dt>
              <dd>{coordinates.lat.toFixed(5)}, {coordinates.lng.toFixed(5)}</dd>
            </div>
          )}
          <div>
            <dt>Yapım yılı</dt>
            <dd>{yearBuilt}</dd>
          </div>
          <div>
            <dt>Kat sayısı</dt>
            <dd>{floorCount}</dd>
          </div>
        </dl>

        <h2>Bu not neden çıktı?</h2>
        {reason && (
          <p className="report-sum">
            100 puandan başlanır: yapım yılı {formatPoints(reason.yearPoints)}, kat sayısı {formatPoints(reason.floorPoints)}, konum {formatPoints(reason.locationPoints)}. Sonuç {reason.score}.
          </p>
        )}
        <dl className="report-facts">
          <div>
            <dt>Yapım yılı</dt>
            <dd><strong>{era.years} dönemi.</strong> {era.text}</dd>
          </div>
          <div>
            <dt>Kat sayısı</dt>
            <dd>Yüksek binalar daha yavaş ve daha geniş salınır. Kat sayısı arttıkça puan düşer.</dd>
          </div>
          {reason && (
            <div>
              <dt>Konum</dt>
              <dd>{reason.hazard} 50 yılda aşılma olasılığı %10 olan değerdir.</dd>
            </div>
          )}
          <div>
            <dt>Zemin</dt>
            <dd>Bu raporda zemin ölçümü yoktur. Zemin sınıfı ancak parselde yapılacak etütle belirlenir.</dd>
          </div>
        </dl>
      </section>

      <section className="report-page">
        <ReportHeader id={id} date={date} />

        <h2>Sıradaki adımlar</h2>
        <ol className="report-steps">
          {NEXT_STEPS[safetyGrade].map(([title, text]) => (
            <li key={title}>
              <strong>{title}</strong>
              <p>{text}</p>
            </li>
          ))}
        </ol>

        <h2>Evde hazırlık listesi</h2>
        <ul className="report-checklist">
          {HOME_CHECKLIST.map((item) => <li key={item}>{item}</li>)}
        </ul>

        <h2>Toplanma alanınız</h2>
        <p>e-Devlet’te “Acil Toplanma Alanı Sorgulama” hizmetinden öğrenip buraya yazın:</p>
        <p className="report-blank" />

        <div className="report-limits">
          <h2>Bu rapor neyi göstermez?</h2>
          <p>
            Bu bir ön değerlendirmedir. Girilen yapım yılı, kat sayısı ve konumdan otomatik olarak üretilmiştir;
            bina yerinde incelenmemiş, beton, demir ve zemin ölçülmemiştir. Yanlış bilgi yanlış not verir.
          </p>
          <p>
            Resmi risk tespit raporunun yerini tutmaz ve hukuki geçerliliği yoktur. Kesin sonuç için Çevre,
            Şehircilik ve İklim Değişikliği Bakanlığı’nın lisanslandırdığı bir kuruluşa başvurun.
          </p>
        </div>
      </section>
    </article>
  );
}

export default PrintReport;
