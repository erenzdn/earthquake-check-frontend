import React, { useRef } from "react";
import { Link } from "react-router-dom";
import Building from "./Building";
import Faq from "./Faq";
import GradePlate from "./GradePlate";
import { GRADES, GRADE_LETTERS } from "../data/grades";
import { useFirstView, useStreet } from "../motion/hooks";

const SOURCES = [
  {
    name: "AFAD ve Kandilli Rasathanesi",
    text: "Diri fay hatları, deprem kayıtları ve bölgesel istatistikler."
  },
  {
    name: "Türkiye Bina Deprem Yönetmeliği",
    text: "1975, 1998, 2007 ve 2018 yönetmelikleri. Binanın yaşı bu dönemlere göre ağırlıklandırılır."
  },
  {
    name: "USGS",
    text: "Uluslararası ivme modelleri ve levha hareketi verileri."
  },
  {
    name: "Zemin haritaları",
    text: "İl ve ilçe bazında zemin sınıfları, mikrobölgeleme çalışmaları ve sıvılaşma potansiyeli."
  }
];

const FAQ_ITEMS = [
  {
    q: "Bu not resmi rapor yerine geçer mi?",
    a: "Hayır. Yasal geçerliliği olan bir sonuç için Çevre, Şehircilik ve İklim Değişikliği Bakanlığı’nın lisanslandırdığı bir kuruluşa karot testi ve zemin etüdü yaptırmanız gerekir."
  },
  {
    q: "A ile F arasındaki harfler ne anlatıyor?",
    a: "A ve B, güncel yönetmeliklere yakın ve zemini iyi binaları gösterir. C ve D orta bölgedir, bir mühendisin bakması iyi olur. E ve F ise eski yapı ya da zayıf zemin nedeniyle öncelikle incelenmesi gereken binalardır."
  },
  {
    q: "Zemin verileri ne kadar güncel?",
    a: "Zemin sınıfı ve fay uzaklığı, AFAD ile yerel yönetimlerin yayımladığı haritalara dayanır. Koordinatınıza en yakın veri noktası kullanılır."
  },
  {
    q: "Yüksek risk çıkarsa ilk adım ne?",
    a: "Apartman yönetimiyle konuşun ve resmi risk tespiti için başvurun. Bu sırada ağır eşyaları duvara sabitleyin, toplanma alanınızı öğrenin ve deprem çantanızı hazırlayın."
  }
];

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

function HowItWorks() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Üç bilgi, bir harf.</h1>
          <p>Binanızın nerede olduğunu, ne zaman yapıldığını ve kaç katlı olduğunu bilmek, deprem karşısındaki durumuna dair çok şey söyler. Not şöyle oluşuyor.</p>
        </div>
      </section>

      <ol className="wrap process">
        <li>
          <span className="plate" aria-hidden="true">1</span>
          <div className="process-text">
            <h2>Binanın yerini buluruz</h2>
            <p>Adresinizi yazarsınız, sistem koordinatını bulur. Adres eksik ya da yeni açılmış bir sokaktaysa haritadan binanın üstüne dokunmak daha doğru sonuç verir.</p>
            <p>Birkaç yüz metre bile fark eder: dere yatağındaki bina ile yamaçtaki bina aynı mahallede olup farklı zemine oturabilir.</p>
          </div>
        </li>
        <li>
          <span className="plate" aria-hidden="true">2</span>
          <div className="process-text">
            <h2>Binayı tanırız</h2>
            <p><strong>Yapım yılı</strong>, binanın hangi deprem yönetmeliğine göre yapıldığını gösterir.</p>
            <p><strong>Kat sayısı</strong>, binanın ne kadar yavaş ya da hızlı sallandığını belirler. Alçak binalar kısa ve sert, yüksek binalar uzun ve ağır salınır.</p>
          </div>
          <SwayFigure />
        </li>
        <li>
          <span className="plate" aria-hidden="true">3</span>
          <div className="process-text">
            <h2>Çevresine bakarız</h2>
            <p>Koordinatınız üç veriyle karşılaştırılır: en yakın diri faya uzaklık, zeminin sınıfı ve sıvılaşma riski, bölgede geçmişte olmuş depremler.</p>
          </div>
        </li>
        <li>
          <span className="plate" aria-hidden="true">4</span>
          <div className="process-text">
            <h2>Harf notunu veririz</h2>
            <p>Sonuçta bir harf, bir güvenlik puanı, size özel öneriler ve en yakın toplanma alanı yer alır. Raporu yazdırabilir ya da PDF olarak kaydedebilirsiniz.</p>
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

      <section className="sources" aria-labelledby="sources-title">
        <div className="wrap">
          <h2 id="sources-title">Veriler nereden geliyor?</h2>
          <dl>
            {SOURCES.map((source) => (
              <div key={source.name}>
                <dt>{source.name}</dt>
                <dd>{source.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="questions" aria-labelledby="how-questions">
        <div className="wrap questions-inner">
          <h2 id="how-questions">Sık sorulanlar</h2>
          <Faq items={FAQ_ITEMS} />
        </div>
      </section>

      <section className="limits" aria-labelledby="limits-title">
        <div className="wrap">
          <h2 id="limits-title">Bu not neyi söyleyemez?</h2>
          <div className="limits-text">
            <p>Bu bir ön değerlendirmedir ve binanızın gerçek deprem performansını göstermez. Hiçbir bina için resmi mühendislik raporu yerine konulamaz. Güvenliğinizden endişe ediyorsanız resmi inceleme yaptırın.</p>
            <p>Sonuç, girdiğiniz yapım yılı ve kat sayısına dayanır; yanlış bilgi yanlış not verir. EarthquakeCheck, buradaki verilere dayanarak alınan kararlardan hukuki sorumluluk kabul etmez.</p>
            <Link className="button" to="/#risk-form">Binamı değerlendir</Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default HowItWorks;
