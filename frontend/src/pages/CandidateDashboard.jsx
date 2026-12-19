// Candidate dashboard: stat cards, applications table, interviews with a "Join" button,
// the saved (favorite) offers and the hidden offers.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchMyApplications } from "../api/applications";
import { fetchMyInterviews } from "../api/interviews";
import { fetchFavorites, fetchHiddenOffers, removeFavorite, unhideOffer } from "../api/offers";
import Alert from "../components/Alert";
import Loader from "../components/Loader";
import OfferCard from "../components/OfferCard";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { dayAndMonth, formatDate, formatTimeSlot } from "../utils/format";

// Loads the four lists of the dashboard at the same time
function loadDashboard() {
  return Promise.all([fetchMyApplications(), fetchMyInterviews(), fetchFavorites(), fetchHiddenOffers()]).then(
    ([applications, interviews, favorites, hiddenOffers]) => ({ applications, interviews, favorites, hiddenOffers })
  );
}

export default function CandidateDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let ignore = false;

    loadDashboard()
      .then((result) => {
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
  }, []);

  function retry() {
    setIsLoading(true);
    setError("");
    loadDashboard()
      .then(setData)
      .catch((loadError) => setError(loadError.message))
      .finally(() => setIsLoading(false));
  }

  async function handleRemoveFavorite(offer) {
    try {
      await removeFavorite(offer.id);
      setData({ ...data, favorites: data.favorites.filter((item) => item.id !== offer.id) });
      setNotice({ type: "success", text: `"${offer.title}" was removed from your favorites.` });
    } catch (removeError) {
      setNotice({ type: "error", text: removeError.message });
    }
  }

  async function handleUnhide(offer) {
    try {
      await unhideOffer(offer.id);
      setData({ ...data, hiddenOffers: data.hiddenOffers.filter((item) => item.id !== offer.id) });
      setNotice({ type: "success", text: `"${offer.title}" will appear again in your search results.` });
    } catch (unhideError) {
      setNotice({ type: "error", text: unhideError.message });
    }
  }

  const firstName = user.name.split(" ")[0];

  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Candidate space</p>
          <h1 className="page-header__title">Hello, {firstName}</h1>
          <p className="page-header__text">Follow your applications, join your interviews and find your saved offers.</p>
        </div>
        <Link to="/" className="btn btn--primary">
          Find new offers
        </Link>
      </header>

      {isLoading ? (
        <Loader message="Loading your dashboard…" />
      ) : error ? (
        <div className="state-box">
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
            <Alert type={notice.type} onClose={() => setNotice(null)}>
              {notice.text}
            </Alert>
          )}

          <div className="stats section">
            <div className="stat-card stat-card--primary">
              <p className="stat-card__value">{data.applications.length}</p>
              <p className="stat-card__label">Applications</p>
            </div>
            <div className="stat-card stat-card--accent">
              <p className="stat-card__value">{data.interviews.length}</p>
              <p className="stat-card__label">Interviews</p>
            </div>
            <div className="stat-card stat-card--ink">
              <p className="stat-card__value">{data.favorites.length}</p>
              <p className="stat-card__label">Saved offers</p>
            </div>
          </div>

          <ApplicationsSection applications={data.applications} />
          <InterviewsSection interviews={data.interviews} />
          <FavoritesSection favorites={data.favorites} onRemove={handleRemoveFavorite} />
          <HiddenOffersSection hiddenOffers={data.hiddenOffers} onUnhide={handleUnhide} />
        </>
      )}
    </div>
  );
}

function ApplicationsSection({ applications }) {
  return (
    <section className="section" aria-labelledby="applications-title">
      <div className="section__header">
        <h2 id="applications-title" className="section__title">
          My applications
        </h2>
      </div>

      {applications.length === 0 ? (
        <div className="state-box state-box--small">
          <p className="state-box__text">You have not applied to any offer yet. Your applications will appear here.</p>
          <Link to="/" className="btn btn--secondary btn--small">
            Browse offers
          </Link>
        </div>
      ) : (
        // tabIndex lets keyboard users scroll the table on small screens
        <div className="table-wrapper" tabIndex="0" role="region" aria-label="My applications">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Offer</th>
                <th scope="col">Company</th>
                <th scope="col">Sent on</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application.id}>
                  <td>
                    <Link to={`/offers/${application.offer.id}`} className="data-table__primary">
                      {application.offer.title}
                    </Link>
                  </td>
                  <td>{application.offer.company.company_name}</td>
                  <td>{formatDate(application.created_at)}</td>
                  <td>
                    <StatusBadge status={application.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function InterviewsSection({ interviews }) {
  return (
    <section className="section" aria-labelledby="interviews-title">
      <div className="section__header">
        <h2 id="interviews-title" className="section__title">
          My interviews
        </h2>
      </div>

      {interviews.length === 0 ? (
        <div className="state-box state-box--small">
          <p className="state-box__text">
            No interview scheduled yet. When a recruiter invites you, the interview will appear here.
          </p>
        </div>
      ) : (
        <ul className="interview-list">
          {interviews.map((interview) => {
            const date = dayAndMonth(interview.time_slot.slot_date);
            const offer = interview.application.offer;

            return (
              <li key={interview.id} className="interview-item">
                <div className="interview-item__main">
                  <div className="interview-item__date" aria-hidden="true">
                    <span className="interview-item__day">{date.day}</span>
                    <span className="interview-item__month">{date.month}</span>
                  </div>
                  <div>
                    <p className="interview-item__title">{offer.title}</p>
                    <p className="interview-item__meta">
                      {offer.company.company_name} · with {interview.recruiter.user.name}
                    </p>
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

function FavoritesSection({ favorites, onRemove }) {
  return (
    <section className="section" aria-labelledby="favorites-title">
      <div className="section__header">
        <h2 id="favorites-title" className="section__title">
          Saved offers
        </h2>
      </div>

      {favorites.length === 0 ? (
        <div className="state-box state-box--small">
          <p className="state-box__text">
            No saved offer yet. Use the "Save this offer" button on an offer to find it here later.
          </p>
        </div>
      ) : (
        <div className="favorite-grid">
          {favorites.map((offer) => (
            <div key={offer.id} className="favorite-grid__item">
              <OfferCard offer={offer} />
              <button
                type="button"
                className="btn btn--ghost btn--small"
                aria-label={`Remove ${offer.title} from favorites`}
                onClick={() => onRemove(offer)}
              >
                Remove from favorites
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function HiddenOffersSection({ hiddenOffers, onUnhide }) {
  return (
    <section className="section" aria-labelledby="hidden-offers-title">
      <div className="section__header">
        <h2 id="hidden-offers-title" className="section__title">
          Hidden offers
        </h2>
      </div>

      {hiddenOffers.length === 0 ? (
        <div className="state-box state-box--small">
          <p className="state-box__text">
            No hidden offer. Use the "Hide this offer" button on an offer to remove it from your search results.
          </p>
        </div>
      ) : (
        <div className="favorite-grid">
          {hiddenOffers.map((offer) => (
            <div key={offer.id} className="favorite-grid__item">
              <OfferCard offer={offer} />
              <button
                type="button"
                className="btn btn--ghost btn--small"
                aria-label={`Show ${offer.title} again in your search results`}
                onClick={() => onUnhide(offer)}
              >
                Show again
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
