import React from "react";
import { Link } from "react-router-dom";
import Building from "./Building";

function About() {
  return (
    <>
      <section className="page-head page-head-street">
        <div className="wrap">
          <h1>Bu siteyi kim yapıyor?</h1>
          <p>EarthquakeCheck, TÜBİTAK 2209-A programı kapsamında geliştirilen ücretsiz bir proje.</p>
        </div>
        <div className="page-street" aria-hidden="true">
          <Building year={1990} floors={5} raise={100} viewHeight={320} />
          <Building year={1968} floors={3} raise={300} viewHeight={320} />
          <Building year={2012} floors={6} raise={200} viewHeight={320} />
        </div>
      </section>

      <article className="wrap letter">
        <p className="letter-open">Ben Mehmet Eren Özden, bilgisayar mühendisiyim. Bu sitenin hesabını da arayüzünü de ben yazdım.</p>
        <div>
          <p>Deprem riskini anlatan belgeler çoğunlukla uzman diliyle yazılıyor. Burada üç soruluk bir formla, oturduğunuz bina hakkında anlaşılır bir ilk fikir vermeye çalışıyorum.</p>
          <p>Bir hesabın size harf notu vermesi, ona körü körüne güvenmeniz için yeterli değil. Bu yüzden <Link to="/nasil-calisir">puan tablosunun tamamı</Link> açık: hangi bilginin kaç puan düşürdüğünü ve hesabın neleri göremediğini orada okuyabilirsiniz.</p>
          <p>Değerlendirdiğiniz binanın adresi, konumu ve notu veritabanında saklanır. Kaydınızın silinmesini isterseniz <Link to="/iletisim">yazmanız</Link> yeterli.</p>
          <p>Bir konum için veri yoksa ya da adres bulunamazsa, tahmini bir not yerine bunu söylüyorum.</p>
          <p>Bir yanlış görürseniz <Link to="/iletisim">bana yazın</Link>. Diğer işlerim <a href="https://mehmeterenozden.com" target="_blank" rel="noopener noreferrer">mehmeterenozden.com</a> adresinde.</p>
          <p className="letter-sign">Mehmet Eren Özden</p>
        </div>
      </article>
    </>
  );
}

export default About;
