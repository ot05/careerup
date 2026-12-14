// Home page: dark hero, floating search card, quick filter chips,
// then the offer list on the left and the selected offer on the right (desktop).
// The filters are kept in the URL (?q=...&location=...&type=...&page=...),
// so a search can be shared, bookmarked, or restored with the Back button.

import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { fetchOffers } from "../api/offers";
import Alert from "../components/Alert";
import Avatar from "../components/Avatar";
import Loader from "../components/Loader";
import OfferCard from "../components/OfferCard";
import Pagination from "../components/Pagination";
import { formatDate } from "../utils/format";
import { getOfferFacts, TYPE_LABELS } from "../utils/labels";

const FILTER_CHIPS = [
  { value: "", label: "All" },
  { value: "internship", label: "Internships" },
  { value: "employment", label: "Employments" },
  { value: "apprenticeship", label: "Apprenticeships" },
];

// Below this width the detail column is hidden, so a click opens the offer page instead
const MOBILE_QUERY = "(max-width: 899px)";

// Reads the filters from the URL
function readFilters(searchParams) {
  return {
    q: searchParams.get("q") || "",
    location: searchParams.get("location") || "",
    type: searchParams.get("type") || "",
    page: Number(searchParams.get("page")) || 1,
  };
}

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const filters = readFilters(searchParams);

  // Values typed in the search card; they go to the URL only when the form is submitted
  const [form, setForm] = useState({ q: filters.q, location: filters.location, type: filters.type });
  const [selectedId, setSelectedId] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  // The answer of the API, with the key of the request it belongs to.
  // While the key does not match the current request, the page is loading.
  const requestKey = searchParams.toString() + "#" + reloadCount;
  const [response, setResponse] = useState({ key: null, page: null, error: "" });
  const isLoading = response.key !== requestKey;

  useEffect(() => {
    // "ignore" prevents an old, slow answer from replacing a newer one
    let ignore = false;
    const currentFilters = readFilters(new URLSearchParams(requestKey.split("#")[0]));

    fetchOffers(currentFilters)
      .then((page) => {
        if (!ignore) setResponse({ key: requestKey, page, error: "" });
      })
      .catch((error) => {
        if (!ignore) setResponse({ key: requestKey, page: null, error: error.message });
      });

    return () => {
      ignore = true;
    };
  }, [requestKey]);

  // Writes new filters in the URL (this triggers a new request). Back to page 1 unless a page is given.
  function updateFilters(changes) {
    const next = { ...filters, page: 1, ...changes };
    const params = {};
    if (next.q) params.q = next.q;
    if (next.location) params.location = next.location;
    if (next.type) params.type = next.type;
    if (next.page > 1) params.page = next.page;
    setSearchParams(params);
  }

  function handleSubmit(event) {
    event.preventDefault();
    updateFilters({ q: form.q.trim(), location: form.location.trim(), type: form.type });
  }

  function handleChip(type) {
    setForm({ ...form, type });
    updateFilters({ type });
  }

  function clearFilters() {
    setForm({ q: "", location: "", type: "" });
    setSearchParams({});
  }

  function handlePageChange(page) {
    updateFilters({ page });
    document.getElementById("results").scrollIntoView();
  }

  function handleSelect(offer) {
    if (window.matchMedia(MOBILE_QUERY).matches) {
      navigate(`/offers/${offer.id}`);
    } else {
      setSelectedId(offer.id);
    }
  }

  const offers = response.page ? response.page.data : [];
  // The selected offer, or the first one of the page by default
  const selectedOffer = offers.find((offer) => offer.id === selectedId) || offers[0] || null;

  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="hero__eyebrow">Internships · Jobs · Apprenticeships</p>
          <h1 className="hero__title">
            Find the opportunity that moves your career <span className="hero__highlight">up</span>.
          </h1>
          <p className="hero__subtitle">
            Search offers from validated companies, apply with your CV in a minute and meet recruiters in a
            video interview.
          </p>
        </div>
      </section>

      <div className="container">
        <form className="search-card" role="search" aria-label="Search offers" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="search-q" className="form-label">
              What
            </label>
            <input
              id="search-q"
              type="search"
              className="form-input"
              placeholder="Job title or keyword"
              value={form.q}
              onChange={(event) => setForm({ ...form, q: event.target.value })}
            />
          </div>
          <div className="form-group">
            <label htmlFor="search-location" className="form-label">
              Where
            </label>
            <input
              id="search-location"
              type="text"
              className="form-input"
              placeholder="City"
              value={form.location}
              onChange={(event) => setForm({ ...form, location: event.target.value })}
            />
          </div>
          <div className="form-group">
            <label htmlFor="search-type" className="form-label">
              Type
            </label>
            <select
              id="search-type"
              className="form-select"
              value={form.type}
              onChange={(event) => setForm({ ...form, type: event.target.value })}
            >
              <option value="">All types</option>
              <option value="internship">Internship</option>
              <option value="employment">Employment</option>
              <option value="apprenticeship">Apprenticeship</option>
            </select>
          </div>
          <button type="submit" className="btn btn--primary search-card__button">
            Search
          </button>
        </form>

        <div className="filter-chips" role="group" aria-label="Filter by offer type">
          {FILTER_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              className={filters.type === chip.value ? "chip chip--active" : "chip"}
              aria-pressed={filters.type === chip.value}
              onClick={() => handleChip(chip.value)}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <section id="results" className="results" aria-label="Search results">
          {isLoading ? (
            <Loader message="Loading offers…" />
          ) : response.error ? (
            <div className="state-box">
              <Alert type="error" title="We could not load the offers">
                {response.error}
              </Alert>
              <button type="button" className="btn btn--secondary" onClick={() => setReloadCount(reloadCount + 1)}>
                Try again
              </button>
            </div>
          ) : offers.length === 0 ? (
            <div className="state-box">
              <h2 className="state-box__title">No offers match your search</h2>
              <p className="state-box__text">
                Try another keyword, check the spelling of the city, or remove a filter to see more offers.
              </p>
              <button type="button" className="btn btn--secondary" onClick={clearFilters}>
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <p className="results__count">
                <strong>{response.page.total}</strong> {response.page.total === 1 ? "offer" : "offers"} found
              </p>
              <div className="results__layout">
                <div className="results__list">
                  {offers.map((offer) => (
                    <OfferCard
                      key={offer.id}
                      offer={offer}
                      isSelected={selectedOffer !== null && selectedOffer.id === offer.id}
                      onSelect={handleSelect}
                    />
                  ))}
                  <Pagination
                    currentPage={response.page.current_page}
                    lastPage={response.page.last_page}
                    onPageChange={handlePageChange}
                  />
                </div>
                <aside className="results__detail" aria-label="Selected offer">
                  {selectedOffer && <OfferPreview offer={selectedOffer} />}
                </aside>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}

// Right column: a summary of the selected offer with a link to its full page
function OfferPreview({ offer }) {
  const companyName = offer.company ? offer.company.company_name : "Company";
  const facts = [
    { label: "Location", value: offer.location },
    { label: "Salary", value: offer.salary || "Not specified" },
    { label: "Apply before", value: formatDate(offer.deadline) },
    ...getOfferFacts(offer),
  ];

  return (
    <article className="card offer-preview">
      <div className="offer-preview__header">
        <Avatar name={companyName} size="large" />
        <div>
          <h2 className="offer-preview__title">{offer.title}</h2>
          <p className="offer-preview__company">{companyName}</p>
          <span className="tag tag--primary">{TYPE_LABELS[offer.offer_type]}</span>
        </div>
      </div>

      <Link to={`/offers/${offer.id}`} className="btn btn--primary btn--block">
        View the offer and apply
      </Link>

      <dl className="facts">
        {facts.map((fact) => (
          <div key={fact.label} className="facts__item">
            <dt className="facts__label">{fact.label}</dt>
            <dd className="facts__value">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className="offer-preview__section">
        <h3>About the offer</h3>
        <p className="text-block">{offer.description}</p>
      </div>

      {offer.missions && (
        <div className="offer-preview__section">
          <h3>Missions</h3>
          <p className="text-block">{offer.missions}</p>
        </div>
      )}
    </article>
  );
}
