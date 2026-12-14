// Registration page. The user chooses to be a candidate or a recruiter;
// a recruiter also gives the name of their company (validated later by an administrator).

import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { firstError } from "../api/client";
import Alert from "../components/Alert";
import { getDashboardPath, useAuth } from "../context/AuthContext";

const EMPTY_FORM = {
  role: "candidate",
  name: "",
  email: "",
  password: "",
  phone: "",
  city: "",
  company_name: "",
  job_title: "",
};

export default function Register() {
  const { user, register } = useAuth();

  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Already logged in (or just registered): go to the dashboard
  if (user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  // One handler for every input: the input's name is the field to update
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setFormError("");
    setIsSubmitting(true);

    const data = { ...form };
    // A candidate does not send the company fields
    if (data.role === "candidate") {
      delete data.company_name;
      delete data.job_title;
    }

    try {
      await register(data);
    } catch (error) {
      setFieldErrors(error.fieldErrors);
      setFormError(error.message);
      setIsSubmitting(false);
    }
  }

  const isRecruiter = form.role === "recruiter";

  // Builds one labelled input with its error message
  function renderInput(name, label, type = "text", options = {}) {
    const error = firstError(fieldErrors, name);
    const inputId = `register-${name}`;

    return (
      <div className="form-group">
        <label htmlFor={inputId} className="form-label">
          {label} {options.optional && <span className="form-label__optional">(optional)</span>}
        </label>
        <input
          id={inputId}
          name={name}
          type={type}
          autoComplete={options.autoComplete}
          className={error ? "form-input form-input--invalid" : "form-input"}
          value={form[name]}
          onChange={handleChange}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${inputId}-error` : options.hint ? `${inputId}-hint` : undefined}
          required={!options.optional}
        />
        {error ? (
          <p id={`${inputId}-error`} className="form-error">
            {error}
          </p>
        ) : (
          options.hint && (
            <p id={`${inputId}-hint`} className="form-hint">
              {options.hint}
            </p>
          )
        )}
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="card auth-card auth-card--wide">
        <h1 className="auth-card__title">Create your account</h1>
        <p className="auth-card__subtitle">Join CareerUp to apply to offers or to hire talents.</p>

        {formError && <Alert type="error">{formError}</Alert>}

        <form className="form" onSubmit={handleSubmit} noValidate>
          <fieldset className="role-choice">
            <legend className="role-choice__legend">I want to</legend>
            <label className="role-choice__option">
              <input
                type="radio"
                name="role"
                value="candidate"
                className="role-choice__input"
                checked={form.role === "candidate"}
                onChange={handleChange}
              />
              <span className="role-choice__title">Find an opportunity</span>
              <span className="role-choice__text">I am a candidate looking for an internship or a job.</span>
            </label>
            <label className="role-choice__option">
              <input
                type="radio"
                name="role"
                value="recruiter"
                className="role-choice__input"
                checked={form.role === "recruiter"}
                onChange={handleChange}
              />
              <span className="role-choice__title">Hire talents</span>
              <span className="role-choice__text">I am a recruiter and I publish offers.</span>
            </label>
          </fieldset>

          <div className="form-row">
            {renderInput("name", "Full name", "text", { autoComplete: "name" })}
            {renderInput("email", "Email", "email", { autoComplete: "email" })}
          </div>

          <div className="form-row">
            {renderInput("password", "Password", "password", {
              autoComplete: "new-password",
              hint: "At least 8 characters.",
            })}
            {renderInput("phone", "Phone", "tel", { optional: true, autoComplete: "tel" })}
          </div>

          {renderInput("city", "City", "text", { optional: true, autoComplete: "address-level2" })}

          {isRecruiter && (
            <div className="form-row">
              {renderInput("company_name", "Company name", "text", {
                autoComplete: "organization",
                hint: "An administrator will validate your company before you can publish offers.",
              })}
              {renderInput("job_title", "Job title", "text", { optional: true, autoComplete: "organization-title" })}
            </div>
          )}

          <button type="submit" className="btn btn--primary btn--block" disabled={isSubmitting}>
            {isSubmitting ? "Creating your account…" : "Create my account"}
          </button>
        </form>

        <p className="auth-card__footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
