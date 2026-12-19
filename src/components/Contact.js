import React, { useState } from 'react';
import { submitContactMessage } from '../Api';

const BELLS = [
  { label: "E-posta", text: "mehmeteren850@gmail.com", href: "mailto:mehmeteren850@gmail.com" },
  { label: "Telefon", text: "+90 507 027 6300", href: "tel:+905070276300" },
  { label: "LinkedIn", text: "mehmet-eren-özden", href: "https://www.linkedin.com/in/mehmet-eren-%C3%B6zden" },
  { label: "GitHub", text: "erenzdn", href: "https://github.com/erenzdn" },
  { label: "Web sitesi", text: "mehmeterenozden.com", href: "https://mehmeterenozden.com" }
];

function Contact() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    subject: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);
    setErrorMessage('');

    try {
      await submitContactMessage({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim()
      });

      setSubmitStatus('success');
      setFormData({
        fullName: '',
        email: '',
        subject: '',
        message: ''
      });

      setTimeout(() => {
        setSubmitStatus(null);
      }, 5000);
    } catch (error) {
      setSubmitStatus('error');
      if (error.status === 429) {
        setErrorMessage('Çok fazla mesaj gönderdiniz. Lütfen bir süre sonra tekrar deneyin.');
      } else if (error.status === 400) {
        setErrorMessage(error.message || 'Gönderilen bilgiler geçersiz. Lütfen alanları kontrol edin.');
      } else {
        setErrorMessage('Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="entrance">
      <div className="wrap entrance-inner">
        <div className="mailbox">
          <span className="mailbox-slot" aria-hidden="true" />
          <h1>Mesaj bırakın</h1>
          <p>Hata bildirimi, notunuzla ilgili soru ya da öneri: doğrudan projeyi geliştiren kişiye ulaşır.</p>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="fullName">Ad soyad</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
                maxLength={120}
                autoComplete="name"
                placeholder="Örnek: Ayşe Yılmaz…"
              />
            </div>
            <div className="field">
              <label htmlFor="email">E-posta</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                maxLength={255}
                autoComplete="email"
                spellCheck={false}
                placeholder="Örnek: ayse@ornek.com…"
              />
            </div>
            <div className="field">
              <label htmlFor="subject">Konu</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                maxLength={150}
                autoComplete="off"
                placeholder="Örnek: Adresim bulunamadı…"
              />
            </div>
            <div className="field">
              <label htmlFor="message">Mesaj</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                minLength={10}
                maxLength={4000}
                rows={6}
                placeholder="En az 10 karakter…"
              />
            </div>

            <div aria-live="polite">
              {submitStatus === 'success' && (
                <p className="notice notice-ok">Mesajınız gönderildi. En kısa sürede dönüş yapacağız.</p>
              )}
              {submitStatus === 'error' && <p className="notice notice-error">{errorMessage}</p>}
            </div>

            <button type="submit" className="button" disabled={isSubmitting}>
              {isSubmitting ? 'Gönderiliyor…' : 'Mesajı gönder'}
            </button>
          </form>
        </div>

        <div className="bells">
          <h2>Ya da zili çalın</h2>
          <ul>
            {BELLS.map(({ label, text, href }) => (
              <li key={label}>
                <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>
                  <span className="bell-button" aria-hidden="true" />
                  <span>
                    <span className="bell-label">{label}</span>
                    <strong>{text}</strong>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="kerb" aria-hidden="true" />
    </section>
  );
}

export default Contact;
