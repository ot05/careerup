// Login page. After a successful login, the user goes back to the page they came from
// (for example an offer) or to the dashboard of their role.

import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { firstError } from "../api/client";
import Alert from "../components/Alert";
import { getDashboardPath, useAuth } from "../context/AuthContext";

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Once the user is known (already logged in, or just logged in), leave this page
  if (user) {
    const from = location.state && location.state.from;
    return <Navigate to={from || getDashboardPath(user.role)} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setFormError("");
    setIsSubmitting(true);

    try {
      // login() saves the token and the user: this component then renders <Navigate>
      await login(email.trim(), password);
    } catch (error) {
      setFieldErrors(error.fieldErrors);
      setFormError(error.message);
      setIsSubmitting(false);
    }
  }

  const emailError = firstError(fieldErrors, "email");
  const passwordError = firstError(fieldErrors, "password");

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1 className="auth-card__title">Welcome back</h1>
        <p className="auth-card__subtitle">Log in to follow your applications and interviews.</p>

        {formError && !emailError && <Alert type="error">{formError}</Alert>}

        <form className="form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className={emailError ? "form-input form-input--invalid" : "form-input"}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={emailError ? "true" : "false"}
              aria-describedby={emailError ? "login-email-error" : undefined}
              required
            />
            {emailError && (
              <p id="login-email-error" className="form-error">
                {emailError}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              className={passwordError ? "form-input form-input--invalid" : "form-input"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={passwordError ? "true" : "false"}
              aria-describedby={passwordError ? "login-password-error" : undefined}
              required
            />
            {passwordError && (
              <p id="login-password-error" className="form-error">
                {passwordError}
              </p>
            )}
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={isSubmitting}>
            {isSubmitting ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="auth-card__footer">
          No account yet? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}
