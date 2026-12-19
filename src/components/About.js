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
        <div>
          <p className="letter-open">Deprem riskini herkes için anlaşılır kılmak.</p>
          <dl className="letter-facts">
            <div><dt>Geliştiren</dt><dd>Mehmet Eren Özden</dd></div>
            <div><dt>Destek</dt><dd>TÜBİTAK 2209-A</dd></div>
            <div><dt>Hesaba giren</dt><dd>Konum, yapım yılı, kat sayısı</dd></div>
            <div><dt>Deprem kayıtları</dt><dd>Kandilli Rasathanesi</dd></div>
            <div><dt>Web</dt><dd><a href="https://mehmeterenozden.com" target="_blank" rel="noopener noreferrer">mehmeterenozden.com</a></dd></div>
            <div><dt>İletişim</dt><dd><Link to="/iletisim">Mesaj gönderin</Link></dd></div>
          </dl>
        </div>
        <div>
          <p>EarthquakeCheck’in kurucusu Mehmet Eren Özden, coğrafi bilgi sistemleri, bulut altyapıları ve modern web teknolojileri alanında uzmanlaşmış bir bilgisayar mühendisidir. Yazılım mühendisliği ile dijital ürün tasarımını bir araya getirerek, deprem riski değerlendirmesini herkesin anlayabileceği sade bir rapora dönüştüren teknik altyapıyı tasarlamış ve hayata geçirmiştir.</p>
          <p>Toplum yararına geliştirilen proje kapsamında; koordinat tabanlı deprem tehlikesi analizinin, Türkiye’deki deprem yönetmeliği dönemlerini esas alan puanlama modelinin ve Kandilli Rasathanesi kayıtlarıyla çalışan canlı deprem haritasının geliştirilmesini yürütmektedir. Amacı, dijital çözümlerle toplumun deprem bilincini artırmaya katkı sağlamaktır.</p>
          <p>EarthquakeCheck şeffaflık ilkesiyle geliştirilmektedir. <Link to="/nasil-calisir">Puan tablosunun tamamı</Link> ve hesabın sınırları herkese açıktır. Sonuçlar ön değerlendirme niteliğindedir, resmi rapor yerine geçmez.</p>
        </div>
      </article>
    </>
  );
}

export default About;
