import { useEffect, useState } from "react";
import { orgApi } from "../api/authOrg";

function formatDateTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function OrgBookingsSection({ orgSlug, services = [] }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [serviceId, setServiceId] = useState("");
  const [startTime, setStartTime] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    if (services.length > 0 && !serviceId) {
      setServiceId(String(services[0].id));
    }
  }, [services, serviceId]);

  useEffect(() => {
    if (!orgSlug) {
      setBookings([]);
      setErrorMsg("");
      return;
    }

    let cancelled = false;
    setLoading(true);
    setErrorMsg("");

    orgApi
      .getBookings(orgSlug)
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.results || [];
        setBookings(list);
      })
      .catch((err) => {
        if (cancelled) return;
        setBookings([]);
        setErrorMsg(
          err.response?.data?.detail || "تعذر جلب حجوزات المؤسسة."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [orgSlug]);

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!orgSlug || !serviceId || !startTime) return;

    setSubmitting(true);
    setStatusMsg("");
    setErrorMsg("");

    try {
      const isoStart = new Date(startTime).toISOString();
      const payload = {
        service: Number(serviceId),
        start_time: isoStart,
      };
      if (notes.trim()) {
        payload.notes = notes.trim();
      }

      const res = await orgApi.createBooking(orgSlug, payload);
      setBookings((prev) => [res.data, ...prev]);
      setStartTime("");
      setNotes("");
      setStatusMsg("تم إنشاء الحجز بنجاح.");
    } catch (err) {
      const data = err.response?.data;
      setErrorMsg(
        data?.service?.[0] ||
          data?.start_time?.[0] ||
          data?.non_field_errors?.[0] ||
          data?.detail ||
          "تعذر إنشاء الحجز."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!orgSlug) return null;

  return (
    <section className="card" style={{ marginTop: "1.5rem" }}>
      <h3 className="card-title">حجوزات المؤسسة ({bookings.length})</h3>

      <form
        onSubmit={handleCreateBooking}
        style={{
          display: "flex",
          gap: "0.5rem",
          flexWrap: "wrap",
          alignItems: "center",
          marginBottom: "1rem",
        }}
      >
        <select
          value={serviceId}
          onChange={(e) => setServiceId(e.target.value)}
          required
          className="select-field"
          style={{ flex: 1, minWidth: "180px" }}
        >
          {services.length === 0 ? (
            <option value="">أضف خدمة أولاً</option>
          ) : (
            services.map((srv) => (
              <option key={srv.id} value={srv.id}>
                {srv.name} ({srv.duration_minutes}m)
              </option>
            ))
          )}
        </select>

        <input
          type="datetime-local"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          required
          dir="ltr"
          className="input-field ltr-text"
          style={{ width: "225px" }}
        />

        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="ملاحظات (اختياري)"
          className="input-field"
          style={{ flex: 1, minWidth: "180px" }}
        />

        <button
          type="submit"
          disabled={submitting || services.length === 0}
          className="btn btn-primary"
        >
          {submitting ? "جاري الحجز..." : "إضافة حجز"}
        </button>
      </form>

      {statusMsg && (
        <div className="alert alert-success" style={{ marginBottom: "0.85rem" }}>
          {statusMsg}
        </div>
      )}

      {loading && (
        <p style={{ margin: 0, color: "var(--text-muted)" }}>
          جاري تحميل الحجوزات...
        </p>
      )}
      {!loading && errorMsg && (
        <div className="alert alert-error">{errorMsg}</div>
      )}
      {!loading && !errorMsg && bookings.length === 0 && (
        <p style={{ margin: 0, color: "var(--text-muted)" }}>
          لا توجد حجوزات مسجلة حالياً.
        </p>
      )}

      {!loading && !errorMsg && bookings.length > 0 && (
        <ul
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
          }}
        >
          {bookings.map((item, idx) => {
            const srvTitle = item.service_name || `Service #${item.service}`;
            const clientName = item.client_username || "";
            const status = item.status || "";

            return (
              <li
                key={item.id ?? `booking-${idx}`}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.75rem",
                  flexWrap: "wrap",
                  padding: "0.65rem 0.9rem",
                  backgroundColor: "var(--bg-subtle)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <div>
                  <strong>{srvTitle}</strong>
                  {clientName && (
                    <span
                      className="ltr-text"
                      style={{
                        marginInlineStart: "0.5rem",
                        fontSize: "0.85rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      ({clientName})
                    </span>
                  )}
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--text-muted)",
                      marginTop: "0.2rem",
                    }}
                  >
                    من: {formatDateTime(item.start_time)}
                    {item.end_time ? ` — إلى: ${formatDateTime(item.end_time)}` : ""}
                  </div>
                  {item.notes && (
                    <div style={{ fontSize: "0.85rem", marginTop: "0.2rem" }}>
                      ملاحظة: {item.notes}
                    </div>
                  )}
                </div>

                {status && <code className="ltr-text">{status}</code>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}