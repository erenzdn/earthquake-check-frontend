import React, { useState } from "react";
import AddressForm from "./AddressForm";
import EraStreet from "./EraStreet";
import Faq from "./Faq";
import Hero from "./Hero";
import QuakeMap from "./QuakeMap";

const FAQ_ITEMS = [
  {
    q: "Bu not resmi rapor yerine geçer mi?",
    a: "Hayır. Not yalnızca yapım yılına, kat sayısına ve konuma bakar. Binanın betonunu, demirini, zeminini ya da sonradan yapılan tadilatı göremez. Yasal geçerliliği olan sonuç için Çevre, Şehircilik ve İklim Değişikliği Bakanlığı’nın lisanslandırdığı bir kuruluşa başvurun."
  },
  {
    q: "Binamın yapım yılını bilmiyorum, ne yapayım?",
    a: "Ruhsat ve iskan belgesinde yazar; bunları belediyenin imar arşivinden isteyebilirsiniz. Bulana kadar yaklaşık bir yıl girin, ama 1975, 1998, 2007 ve 2019’un hangi tarafında kaldığı notu değiştirir."
  },
  {
    q: "Girdiğim adres kaydediliyor mu?",
    a: "Evet. Adres, konum, yapım yılı, kat sayısı ve çıkan not veritabanımızda saklanır. Yazdığınız adres, koordinatını bulmak için OpenStreetMap’in arama servisine de gönderilir. Kaydınızın silinmesini isterseniz İletişim sayfasından yazın; adresi ya da rapor numarasını belirtmeniz yeterli."
  },
  {
    q: "Notum düşük çıkarsa ilk adım ne?",
    a: "Düşük not binanızın yıkılacağı anlamına gelmez. Apartman yönetimiyle konuşun ve resmi risk tespiti için başvurun. Bu sırada ağır eşyaları duvara sabitleyin, toplanma alanınızı öğrenin ve deprem çantanızı hazırlayın."
  }
];

function Home() {
  const [year, setYear] = useState(1987);
  const [floors, setFloors] = useState(6);
  // Forma ziyaretçinin seçtiği ya da düğmeye basarak onayladığı değerler taşınır.
  const [chosen, setChosen] = useState({ year: "", floors: "" });

  return (
    <>
      <Hero
        year={year}
        floors={floors}
        onYearChange={(value) => {
          setYear(value);
          setChosen((current) => ({ ...current, year: String(value) }));
        }}
        onFloorsChange={(value) => {
          setFloors(value);
          setChosen((current) => ({ ...current, floors: String(value) }));
        }}
        onStart={() => setChosen({ year: String(year), floors: String(floors) })}
      />

      <section className="assess" id="risk-form" aria-labelledby="assess-title">
        <div className="wrap">
          <h2 id="assess-title">Binanızı değerlendirin</h2>
          <AddressForm initialYearBuilt={chosen.year} initialFloorCount={chosen.floors} />
        </div>
      </section>

      <EraStreet />
      <QuakeMap />

      <section className="questions" aria-labelledby="questions-title">
        <div className="wrap questions-inner">
          <h2 id="questions-title">Sık sorulanlar</h2>
          <Faq items={FAQ_ITEMS} />
        </div>
      </section>
    </>
  );
}

export default Home;
