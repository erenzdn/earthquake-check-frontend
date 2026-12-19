import React from "react";
import Building from "./Building";

const PRINCIPLES = [
  {
    name: "Kaynağı belli",
    text: "AFAD zemin verileri, deprem yönetmelikleri ve yapı mühendisliği parametreleri temel alınır."
  },
  {
    name: "Herkes okuyabilsin",
    text: "Teknik rapor dili yerine bir harf, bir puan ve ne yapmanız gerektiği."
  },
  {
    name: "Adresiniz sizde kalır",
    text: "Değerlendirdiğiniz bina ya da adres veritabanımıza kaydedilmez."
  }
];

const BUILT_WITH = [
  {
    name: "Arayüz",
    text: "React ile yazıldı. Binalar hazır görsel değil, girdiğiniz yıl ve kat sayısına göre anında çizilir."
  },
  {
    name: "Coğrafi veri",
    text: "Koordinattan zemin sınıfı, en yakın fay uzaklığı ve bölgesel ivme katsayıları hesaplanır."
  },
  {
    name: "Deprem mühendisliği",
    text: "Bina yaşı ve kat sayısı, Türkiye Bina Deprem Yönetmeliği (TBDY) esaslarına göre modellenir."
  }
];

function DefinitionSection({ id, title, items }) {
  return (
    <section className="sources" aria-labelledby={id}>
      <div className="wrap">
        <h2 id={id}>{title}</h2>
        <dl>
          {items.map((item) => (
            <div key={item.name}>
              <dt>{item.name}</dt>
              <dd>{item.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function About() {
  return (
    <>
      <section className="page-head page-head-street">
        <div className="wrap">
          <h1>Herkes kendi binasını sorabilsin diye.</h1>
          <p>EarthquakeCheck, deprem riskini herkesin anlayacağı bir cevaba çeviren ücretsiz ve bağımsız bir proje.</p>
        </div>
        <div className="page-street" aria-hidden="true">
          <Building year={1990} floors={5} raise={100} viewHeight={320} />
          <Building year={1968} floors={3} raise={300} viewHeight={320} />
          <Building year={2012} floors={6} raise={200} viewHeight={320} />
        </div>
      </section>

      <section className="founder" aria-labelledby="founder-title">
        <div className="wrap founder-inner">
          <div>
            <h2 id="founder-title">Mehmet Eren Özden</h2>
            <p className="founder-role">Kurucu, kıdemli yazılım mühendisi ve sistem mimarı</p>
          </div>
          <div className="founder-text">
            <p>Coğrafi bilgi sistemleri, bulut altyapıları ve web teknolojileri üzerine çalışan bir bilgisayar mühendisi. EarthquakeCheck’in hesaplama altyapısını ve arayüzünü tasarlayıp geliştirdi.</p>
            <p>AFAD sismik veri entegrasyonunu, koordinattan zemin sınıfı bulan algoritmaları ve Türkiye Bina Deprem Yönetmeliği parametrelerinin dijitale aktarılmasını yürütüyor.</p>
            <p><a href="https://mehmeterenozden.com" target="_blank" rel="noopener noreferrer">mehmeterenozden.com</a></p>
          </div>
        </div>
      </section>

      <DefinitionSection id="principles-title" title="Nasıl çalışıyoruz?" items={PRINCIPLES} />
      <DefinitionSection id="built-title" title="Altında ne var?" items={BUILT_WITH} />

      <p className="wrap credits">Veri sağlayıcı: AFAD. Akademik katkı: TÜBİTAK.</p>
    </>
  );
}

export default About;
