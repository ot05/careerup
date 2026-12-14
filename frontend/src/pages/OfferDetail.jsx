// Offer page: every detail of one offer (with its sub-type and skills) and, on the right,
// the apply box: "Log in to apply" for guests, the apply form for candidates,
// or the existing application if the candidate already applied.

import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { applyToOffer, fetchMyApplications } from "../api/applications";
import { firstError } from "../api/client";
import { addFavorite, fetchFavorites, fetchOffer, removeFavorite } from "../api/offers";
import Alert from "../components/Alert";
import Avatar from "../components/Avatar";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { formatDate, formatPosted } from "../utils/format";
import { getOfferFacts, TYPE_LABELS } from "../utils/labels";

// Same limit as the Laravel validation (max:2048 kilobytes)
const MAX_CV_SIZE = 2 * 1024 * 1024;

export default function OfferDetail() {
  const { id } = useParams();
  const [reloadCount, setReloadCount] = useState(0);

  // The answer of the API, with the key of the request it belongs to (see Home.jsx)
  const requestKey = id + "#" + reloadCount;
  const [response, setResponse] = useState({ key: null, offer: null, error: null });
  const isLoading = response.key !== requestKey;

  useEffect(() => {
    let ignore = false;
    const offerId = requestKey.split("#")[0];

    fetchOffer(offerId)
      .then((offer) => {
        if (!ignore) setResponse({ key: requestKey, offer, error: null });
      })
      .catch((error) => {
        if (!ignore) setResponse({ key: requestKey, offer: null, error });
      });

    return () => {
      ignore = true;
    };
  }, [requestKey]);

  if (isLoading) {
    return <Loader message="Loading the offer…" />;
  }

  if (response.error) {
    // 404: the offer does not exist or is not published
    if (response.error.status === 404) {
      return (
        <div className="container page">
          <div className="state-box">
            <h1 className="state-box__title">This offer is not available</h1>
            <p className="state-box__text">
              It may have been closed by the company, or the link may be wrong. Have a look at the other offers.
            </p>
            <Link to="/" className="btn btn--primary">
              Browse offers
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="container page">
        <div className="state-box">
          <Alert type="error" title="We could not load this offer">
            {response.error.message}
          </Alert>
          <button type="button" className="btn btn--secondary" onClick={() => setReloadCount(reloadCount + 1)}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  const offer = response.offer;
  const company = offer.company;
  const facts = [
    { label: "Location", value: offer.location },
    { label: "Salary", value: offer.salary || "Not specified" },
    { label: "Apply before", value: formatDate(offer.deadline) },
    { label: "Category", value: offer.category ? offer.category.name : "Not specified" },
    ...getOfferFacts(offer),
  ];

  return (
    <div className="container page">
      <Link to="/" className="back-link">
        ← Back to the offers
      </Link>

      <div className="offer-detail__layout">
        <article className="card">
          <header className="offer-detail__header">
            <Avatar name={company.company_name} size="large" />
            <div>
              <h1 className="offer-detail__title">{offer.title}</h1>
              <p className="offer-detail__company">{company.company_name}</p>
              <p className="muted">
                {offer.location} · {formatPosted(offer.created_at)}
              </p>
              <ul className="tag-list" aria-label="Offer type">
                <li className="tag tag--primary">{TYPE_LABELS[offer.offer_type]}</li>
                {offer.status !== "published" && (
                  <li>
                    <StatusBadge status={offer.status} />
                  </li>
                )}
              </ul>
            </div>
          </header>

          <dl className="facts">
            {facts.map((fact) => (
              <div key={fact.label} className="facts__item">
                <dt className="facts__label">{fact.label}</dt>
                <dd className="facts__value">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <section className="offer-detail__section">
            <h2>About the offer</h2>
            <p className="text-block">{offer.description}</p>
          </section>

          {offer.missions && (
            <section className="offer-detail__section">
              <h2>Missions</h2>
              <p className="text-block">{offer.missions}</p>
            </section>
          )}

          {offer.requirements && (
            <section className="offer-detail__section">
              <h2>Requirements</h2>
              <p className="text-block">{offer.requirements}</p>
            </section>
          )}

          {offer.skills && offer.skills.length > 0 && (
            <section className="offer-detail__section">
              <h2>Skills</h2>
              <ul className="tag-list">
                {offer.skills.map((skill) => (
                  <li key={skill.id} className="tag tag--primary">
                    {skill.name}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="offer-detail__section">
            <h2>About {company.company_name}</h2>
            {company.description && <p className="text-block">{company.description}</p>}
            <p className="muted">
              {[company.industry, company.city].filter(Boolean).join(" · ")}
              {company.website && (
                <>
                  {" · "}
                  <a href={company.website} target="_blank" rel="noopener noreferrer">
                    Website
                  </a>
                </>
              )}
            </p>
          </section>
        </article>

        <aside className="offer-detail__side">
          <ApplyBox offer={offer} />
        </aside>
      </div>
    </div>
  );
}

// Chooses what to show on the right depending on who is looking at the offer
function ApplyBox({ offer }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <div className="card apply-box">
        <h2 className="apply-box__title">Interested in this offer?</h2>
        <p className="apply-box__text">Log in with a candidate account to apply. It only takes a minute.</p>
        {/* After login, the user comes back to this offer */}
        <Link to="/login" state={{ from: location.pathname }} className="btn btn--primary btn--block">
          Log in to apply
        </Link>
        <p className="apply-box__text muted">
          New to CareerUp? <Link to="/register">Create an account</Link>
        </p>
      </div>
    );
  }

  if (user.role !== "candidate") {
    return (
      <div className="card apply-box">
        <h2 className="apply-box__title">Applications</h2>
        <p className="apply-box__text">Only candidate accounts can apply to offers.</p>
      </div>
    );
  }

  // The key gives a fresh form when the candidate opens another offer
  return <CandidateApplyBox key={offer.id} offer={offer} />;
}

// Apply form, existing application and "Save" button for a logged-in candidate
function CandidateApplyBox({ offer }) {
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [application, setApplication] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteError, setFavoriteError] = useState("");

  const [coverLetter, setCoverLetter] = useState("");
  const [cvFile, setCvFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Did the candidate already apply to this offer, or save it?
  useEffect(() => {
    let ignore = false;

    Promise.all([fetchMyApplications(), fetchFavorites()])
      .then(([applications, favorites]) => {
        if (ignore) return;
        setApplication(applications.find((item) => item.offer_id === offer.id) || null);
        setIsFavorite(favorites.some((item) => item.id === offer.id));
      })
      .catch((error) => {
        if (!ignore) setLoadError(error.message);
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [offer.id]);

  // Checks done in the browser first, so the candidate gets an answer immediately.
  // The API checks the same rules again.
  function validateForm() {
    const errors = {};
    if (!coverLetter.trim()) {
      errors.cover_letter = ["Please write a short cover letter."];
    }
    if (!cvFile) {
      errors.cv_file = ["Please choose your CV."];
    } else if (cvFile.type !== "application/pdf" && !cvFile.name.toLowerCase().endsWith(".pdf")) {
      errors.cv_file = ["Your CV must be a PDF file."];
    } else if (cvFile.size > MAX_CV_SIZE) {
      errors.cv_file = ["Your CV must not be larger than 2 MB."];
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const errors = validateForm();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await applyToOffer(offer.id, coverLetter.trim(), cvFile);
      setApplication(data.application);
      setSuccessMessage(data.message);
    } catch (error) {
      setFieldErrors(error.fieldErrors);
      setFormError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function toggleFavorite() {
    setFavoriteError("");
    try {
      if (isFavorite) {
        await removeFavorite(offer.id);
        setIsFavorite(false);
      } else {
        await addFavorite(offer.id);
        setIsFavorite(true);
      }
    } catch (error) {
      setFavoriteError(error.message);
    }
  }

  if (isLoading) {
    return (
      <div className="card">
        <Loader message="Checking your applications…" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="card apply-box">
        <Alert type="error" title="We could not load your applications">
          {loadError}
        </Alert>
      </div>
    );
  }

  const favoriteButton = (
    <button type="button" className="btn btn--ghost btn--block" aria-pressed={isFavorite} onClick={toggleFavorite}>
      {isFavorite ? "★ Saved to your favorites" : "☆ Save this offer"}
    </button>
  );

  // The candidate already applied: show the application instead of the form
  if (application) {
    return (
      <div className="card apply-box">
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        <h2 className="apply-box__title">You applied to this offer</h2>
        <div className="apply-box__applied">
          <p className="apply-box__text">Sent on {formatDate(application.created_at)}</p>
          <p className="apply-box__text">
            Status: <StatusBadge status={application.status} />
          </p>
        </div>
        <Link to="/candidate" className="btn btn--secondary btn--block">
          Follow it in your dashboard
        </Link>
        {favoriteButton}
        {favoriteError && <Alert type="error">{favoriteError}</Alert>}
      </div>
    );
  }

  const coverLetterError = firstError(fieldErrors, "cover_letter");
  const cvError = firstError(fieldErrors, "cv_file");

  return (
    <div className="card apply-box">
      <h2 className="apply-box__title">Apply to this offer</h2>
      {formError && <Alert type="error">{formError}</Alert>}

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="cover-letter" className="form-label">
            Cover letter
          </label>
          <textarea
            id="cover-letter"
            className={coverLetterError ? "form-textarea form-input--invalid" : "form-textarea"}
            rows="7"
            placeholder="Tell the recruiter why this offer interests you."
            value={coverLetter}
            onChange={(event) => setCoverLetter(event.target.value)}
            aria-invalid={coverLetterError ? "true" : "false"}
            aria-describedby={coverLetterError ? "cover-letter-error" : undefined}
          />
          {coverLetterError && (
            <p id="cover-letter-error" className="form-error">
              {coverLetterError}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="cv-file" className="form-label">
            Your CV (PDF, 2 MB max)
          </label>
          <input
            id="cv-file"
            type="file"
            accept="application/pdf,.pdf"
            className={cvError ? "form-input form-input--invalid" : "form-input"}
            onChange={(event) => setCvFile(event.target.files[0] || null)}
            aria-invalid={cvError ? "true" : "false"}
            aria-describedby={cvError ? "cv-file-error" : "cv-file-hint"}
          />
          {cvError ? (
            <p id="cv-file-error" className="form-error">
              {cvError}
            </p>
          ) : (
            <p id="cv-file-hint" className="form-hint">
              Only the recruiters of this company will see your CV.
            </p>
          )}
        </div>

        <button type="submit" className="btn btn--primary btn--block" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : "Send my application"}
        </button>
      </form>

      {favoriteButton}
      {favoriteError && <Alert type="error">{favoriteError}</Alert>}
    </div>
  );
}
