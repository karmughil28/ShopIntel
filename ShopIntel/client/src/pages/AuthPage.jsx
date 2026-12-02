import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AuthPage.css";

function AuthPage() {
  const { login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mode, setMode] = useState(
    location.pathname === "/register" ? "register" : "login"
  );
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (mode === "login") {
        await login(form.email, form.password);
        navigate("/app", { replace: true });
      } else {
        const user = await register(form);

        if (user.status === "pending") {
          setMessage(
            "Account created. Your supplier/supermarket account is awaiting approval."
          );
        }

        navigate("/app", { replace: true });
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Authentication failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    const nextMode = mode === "login" ? "register" : "login";

    setMode(nextMode);
    setMessage("");

    navigate(nextMode === "register" ? "/register" : "/login");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-brand">
          SHOPINTEL
        </div>

        <p className="auth-eyebrow">
          CUSTOMER BEHAVIOUR INTELLIGENCE
        </p>

        <h1>
          {mode === "login"
            ? "Welcome Back"
            : "Create Account"}
        </h1>

        <p className="auth-description">
          {mode === "login"
            ? "Login to continue to ShopIntel."
            : "Join ShopIntel and explore business opportunities."}
        </p>

        {message && (
          <div className="auth-message">
            {message}
          </div>
        )}

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >

          {mode === "register" && (
            <>
              <label>Full Name</label>

              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Account Type</label>

              <select
                name="role"
                value={form.role}
                onChange={handleChange}
              >
                <option value="customer">
                  Customer
                </option>

                <option value="supplier">
                  Supplier
                </option>

                <option value="supermarket">
                  Supermarket
                </option>
              </select>
            </>
          )}

          <label>Email Address</label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>

          <input
            type="password"
            name="password"
            placeholder="Minimum 6 characters"
            value={form.password}
            onChange={handleChange}
            minLength="6"
            required
          />

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Login"
              : "Create Account"}
          </button>

        </form>

        <div className="auth-switch">
          {mode === "login"
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            type="button"
            onClick={switchMode}
          >
            {mode === "login"
              ? "Sign Up"
              : "Login"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default AuthPage;