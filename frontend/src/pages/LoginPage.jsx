import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      await login({
        identifier: username.trim(),
        password,
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const data = err.response?.data;
      const detail =
        data?.detail ||
        data?.non_field_errors?.[0] ||
        data?.username?.[0] ||
        data?.password?.[0] ||
        "بيانات الدخول غير صحيحة أو تعذر الاتصال بالخادم.";
      setErrorMsg(detail);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
      }}
    >
      <div className="card" style={{ width: "100%", maxWidth: "420px" }}>
        <div style={{ marginBottom: "1.25rem" }}>
          <h2 className="card-title" style={{ marginBottom: "0.25rem" }}>
            تسجيل الدخول - SlotFlow
          </h2>
          <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-muted)" }}>
            أدخل بيانات حسابك للوصول إلى لوحة إدارة المؤسسات.
          </p>
        </div>

        {errorMsg && (
          <div className="alert alert-error" style={{ marginBottom: "1rem" }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              اسم المستخدم
            </label>
            <input
              id="username"
              type="text"
              dir="ltr"
              className="input-field ltr-text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              كلمة المرور
            </label>
            <input
              id="password"
              type="password"
              dir="ltr"
              className="input-field ltr-text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary btn-full"
          >
            {submitting ? "جاري الدخول..." : "تسجيل الدخول"}
          </button>
        </form>
      </div>
    </div>
  );
}