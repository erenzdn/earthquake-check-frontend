import React, { useState } from 'react';
import { submitContactMessage } from '../Api';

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
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Bize yazın.</h1>
          <p>Bir hata mı gördünüz, notunuzla ilgili sorunuz mu var? Mesajınız doğrudan projeyi geliştiren kişiye ulaşır.</p>
        </div>
      </section>

      <section className="wrap contact">
        <div className="contact-form">
          <h2>Mesaj gönderin</h2>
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

        <div className="contact-info">
          <dl>
            <div>
              <dt>E-posta</dt>
              <dd><a href="mailto:mehmeteren850@gmail.com">mehmeteren850@gmail.com</a></dd>
            </div>
            <div>
              <dt>Telefon</dt>
              <dd><a href="tel:+905070276300">+90 507 027 6300</a></dd>
            </div>
            <div>
              <dt>Adres</dt>
              <dd>İstanbul, Türkiye</dd>
            </div>
          </dl>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d48168.83165063538!2d28.950779079101566!3d41.03644605!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cab7650656bd63%3A0x8ca058b28c20b6c3!2zTWFzbGFrLCDFnmnFn2xpL8Swc3RhbmJ1bA!5e0!3m2!1str!2str!4v1652278456023!5m2!1str!2str"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="EarthquakeCheck konumu, İstanbul"
          />
        </div>
      </section>
    </>
  );
}

export default Contact;
