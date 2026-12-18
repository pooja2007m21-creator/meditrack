import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../utils/api.js";
import AuthShell from "./AuthShell.jsx";
import InputField from "../components/InputField.jsx";
import PasswordInput from "../components/PasswordInput.jsx";
import Spinner from "../components/Spinner.jsx";
import Icon from "../components/Icon.jsx";

function Login() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage] = useState(location.state?.message || "");

  // Remove the message from the browser history so it does not show again after a refresh
  useEffect(() => {
    if (location.state?.message) navigate(location.pathname, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Already logged in? Go straight to the dashboard.
  if (token) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setServerError("");
  };

  const validate = () => {
    const newErrors = {};
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) newErrors.email = "Enter a valid email address";
    if (!form.password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setServerError("");
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: { email: form.email.trim(), password: form.password },
      });
      login(data);
      navigate("/dashboard");
    } catch (error) {
      setServerError(error.message);
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <h1>Welcome back</h1>
      <p className="auth-subtitle">Log in to see today's medicines.</p>

      {successMessage && (
        <div className="alert alert-success" role="status"><Icon name="checkCircle" size={18} />{successMessage}</div>
      )}
      {serverError && (
        <div className="alert alert-error" role="alert"><Icon name="alert" size={18} />{serverError}</div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <InputField
          label="Email"
          id="email"
          icon="mail"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
        />
        <PasswordInput
          label="Password"
          id="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Your password"
          autoComplete="current-password"
          error={errors.password}
        />

        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
          {loading && <Spinner light size={18} />}
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
      <p className="disclaimer">Educational project only. Not for real medical use.</p>
    </AuthShell>
  );
}

export default Login;
