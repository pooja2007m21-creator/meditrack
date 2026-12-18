import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../utils/api.js";
import AuthShell from "./AuthShell.jsx";
import InputField from "../components/InputField.jsx";
import PasswordInput from "../components/PasswordInput.jsx";
import Spinner from "../components/Spinner.jsx";
import Icon from "../components/Icon.jsx";

const STRENGTH_LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];

// Simple password strength score from 0 to 4 (display only; the real rule is "at least 6 characters")
function getStrength(password) {
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

function Register() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setServerError("");
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Full name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) newErrors.email = "Enter a valid email address";
    if (!form.password) newErrors.password = "Password is required";
    else if (form.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    if (!form.confirmPassword) newErrors.confirmPassword = "Please confirm your password";
    else if (form.confirmPassword !== form.password) newErrors.confirmPassword = "Passwords do not match";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setServerError("");
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: { name: form.name.trim(), email: form.email.trim(), password: form.password },
      });
      navigate("/login", { state: { message: "Registration successful! Please log in." } });
    } catch (error) {
      setServerError(error.message);
      setLoading(false);
    }
  };

  const strength = getStrength(form.password);

  return (
    <AuthShell>
      <h1>Create your account</h1>
      <p className="auth-subtitle">Register to start tracking your medicines.</p>

      {serverError && (
        <div className="alert alert-error" role="alert"><Icon name="alert" size={18} />{serverError}</div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <InputField
          label="Full Name"
          id="name"
          icon="user"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Your full name"
          autoComplete="name"
          error={errors.name}
        />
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
          placeholder="At least 6 characters"
          autoComplete="new-password"
          error={errors.password}
        />
        {form.password && (
          <div className="strength" aria-live="polite">
            <div className={`strength-bar level-${strength}`}>
              {[1, 2, 3, 4].map((n) => (
                <span key={n} className={strength >= n ? "on" : ""} />
              ))}
            </div>
            <span className="strength-label">{STRENGTH_LABELS[strength]}</span>
          </div>
        )}
        <PasswordInput
          label="Confirm Password"
          id="confirmPassword"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="Re-enter password"
          autoComplete="new-password"
          error={errors.confirmPassword}
        />

        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
          {loading && <Spinner light size={18} />}
          {loading ? "Registering..." : "Register"}
        </button>
      </form>

      <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
      <p className="disclaimer">Use sample data only. Never enter real health details.</p>
    </AuthShell>
  );
}

export default Register;
