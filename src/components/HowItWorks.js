import React, { useRef } from "react";
import { Link } from "react-router-dom";
import AddressFigure from "./AddressFigure";
import Building from "./Building";
import GradePlate from "./GradePlate";
import HazardMap from "./HazardMap";
import SoilFigure from "./SoilFigure";
import { GRADES, GRADE_LETTERS } from "../data/grades";
import { FLOOR_POINTS, YEAR_POINTS } from "../data/scoring";
import { useFirstView, useStreet } from "../motion/hooks";

// Üç bina aynı sarsıntıda: alçak olan hızlı, yüksek olan yavaş salınır.
function SwayFigure() {
  const [street, shaking] = useStreet();
  const ref = useRef(null);
  useFirstView(ref, () => street.pushAll(16), { threshold: 0.7 });

  return (
    <div className="process-figure" ref={ref}>
      <div className="process-buildings" aria-hidden="true">
        <Building year={1968} floors={3} street={street} viewHeight={430} />
        <Building year={1990} floors={6} street={street} viewHeight={430} />
        <Building year={2022} floors={8} street={street} viewHeight={430} />
      </div>
      <button
        type="button"
        className="button button-plain"
        onClick={() => (shaking ? street.stop() : street.quake())}
      >
        {shaking ? "Durdur" : "Üçünü birden salla"}
      </button>
    </div>
  );
}

function PointTable({ caption, head, rows }) {
  return (
    <table className="points">
      <caption>{caption}</caption>
      <thead className="visually-hidden">
        <tr><th scope="col">{head}</th><th scope="col">Etki</th></tr>
      </thead>
      <tbody>
        {rows.map(([name, effect]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>{effect}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const minus = ([name, points]) => [name, `−${points}`];

function HowItWorks() {
  return (
    <>
      <section className="page-head page-head-short">
        <div className="wrap">
          <h1>Not nasıl hesaplanıyor?</h1>
          <p>Binanızın yeri, yapım yılı ve kat sayısı 100 puandan düşülerek bir harfe çevrilir. Hesabın tamamı bu sayfada.</p>
        </div>
      </section>

      <ol className="wrap process">
        <li>
          <span className="plate" aria-hidden="true">1</span>
          <div className="process-text">
            <h2>Binanın yerini buluruz</h2>
            <p>Yazdığınız adresin koordinatı OpenStreetMap’te aranır. Adres eksikse ya da sokak yeni açıldıysa binayı haritadan işaretlemek daha doğru sonuç verir.</p>
            <p>Adres bulunamazsa tahmin yürütmeyiz, haritadan seçmenizi isteriz.</p>
          </div>
          <AddressFigure />
        </li>
        <li>
          <span className="plate" aria-hidden="true">2</span>
          <div className="process-text">
            <h2>Binayı tanırız</h2>
            <p><strong>Yapım yılı</strong>, binanın hangi deprem yönetmeliğine göre yapıldığını gösterir. Puanı en çok bu etkiler.</p>
            <p><strong>Kat sayısı</strong>, binanın nasıl sallandığını belirler. Alçak binalar kısa ve sert, yüksek binalar uzun ve ağır salınır.</p>
          </div>
          <SwayFigure />
        </li>
        <li>
          <span className="plate" aria-hidden="true">3</span>
          <div className="process-text">
            <h2>Yerin ne kadar sarsılabileceğine bakarız</h2>
            <p>Koordinatınıza en yakın noktanın beklenen en büyük yer ivmesi okunur. Bu, 50 yıl içinde aşılma olasılığı %10 olan değerdir. Tablonun noktaları yaklaşık 10 kilometre aralıklıdır.</p>
            <p>Aynı bina, haritanın koyu yerinde daha düşük, açık yerinde daha yüksek not alır.</p>
          </div>
          <div className="process-figure"><HazardMap /></div>
        </li>
        <li>
          <span className="plate" aria-hidden="true">4</span>
          <div className="process-text">
            <h2>Harf notunu veririz</h2>
            <p>Sonuçta bir harf, 100 üzerinden bir puan ve puanın nereden düştüğünü gösteren bir döküm görürsünüz. Raporu yazdırabilir ya da PDF olarak kaydedebilirsiniz.</p>
          </div>
          <dl className="process-figure grade-list">
            {GRADE_LETTERS.map((letter) => (
              <div key={letter}>
                <dt><GradePlate grade={letter} size="sm" /></dt>
                <dd>{GRADES[letter].text}</dd>
              </div>
            ))}
          </dl>
        </li>
      </ol>

      <section className="weights" aria-labelledby="weights-title">
        <div className="wrap">
          <h2 id="weights-title">Puan tablosu</h2>
          <p className="section-lead">Yıl ve kat puanları toplanır, konum katsayısıyla çarpılır ve 100’den düşülür.</p>
          <div className="weights-tables">
            <PointTable caption="Yapım yılı" head="Dönem" rows={YEAR_POINTS.map(minus)} />
            <PointTable caption="Kat sayısı" head="Kat" rows={FLOOR_POINTS.map(minus)} />
            <PointTable
              caption="Konum katsayısı"
              head="Yer ivmesi"
              rows={[["0,10 g ve altı", "× 0,6"], ["0,35 g", "× 1,0"], ["0,60 g ve üstü", "× 1,4"]]}
            />
          </div>
          <p className="weights-example">
            <GradePlate grade="D" size="sm" />
            <span><strong>Örnek:</strong> Kadıköy’de 1987 yapımı 6 katlı bir binada yer ivmesi 0,45 g, katsayı 1,15’tir. 100 − (40 + 8) × 1,15 = 45 puan.</span>
          </p>
          <p className="section-lead">Harf sınırları: A 90, B 75, C 60, D 45, E 30 puandan başlar, altı F’dir.</p>
        </div>
      </section>

      <section className="limits" aria-labelledby="limits-title">
        <div className="wrap">
          <div>
            <h2 id="limits-title">Bu not neyi göremez?</h2>
            <div className="limits-text">
              <p>Çizimdeki iki bina aynı notu alır, çünkü hesap zemini bilmez. Oysa gevşek ve suya doygun zemin sarsıntıyı büyütebilir. Betonun kalitesi, demirin durumu ve kesilmiş kolonlar da bu hesapta yoktur.</p>
              <p>Puan ağırlıklarını proje için biz belirledik; bir inşaat mühendisi tarafından onaylanmadılar. Notu resmi rapor yerine değil, araştırmaya nereden başlayacağınızı görmek için kullanın. EarthquakeCheck, bu nota dayanarak alınan kararlardan hukuki sorumluluk kabul etmez.</p>
              <Link className="button" to="/#risk-form">Binamı değerlendir</Link>
            </div>
          </div>
          <SoilFigure />
        </div>
      </section>
    </>
  );
}

export default HowItWorks;
