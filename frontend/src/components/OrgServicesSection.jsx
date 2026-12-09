import { useEffect, useState } from "react";
import { orgApi } from "../api/authOrg";

export default function OrgServicesSection({ orgSlug, onServicesChange }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [name, setName] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("30");
  const [price, setPrice] = useState("0.00");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    if (!orgSlug) {
      setServices([]);
      setErrorMsg("");
      onServicesChange?.([]);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setErrorMsg("");

    orgApi
      .getServices(orgSlug)
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.results || [];
        setServices(list);
        onServicesChange?.(list);
      })
      .catch((err) => {
        if (cancelled) return;
        setServices([]);
        onServicesChange?.([]);
        setErrorMsg(
          err.response?.data?.detail || "تعذر جلب خدمات المؤسسة."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [orgSlug]);

  const handleCreateService = async (e) => {
    e.preventDefault();
    if (!orgSlug || !name.trim()) return;

    setSubmitting(true);
    setStatusMsg("");
    setErrorMsg("");

    try {
      const payload = {
        name: name.trim(),
        duration_minutes: Number(durationMinutes) || 30,
        price: price !== "" ? String(price) : "0.00",
      };
      if (description.trim()) {
        payload.description = description.trim();
      }

      const res = await orgApi.createService(orgSlug, payload);
      setServices((prev) => {
        const updated = [res.data, ...prev];
        onServicesChange?.(updated);
        return updated;
      });
      setName("");
      setDescription("");
      setStatusMsg("تمت إضافة الخدمة بنجاح.");
    } catch (err) {
      const data = err.response?.data;
      setErrorMsg(
        data?.name?.[0] ||
          data?.duration_minutes?.[0] ||
          data?.price?.[0] ||
          data?.detail ||
          "تعذر إضافة الخدمة."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!orgSlug) return null;

  return (
    <section className="card" style={{ marginTop: "1.5rem" }}>
      <h3 className="card-title">خدمات المؤسسة ({services.length})</h3>

      <form
        onSubmit={handleCreateService}
        style={{
          display: "flex",
          gap: "0.5rem",
          flexWrap: "wrap",
          alignItems: "center",
          marginBottom: "1rem",
        }}
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="اسم الخدمة"
          required
          className="input-field"
          style={{ flex: 1, minWidth: "180px" }}
        />

        <input
          type="number"
          min="1"
          step="5"
          value={durationMinutes}
          onChange={(e) => setDurationMinutes(e.target.value)}
          placeholder="المدة (دقيقة)"
          required
          dir="ltr"
          className="input-field ltr-text"
          style={{ width: "120px" }}
        />

        <input
          type="number"
          min="0"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="السعر"
          dir="ltr"
          className="input-field ltr-text"
          style={{ width: "120px" }}
        />

        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="وصف مختصر (اختياري)"
          className="input-field"
          style={{ flex: 1, minWidth: "180px" }}
        />

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary"
        >
          {submitting ? "جاري الإضافة..." : "إضافة خدمة"}
        </button>
      </form>

      {statusMsg && (
        <div className="alert alert-success" style={{ marginBottom: "0.85rem" }}>
          {statusMsg}
        </div>
      )}

      {loading && (
        <p style={{ margin: 0, color: "var(--text-muted)" }}>
          جاري تحميل الخدمات...
        </p>
      )}
      {!loading && errorMsg && (
        <div className="alert alert-error">{errorMsg}</div>
      )}
      {!loading && !errorMsg && services.length === 0 && (
        <p style={{ margin: 0, color: "var(--text-muted)" }}>
          لا توجد خدمات مسجلة حالياً.
        </p>
      )}

      {!loading && !errorMsg && services.length > 0 && (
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
          {services.map((srv, idx) => {
            const title = srv.name || `service-${idx}`;
            const mins = srv.duration_minutes ?? "";
            const srvPrice = srv.price ?? "";

            return (
              <li
                key={srv.id ?? `${title}-${idx}`}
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
                  <strong>{title}</strong>
                  {srv.description && (
                    <div
                      style={{
                        fontSize: "0.85rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      {srv.description}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  {mins !== "" && <code className="ltr-text">{mins} min</code>}
                  {srvPrice !== "" && <code className="ltr-text">${srvPrice}</code>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}