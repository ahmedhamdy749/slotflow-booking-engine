import { useEffect, useState } from "react";
import { orgApi } from "../api/authOrg";

export default function OrgMembersSection({ orgSlug }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // 1. حالات نموذج إضافة عضو جديد
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("STAFF");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    if (!orgSlug) {
      setMembers([]);
      setErrorMsg("");
      return;
    }

    let cancelled = false;
    setLoading(true);
    setErrorMsg("");

    orgApi
      .getMembers(orgSlug)
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.results || [];
        setMembers(list);
      })
      .catch((err) => {
        if (cancelled) return;
        setMembers([]);
        setErrorMsg(
          err.response?.data?.detail || "تعذر جلب قائمة أعضاء المؤسسة."
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [orgSlug]);

  // 2. دالة إرسال طلب إضافة عضو جديد (POST)
  const handleAddMember = async (e) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!orgSlug || !trimmed) return;

    setSubmitting(true);
    setStatusMsg("");
    setErrorMsg("");

    try {
      const res = await orgApi.addMember(orgSlug, {
        username: trimmed,
        role,
      });
      setMembers((prev) => [res.data, ...prev]);
      setUsername("");
      setStatusMsg("تمت إضافة العضو بنجاح.");
    } catch (err) {
      const data = err.response?.data;
      setErrorMsg(
        data?.username?.[0] ||
          data?.user?.[0] ||
          data?.non_field_errors?.[0] ||
          data?.detail ||
          "تعذر إضافة العضو."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!orgSlug) return null;

  return (
    <section className="card" style={{ marginTop: "1.5rem" }}>
      <h3 className="card-title">أعضاء المؤسسة ({members.length})</h3>

      {/* 3. نموذج إدخال اسم المستخدم واختيار الدور */}
      <form
        onSubmit={handleAddMember}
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
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="username"
          required
          dir="ltr"
          className="input-field ltr-text"
          style={{ flex: 1, minWidth: "200px" }}
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          dir="ltr"
          className="select-field ltr-text"
          style={{ width: "auto", minWidth: "130px" }}
        >
          <option value="STAFF">STAFF</option>
          <option value="CLIENT">CLIENT</option>
          <option value="OWNER">OWNER</option>
        </select>
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary"
        >
          {submitting ? "جاري الإضافة..." : "إضافة عضو"}
        </button>
      </form>

      {statusMsg && (
        <div className="alert alert-success" style={{ marginBottom: "0.85rem" }}>
          {statusMsg}
        </div>
      )}

      {loading && (
        <p style={{ margin: 0, color: "var(--text-muted)" }}>
          جاري تحميل الأعضاء...
        </p>
      )}
      {!loading && errorMsg && (
        <div className="alert alert-error">{errorMsg}</div>
      )}
      {!loading && !errorMsg && members.length === 0 && (
        <p style={{ margin: 0, color: "var(--text-muted)" }}>
          لا يوجد أعضاء معروضون حالياً.
        </p>
      )}

      {!loading && !errorMsg && members.length > 0 && (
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
          {members.map((member, idx) => {
            const memberName =
              member.username ||
              member.user?.username ||
              member.user ||
              `member-${idx}`;
            const memberRole = member.role || "";

            return (
              <li
                key={member.id ?? `${memberName}-${idx}`}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.65rem 0.9rem",
                  backgroundColor: "var(--bg-subtle)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <span className="ltr-text">
                  <strong>{memberName}</strong>
                </span>
                <code className="ltr-text">{memberRole}</code>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}