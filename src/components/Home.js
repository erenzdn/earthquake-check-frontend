import React, { useState } from "react";
import AddressForm from "./AddressForm";
import EraStreet from "./EraStreet";
import Faq from "./Faq";
import Hero from "./Hero";
import QuakeMap from "./QuakeMap";

const FAQ_ITEMS = [
  {
    q: "Bu ön değerlendirmeye ne kadar güvenebilirim?",
    a: "Not; binanızın konumu, yapım yılı ve kat sayısı üzerinden hesaplanır. Binanın içindeki betonu, demiri ya da sonradan yapılan tadilatı göremez. Size bir fikir verir, resmi raporun yerini tutmaz."
  },
  {
    q: "Hangi bilgilere ihtiyacım var?",
    a: "Adres ya da haritadaki konum, yapım yılı ve toplam kat sayısı yeterli. Resmi belge gerekmiyor."
  },
  {
    q: "Girdiğim adres kaydediliyor mu?",
    a: "Hayır. Konum ve bina bilgileri yalnızca hesaplama sırasında kullanılır, veritabanımızda saklanmaz ve üçüncü taraflarla paylaşılmaz."
  },
  {
    q: "Notum düşük çıkarsa ne yapmalıyım?",
    a: "Paniğe kapılmayın; düşük not binanızın yıkılacağı anlamına gelmez. Çevre, Şehircilik ve İklim Değişikliği Bakanlığı’nın lisanslandırdığı bir kuruluşa ya da belediyenize başvurup resmi risk tespiti isteyin."
  }
];

function Home() {
  const [year, setYear] = useState(1987);
  const [floors, setFloors] = useState(6);
  // Forma yalnızca ziyaretçinin kendisinin seçtiği değerler taşınır.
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
      />
      <QuakeMap />

      <section className="assess" id="risk-form" aria-labelledby="assess-title">
        <div className="wrap">
          <h2 id="assess-title">Binanızı değerlendirin</h2>
          <AddressForm initialYearBuilt={chosen.year} initialFloorCount={chosen.floors} />
        </div>
      </section>

      <EraStreet />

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
