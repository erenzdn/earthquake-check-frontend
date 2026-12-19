import React from "react";
import { Link } from "react-router-dom";

const RESOURCES = [
  { href: "https://deprem.afad.gov.tr", label: "AFAD deprem portalı" },
  { href: "https://www.afad.gov.tr/afet-cantasi-nasil-hazirlanir", label: "Deprem çantası rehberi" },
  { href: "http://www.koeri.boun.edu.tr/sismo", label: "Kandilli Rasathanesi" },
  { href: "https://www.e-devlet.gov.tr", label: "e-Devlet hasar tespit kaydı" }
];

const CONTACT = [
  { href: "https://www.linkedin.com/in/mehmet-eren-%C3%B6zden", label: "LinkedIn" },
  { href: "https://github.com/erenzdn", label: "GitHub" },
  { href: "https://mehmeterenozden.com", label: "mehmeterenozden.com" }
];

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer-inner">
        <div className="site-footer-about">
          <p className="site-footer-name" translate="no">EarthquakeCheck</p>
          <p>Binanızın deprem karşısındaki durumuna dair ilk fikri veren ücretsiz bir proje. TÜBİTAK 2209-A programı kapsamında geliştirildi. Resmi risk tespit raporu değildir.</p>
        </div>
        <div>
          <h2>Sayfalar</h2>
          <ul>
            <li><Link to="/#risk-form">Binamı değerlendir</Link></li>
            <li><Link to="/nasil-calisir">Nasıl çalışır</Link></li>
            <li><Link to="/hakkimizda">Hakkımızda</Link></li>
            <li><Link to="/iletisim">İletişim</Link></li>
          </ul>
        </div>
        <div>
          <h2>Afet kaynakları</h2>
          <ul>
            {RESOURCES.map(({ href, label }) => (
              <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Bağlantılar</h2>
          <ul>
            {CONTACT.map(({ href, label }) => (
              <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>
            ))}
            <li><a href="mailto:mehmeteren850@gmail.com">E-posta gönder</a></li>
          </ul>
        </div>
      </div>
      <p className="wrap site-footer-legal">© 2026 EarthquakeCheck. Tüm hakları saklıdır.</p>
    </footer>
  );
}

export default Footer;
