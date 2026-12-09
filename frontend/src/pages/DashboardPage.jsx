import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { orgApi } from "../api/authOrg";
import { useAuth } from "../context/AuthContext";
import OrgSwitcher from "../components/OrgSwitcher";
import OrgMembersSection from "../components/OrgMembersSection";
import OrgServicesSection from "../components/OrgServicesSection";
import OrgBookingsSection from "../components/OrgBookingsSection";

export default function DashboardPage() {
  const { userIdentifier, activeOrgSlug, activeOrganization, logout } =
    useAuth();
  const navigate = useNavigate();

  const [orgDetail, setOrgDetail] = useState(null);
  const [editName, setEditName] = useState("");
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [services, setServices] = useState([]);

  useEffect(() => {
    if (!activeOrgSlug) {
      setOrgDetail(null);
      setEditName("");
      return;
    }

    let cancelled = false;
    setLoadingDetail(true);
    setStatusMsg("");
    setErrorMsg("");

    orgApi
      .getOrganizationDetail(activeOrgSlug)
      .then((res) => {
        if (!cancelled) {
          setOrgDetail(res.data);
          setEditName(res.data?.name || "");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setOrgDetail(activeOrganization);
          setEditName(activeOrganization?.name || "");
          setErrorMsg(
            err.response?.data?.detail || "تعذر جلب تفاصيل المؤسسة من الخادم."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeOrgSlug, activeOrganization]);

  const handleUpdateOrg = async (e) => {
    e.preventDefault();
    if (!activeOrgSlug || !editName.trim()) return;

    setStatusMsg("");
    setErrorMsg("");
    try {
      const res = await orgApi.updateOrganization(activeOrgSlug, {
        name: editName.trim(),
      });
      setOrgDetail(res.data);
      setStatusMsg("تم تحديث بيانات المؤسسة بنجاح.");
    } catch (err) {
      setErrorMsg(
        err.response?.data?.name?.[0] ||
          err.response?.data?.detail ||
          "تعذر تحديث بيانات المؤسسة."
      );
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div
      dir="rtl"
      style={{
        maxWidth: "860px",
        margin: "2rem auto",
        padding: "0 1.25rem 2.5rem",
        textAlign: "right",
      }}
    >
      <header
        className="card"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
          flexWrap: "wrap",
          padding: "1.1rem 1.5rem",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <h2 style={{ margin: "0 0 0.2rem 0", fontSize: "1.25rem" }}>
            لوحة إدارة الحساب والمؤسسات
          </h2>
          <small style={{ color: "var(--text-muted)" }}>
            المستخدم:{" "}
            <strong className="ltr-text">
              {userIdentifier || "مستخدم مسجل"}
            </strong>
          </small>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-outline"
        >
          تسجيل الخروج
        </button>
      </header>

      <section style={{ marginBottom: "1.5rem" }}>
        <OrgSwitcher />
      </section>

      {activeOrgSlug &&  (
        
        <>
          <section className="card">
            <h3 className="card-title">تفاصيل المؤسسة النشطة</h3>

            {loadingDetail ? (
              <p style={{ margin: 0, color: "var(--text-muted)" }}>
                جاري تحميل بيانات المؤسسة...
              </p>
            ) : (
              <>
                <div
                  style={{
                    backgroundColor: "var(--bg-subtle)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "var(--radius-md)",
                    padding: "0.85rem 1rem",
                    marginBottom: "1rem",
                  }}
                >
                  <p style={{ margin: "0 0 0.4rem 0" }}>
                    <strong>الاسم:</strong>{" "}
                    {orgDetail?.name || activeOrganization?.name}
                  </p>
                  <p style={{ margin: 0 }}>
                    <strong>Slug:</strong>{" "}
                    <code className="ltr-text">{activeOrgSlug}</code>
                  </p>
                </div>

                <form
                  onSubmit={handleUpdateOrg}
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    flexWrap: "wrap",
                    alignItems: "center",
                  }}
                >
                  <input
                    type="text"
                    dir="ltr"
                    className="input-field ltr-text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    style={{ flex: 1, minWidth: "220px" }}
                  />
                  <button type="submit" className="btn btn-primary">
                    حفظ التعديل
                  </button>
                </form>
              </>
            )}

            {statusMsg && (
              <div className="alert alert-success">{statusMsg}</div>
            )}
            {errorMsg && (
              <div className="alert alert-error">{errorMsg}</div>
            )}
          </section>

          <OrgMembersSection orgSlug={activeOrgSlug} />
          <OrgServicesSection
  orgSlug={activeOrgSlug}
  onServicesChange={setServices}
/>
    <OrgBookingsSection
      orgSlug={activeOrgSlug}
      services={services}
    />
        </>
      )}
    </div>
  );
}