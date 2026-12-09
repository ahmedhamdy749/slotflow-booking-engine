import { useState } from "react";
import { orgApi } from "../api/authOrg";
import { useAuth } from "../context/AuthContext";

function toSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function OrgSwitcher() {
  const {
    organizations,
    activeOrgSlug,
    selectOrganization,
    refreshOrganizations,
  } = useAuth();

  const [newOrgName, setNewOrgName] = useState("");
  const [creating, setCreating] = useState(false);
  const [orgError, setOrgError] = useState("");

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    const trimmed = newOrgName.trim();
    if (!trimmed) return;

    setOrgError("");
    setCreating(true);
    try {
      const payload = { name: trimmed };
      const generatedSlug = toSlug(trimmed);
      if (generatedSlug) {
        payload.slug = generatedSlug;
      }

      const res = await orgApi.createOrganization(payload);
      setNewOrgName("");
      await refreshOrganizations();
      if (res.data?.slug) {
        selectOrganization(res.data.slug);
      }
    } catch (err) {
      const data = err.response?.data;
      const msg =
        data?.name?.[0] ||
        data?.slug?.[0] ||
        data?.detail ||
        "تعذر إنشاء المؤسسة الجديدة.";
      setOrgError(msg);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="card">
      <h3 className="card-title">المؤسسات (Organizations)</h3>

      <div className="form-group">
        <label htmlFor="orgSelect" className="form-label">
          المؤسسة النشطة
        </label>
        <select
          id="orgSelect"
          value={activeOrgSlug}
          onChange={(e) => selectOrganization(e.target.value)}
          className="select-field"
        >
          {organizations.length === 0 && (
            <option value="">لا توجد مؤسسات بعد</option>
          )}
          {organizations.map((org) => (
            <option key={org.slug} value={org.slug} className="ltr-text">
              {org.name} ({org.slug})
            </option>
          ))}
        </select>
      </div>

      <form
        onSubmit={handleCreateOrg}
        style={{
          display: "flex",
          gap: "0.5rem",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <input
          type="text"
          placeholder="اسم مؤسسة جديدة (مثلاً Acme Clinic)..."
          value={newOrgName}
          onChange={(e) => setNewOrgName(e.target.value)}
          className="input-field"
          style={{ flex: 1, minWidth: "220px" }}
        />
        <button
          type="submit"
          disabled={creating}
          className="btn btn-primary"
        >
          {creating ? "جاري الإنشاء..." : "إنشاء مؤسسة"}
        </button>
      </form>

      {orgError && <div className="alert alert-error">{orgError}</div>}
    </div>
  );
}