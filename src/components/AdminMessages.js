import React, { useEffect, useState } from "react";
import { fetchAdminContactMessages, markContactMessageAsRead } from "../Api";

const TOKEN_STORAGE_KEY = "earthquakecheck_admin_token";

function AdminMessages() {
  const [adminToken, setAdminToken] = useState(sessionStorage.getItem(TOKEN_STORAGE_KEY) || "");
  const [messages, setMessages] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadMessages = async (token, pageNumber = 0) => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAdminContactMessages(token, pageNumber, 10);
      setMessages(data.content || []);
      setTotalPages(data.totalPages || 0);
      setPage(data.number || 0);
    } catch (err) {
      setError(err.message || "Mesajlar yüklenemedi.");
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminToken.trim()) {
      loadMessages(adminToken.trim(), page);
    }
  }, [adminToken, page]);

  const handleTokenSubmit = (event) => {
    event.preventDefault();
    const trimmed = adminToken.trim();
    if (!trimmed) {
      setError("Admin token zorunludur.");
      return;
    }
    sessionStorage.setItem(TOKEN_STORAGE_KEY, trimmed);
    setPage(0);
    loadMessages(trimmed, 0);
  };

  const handleMarkAsRead = async (messageId) => {
    try {
      await markContactMessageAsRead(adminToken.trim(), messageId);
      await loadMessages(adminToken.trim(), page);
    } catch (err) {
      setError(err.message || "Mesaj güncellenemedi.");
    }
  };

  return (
    <section className="wrap admin">
      <h1>Gelen mesajlar</h1>

      <form onSubmit={handleTokenSubmit} className="admin-login">
        <div className="field">
          <label htmlFor="adminToken">X-Admin-Token</label>
          <input
            id="adminToken"
            type="password"
            value={adminToken}
            onChange={(e) => setAdminToken(e.target.value)}
            autoComplete="off"
          />
        </div>
        <button type="submit" className="button" disabled={loading}>
          {loading ? "Yükleniyor…" : "Mesajları getir"}
        </button>
      </form>

      {error && <p className="notice notice-error" role="alert">{error}</p>}

      {messages.length > 0 && (
        <>
          <ul className="admin-list">
            {messages.map((message) => (
              <li key={message.id} className={message.status === "UNREAD" ? "is-unread" : undefined}>
                <h2>{message.subject}</h2>
                <p>{message.fullName}, <a href={`mailto:${message.email}`}>{message.email}</a></p>
                <p className="admin-body">{message.message}</p>
                <p className="field-hint">
                  {message.status === "UNREAD" ? "Okunmadı" : "Okundu"}, {message.createdAt}
                </p>
                {message.status === "UNREAD" && (
                  <button type="button" className="button button-plain" onClick={() => handleMarkAsRead(message.id)}>
                    Okundu işaretle
                  </button>
                )}
              </li>
            ))}
          </ul>

          <div className="actions">
            <button
              type="button"
              className="button button-plain"
              disabled={page <= 0 || loading}
              onClick={() => setPage((current) => Math.max(0, current - 1))}
            >
              Önceki
            </button>
            <span>Sayfa {page + 1} / {Math.max(totalPages, 1)}</span>
            <button
              type="button"
              className="button button-plain"
              disabled={page + 1 >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
            >
              Sonraki
            </button>
          </div>
        </>
      )}

      {!loading && adminToken && messages.length === 0 && !error && <p>Gösterilecek mesaj yok.</p>}
    </section>
  );
}

export default AdminMessages;
