// Recruiter dashboard: validation banner, stat cards, form to publish an offer,
// the company's offers, received applications (status + "Schedule interview")
// and the interviews this recruiter runs.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchRecruiterApplications, updateApplicationStatus } from "../api/applications";
import { firstError } from "../api/client";
import { fetchRecruiterInterviews, scheduleInterview } from "../api/interviews";
import { createOffer, fetchCategories, fetchRecruiterOffers } from "../api/offers";
import Alert from "../components/Alert";
import Avatar from "../components/Avatar";
import Loader from "../components/Loader";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { dayAndMonth, formatDate, formatTimeSlot } from "../utils/format";
import { APPLICATION_STATUSES, STATUS_LABELS, TYPE_LABELS } from "../utils/labels";

// Loads every list of the dashboard at the same time
function loadDashboard() {
  return Promise.all([fetchRecruiterOffers(), fetchRecruiterApplications(), fetchRecruiterInterviews(), fetchCategories()]).then(
    ([offers, applications, interviews, categories]) => ({ offers, applications, interviews, categories })
  );
}

// Today's date as "YYYY-MM-DD" (local time), used as the minimum of the date inputs
function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function RecruiterDashboard() {
  const { user, refreshUser } = useAuth();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  // The application for which the "Schedule interview" modal is open (null = closed)
  const [schedulingFor, setSchedulingFor] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let ignore = false;

    // refreshUser() reloads the company, in case an admin validated it since the login
    Promise.all([loadDashboard(), refreshUser()])
      .then(([result]) => {
        if (!ignore) setData(result);
      })
      .catch((loadError) => {
        if (!ignore) setError(loadError.message);
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [refreshUser]);

  function retry() {
    setIsLoading(true);
    setError("");
    loadDashboard()
      .then(setData)
      .catch((loadError) => setError(loadError.message))
      .finally(() => setIsLoading(false));
  }

  // Reloads the lists after a change (new offer, new interview)
  function reloadLists() {
    loadDashboard()
      .then(setData)
      .catch((loadError) => setNotice({ type: "error", text: loadError.message }));
  }

  async function handleStatusChange(application, status) {
    setUpdatingId(application.id);
    try {
      await updateApplicationStatus(application.id, status);
      // Update only the changed application in the list
      setData({
        ...data,
        applications: data.applications.map((item) => (item.id === application.id ? { ...item, status } : item)),
      });
      setNotice({
        type: "success",
        text: `${application.candidate.user.name}'s application is now "${STATUS_LABELS[status]}".`,
      });
    } catch (updateError) {
      setNotice({ type: "error", text: updateError.message });
    } finally {
      setUpdatingId(null);
    }
  }

  function handleOfferCreated(offer) {
    setIsFormOpen(false);
    setNotice({
      type: "success",
      text:
        offer.status === "published"
          ? `"${offer.title}" is now published.`
          : `"${offer.title}" was saved as a draft.`,
    });
    reloadLists();
  }

  function handleInterviewScheduled(application) {
    setSchedulingFor(null);
    setNotice({ type: "success", text: `Interview scheduled with ${application.candidate.user.name}.` });
    reloadLists();
  }

  const company = user.recruiter ? user.recruiter.company : null;
  const isValidated = Boolean(company && company.validated_at);

  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Recruiter space</p>
          <h1 className="page-header__title">{company ? company.company_name : "My company"}</h1>
          <p className="page-header__text">Publish offers, review applications and meet candidates in video interviews.</p>
        </div>
        <button
          type="button"
          className="btn btn--primary"
          disabled={!isValidated || isLoading || Boolean(error)}
          aria-expanded={isFormOpen}
          aria-controls="publish-offer"
          onClick={() => setIsFormOpen(!isFormOpen)}
        >
          {isFormOpen ? "Close the form" : "Publish a new offer"}
        </button>
      </header>

      {!isValidated && (
        <Alert type="warning" title="Your company is waiting for validation">
          An administrator must validate {company ? company.company_name : "your company"} before you can publish
          offers. You will be able to publish as soon as it is done.
        </Alert>
      )}

      {isLoading ? (
        <Loader message="Loading your dashboard…" />
      ) : error ? (
        <div className="state-box section">
          <Alert type="error" title="We could not load your dashboard">
            {error}
          </Alert>
          <button type="button" className="btn btn--secondary" onClick={retry}>
            Try again
          </button>
        </div>
      ) : (
        <>
          {notice && (
            <div className="section">
              <Alert type={notice.type} onClose={() => setNotice(null)}>
                {notice.text}
              </Alert>
            </div>
          )}

          <div className="stats section">
            <div className="stat-card stat-card--primary">
              <p className="stat-card__value">{data.offers.length}</p>
              <p className="stat-card__label">Offers</p>
            </div>
            <div className="stat-card stat-card--accent">
              <p className="stat-card__value">{data.applications.length}</p>
              <p className="stat-card__label">Applications received</p>
            </div>
            <div className="stat-card stat-card--ink">
              <p className="stat-card__value">{data.interviews.length}</p>
              <p className="stat-card__label">Interviews</p>
            </div>
          </div>

          {isFormOpen && isValidated && (
            <PublishOfferForm
              categories={data.categories}
              onCreated={handleOfferCreated}
              onCancel={() => setIsFormOpen(false)}
            />
          )}

          <OffersSection offers={data.offers} />
          <ApplicationsSection
            applications={data.applications}
            updatingId={updatingId}
            onStatusChange={handleStatusChange}
            onSchedule={setSchedulingFor}
          />
          <InterviewsSection interviews={data.interviews} />

          <Modal
            isOpen={schedulingFor !== null}
            title="Schedule an interview"
            onClose={() => setSchedulingFor(null)}
          >
            {schedulingFor && (
              <ScheduleInterviewForm
                key={schedulingFor.id}
                application={schedulingFor}
                onScheduled={handleInterviewScheduled}
                onCancel={() => setSchedulingFor(null)}
              />
            )}
          </Modal>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Publish an offer: the extra fields depend on the type of the offer
// ---------------------------------------------------------------------------

const EMPTY_OFFER = {
  offer_type: "internship",
  title: "",
  category_id: "",
  location: "",
  salary: "",
  deadline: "",
  status: "published",
  description: "",
  missions: "",
  requirements: "",
  // Internship
  duration_months: "",
  agreement_required: false,
  required_study_level: "",
  // Employment
  contract_type: "CDI",
  required_experience: "",
  // Apprenticeship
  schedule: "",
};

function PublishOfferForm({ categories, onCreated, onCancel }) {
  const [form, setForm] = useState(EMPTY_OFFER);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  // Keeps only the fields of the chosen type, so the API receives a clean request
  function buildPayload() {
    const payload = {
      offer_type: form.offer_type,
      title: form.title,
      category_id: form.category_id,
      location: form.location,
      salary: form.salary,
      deadline: form.deadline,
      status: form.status,
      description: form.description,
      missions: form.missions,
      requirements: form.requirements,
    };

    if (form.offer_type === "internship") {
      payload.duration_months = form.duration_months;
      payload.agreement_required = form.agreement_required;
      payload.required_study_level = form.required_study_level;
    } else if (form.offer_type === "employment") {
      payload.contract_type = form.contract_type;
      payload.required_experience = form.required_experience;
    } else {
      payload.schedule = form.schedule;
      payload.duration_months = form.duration_months;
    }

    return payload;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setFormError("");
    setIsSubmitting(true);

    try {
      const data = await createOffer(buildPayload());
      onCreated(data.offer);
    } catch (error) {
      setFieldErrors(error.fieldErrors);
      setFormError(error.message);
      setIsSubmitting(false);
    }
  }

  // Props shared by every field: id, name, value, error style and aria attributes
  function fieldProps(name, className) {
    const error = firstError(fieldErrors, name);
    return {
      id: `offer-${name}`,
      name,
      value: form[name],
      onChange: handleChange,
      className: error ? `${className} form-input--invalid` : className,
      "aria-invalid": error ? "true" : "false",
      "aria-describedby": error ? `offer-${name}-error` : undefined,
    };
  }

  // Error message under a field, if the API sent one
  function renderError(name) {
    const error = firstError(fieldErrors, name);
    return error ? (
      <p id={`offer-${name}-error`} className="form-error">
        {error}
      </p>
    ) : null;
  }

  function renderLabel(name, label, optional = false) {
    return (
      <label htmlFor={`offer-${name}`} className="form-label">
        {label} {optional && <span className="form-label__optional">(optional)</span>}
      </label>
    );
  }

  return (
    <section id="publish-offer" className="card section" aria-labelledby="publish-title">
      <h2 id="publish-title">Publish a new offer</h2>
      {formError && <Alert type="error">{formError}</Alert>}

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <div className="form-group">
            {renderLabel("offer_type", "Type of offer")}
            <select {...fieldProps("offer_type", "form-select")}>
              <option value="internship">Internship</option>
              <option value="employment">Employment</option>
              <option value="apprenticeship">Apprenticeship</option>
            </select>
            {renderError("offer_type")}
          </div>
          <div className="form-group">
            {renderLabel("title", "Title")}
            <input type="text" maxLength="100" placeholder="e.g. Web Developer" {...fieldProps("title", "form-input")} />
            {renderError("title")}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            {renderLabel("category_id", "Category")}
            <select {...fieldProps("category_id", "form-select")}>
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {renderError("category_id")}
          </div>
          <div className="form-group">
            {renderLabel("location", "Location")}
            <input type="text" maxLength="50" placeholder="City" {...fieldProps("location", "form-input")} />
            {renderError("location")}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            {renderLabel("salary", "Salary", true)}
            <input type="text" maxLength="50" placeholder="e.g. 8000 MAD / month" {...fieldProps("salary", "form-input")} />
            {renderError("salary")}
          </div>
          <div className="form-group">
            {renderLabel("deadline", "Apply before", true)}
            <input type="date" min={todayString()} {...fieldProps("deadline", "form-input")} />
            {renderError("deadline")}
          </div>
        </div>

        {/* Extra fields of the chosen sub-type */}
        <div className="publish-form__extra">
          <h3 className="publish-form__extra-title">{TYPE_LABELS[form.offer_type]} details</h3>

          {form.offer_type === "internship" && (
            <div className="form">
              <div className="form-row">
                <div className="form-group">
                  {renderLabel("duration_months", "Duration (months)")}
                  <input type="number" min="1" max="36" {...fieldProps("duration_months", "form-input")} />
                  {renderError("duration_months")}
                </div>
                <div className="form-group">
                  {renderLabel("required_study_level", "Required study level", true)}
                  <input type="text" maxLength="50" placeholder="e.g. Master" {...fieldProps("required_study_level", "form-input")} />
                  {renderError("required_study_level")}
                </div>
              </div>
              <label className="form-checkbox">
                <input
                  type="checkbox"
                  name="agreement_required"
                  checked={form.agreement_required}
                  onChange={handleChange}
                />
                An internship agreement with the school is required
              </label>
            </div>
          )}

          {form.offer_type === "employment" && (
            <div className="form-row">
              <div className="form-group">
                {renderLabel("contract_type", "Contract")}
                <select {...fieldProps("contract_type", "form-select")}>
                  <option value="CDI">Permanent (CDI)</option>
                  <option value="CDD">Fixed-term (CDD)</option>
                </select>
                {renderError("contract_type")}
              </div>
              <div className="form-group">
                {renderLabel("required_experience", "Required experience", true)}
                <input type="text" maxLength="50" placeholder="e.g. 2 years" {...fieldProps("required_experience", "form-input")} />
                {renderError("required_experience")}
              </div>
            </div>
          )}

          {form.offer_type === "apprenticeship" && (
            <div className="form-row">
              <div className="form-group">
                {renderLabel("schedule", "Schedule")}
                <input
                  type="text"
                  maxLength="50"
                  placeholder="e.g. 3 days company / 2 days school"
                  {...fieldProps("schedule", "form-input")}
                />
                {renderError("schedule")}
              </div>
              <div className="form-group">
                {renderLabel("duration_months", "Duration (months)")}
                <input type="number" min="1" max="36" {...fieldProps("duration_months", "form-input")} />
                {renderError("duration_months")}
              </div>
            </div>
          )}
        </div>

        <div className="form-group">
          {renderLabel("description", "Description")}
          <textarea rows="5" {...fieldProps("description", "form-textarea")} />
          {renderError("description")}
        </div>

        <div className="form-row">
          <div className="form-group">
            {renderLabel("missions", "Missions", true)}
            <textarea rows="4" {...fieldProps("missions", "form-textarea")} />
            {renderError("missions")}
          </div>
          <div className="form-group">
            {renderLabel("requirements", "Requirements", true)}
            <textarea rows="4" {...fieldProps("requirements", "form-textarea")} />
            {renderError("requirements")}
          </div>
        </div>

        <div className="form-group">
          {renderLabel("status", "Visibility")}
          <select {...fieldProps("status", "form-select")}>
            <option value="published">Publish now (visible to candidates)</option>
            <option value="draft">Save as a draft (only your company sees it)</option>
          </select>
          {renderError("status")}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : "Save the offer"}
          </button>
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lists
// ---------------------------------------------------------------------------

function OffersSection({ offers }) {
  return (
    <section className="section" aria-labelledby="offers-title">
      <div className="section__header">
        <h2 id="offers-title" className="section__title">
          My company's offers
        </h2>
      </div>

      {offers.length === 0 ? (
        <div className="state-box state-box--small">
          <p className="state-box__text">No offer yet. Use "Publish a new offer" to reach candidates.</p>
        </div>
      ) : (
        <div className="table-wrapper" tabIndex="0" role="region" aria-label="My company's offers">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Type</th>
                <th scope="col">Status</th>
                <th scope="col">Applications</th>
                <th scope="col">Created on</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((offer) => (
                <tr key={offer.id}>
                  <td>
                    <Link to={`/offers/${offer.id}`} className="data-table__primary">
                      {offer.title}
                    </Link>
                  </td>
                  <td>{TYPE_LABELS[offer.offer_type]}</td>
                  <td>
                    <StatusBadge status={offer.status} />
                  </td>
                  <td>{offer.applications_count}</td>
                  <td>{formatDate(offer.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function ApplicationsSection({ applications, updatingId, onStatusChange, onSchedule }) {
  return (
    <section className="section" aria-labelledby="received-title">
      <div className="section__header">
        <h2 id="received-title" className="section__title">
          Received applications
        </h2>
      </div>

      {applications.length === 0 ? (
        <div className="state-box state-box--small">
          <p className="state-box__text">No application yet. Applications to your offers will appear here.</p>
        </div>
      ) : (
        <div className="table-wrapper" tabIndex="0" role="region" aria-label="Received applications">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Candidate</th>
                <th scope="col">Offer</th>
                <th scope="col">Received on</th>
                <th scope="col">Status</th>
                <th scope="col">Interview</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => {
                const candidate = application.candidate.user;
                const selectId = `status-${application.id}`;

                return (
                  <tr key={application.id}>
                    <td>
                      <div className="person">
                        <Avatar name={candidate.name} size="small" />
                        <div>
                          <p className="person__name">{candidate.name}</p>
                          <p className="person__detail">{candidate.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>{application.offer.title}</td>
                    <td>{formatDate(application.created_at)}</td>
                    <td>
                      <label htmlFor={selectId} className="sr-only">
                        Status of {candidate.name}'s application
                      </label>
                      <select
                        id={selectId}
                        className="form-select status-select"
                        value={application.status}
                        disabled={updatingId === application.id}
                        onChange={(event) => onStatusChange(application, event.target.value)}
                      >
                        {APPLICATION_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn--secondary btn--small"
                        aria-label={`Schedule an interview with ${candidate.name}`}
                        onClick={() => onSchedule(application)}
                      >
                        Schedule interview
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function InterviewsSection({ interviews }) {
  return (
    <section className="section" aria-labelledby="recruiter-interviews-title">
      <div className="section__header">
        <h2 id="recruiter-interviews-title" className="section__title">
          Scheduled interviews
        </h2>
      </div>

      {interviews.length === 0 ? (
        <div className="state-box state-box--small">
          <p className="state-box__text">
            No interview yet. Use "Schedule interview" on an application to invite a candidate.
          </p>
        </div>
      ) : (
        <ul className="interview-list">
          {interviews.map((interview) => {
            const date = dayAndMonth(interview.time_slot.slot_date);

            return (
              <li key={interview.id} className="interview-item">
                <div className="interview-item__main">
                  <div className="interview-item__date" aria-hidden="true">
                    <span className="interview-item__day">{date.day}</span>
                    <span className="interview-item__month">{date.month}</span>
                  </div>
                  <div>
                    <p className="interview-item__title">{interview.application.candidate.user.name}</p>
                    <p className="interview-item__meta">{interview.application.offer.title}</p>
                    <p className="interview-item__meta">{formatTimeSlot(interview.time_slot)}</p>
                  </div>
                </div>
                <div className="table-actions">
                  <StatusBadge status={interview.status} />
                  <Link to={`/interviews/${interview.id}`} className="btn btn--primary btn--small">
                    Join
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Content of the "Schedule an interview" modal
// ---------------------------------------------------------------------------

function ScheduleInterviewForm({ application, onScheduled, onCancel }) {
  const [form, setForm] = useState({ slot_date: "", start_time: "", end_time: "", notes: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setFormError("");
    setIsSubmitting(true);

    try {
      await scheduleInterview(application.id, form);
      onScheduled(application);
    } catch (error) {
      // A busy time slot comes back as a friendly 422 message from the API
      setFieldErrors(error.fieldErrors);
      setFormError(error.message);
      setIsSubmitting(false);
    }
  }

  function renderField(name, label, type) {
    const error = firstError(fieldErrors, name);
    const inputId = `interview-${name}`;

    return (
      <div className="form-group">
        <label htmlFor={inputId} className="form-label">
          {label}
        </label>
        <input
          id={inputId}
          name={name}
          type={type}
          min={type === "date" ? todayString() : undefined}
          className={error ? "form-input form-input--invalid" : "form-input"}
          value={form[name]}
          onChange={handleChange}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${inputId}-error` : undefined}
          required
        />
        {error && (
          <p id={`${inputId}-error`} className="form-error">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <p className="muted">
        With <strong>{application.candidate.user.name}</strong> for “{application.offer.title}”. A private video room
        is created automatically.
      </p>

      {formError && <Alert type="error">{formError}</Alert>}

      {renderField("slot_date", "Date", "date")}
      <div className="form-row">
        {renderField("start_time", "Start time", "time")}
        {renderField("end_time", "End time", "time")}
      </div>

      <div className="form-group">
        <label htmlFor="interview-notes" className="form-label">
          Notes <span className="form-label__optional">(optional)</span>
        </label>
        <textarea
          id="interview-notes"
          name="notes"
          rows="3"
          className="form-textarea"
          value={form.notes}
          onChange={handleChange}
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
          {isSubmitting ? "Scheduling…" : "Schedule the interview"}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
