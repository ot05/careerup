// Administrator dashboard: stat cards and the list of companies with a "Validate" button.
// A recruiter can only publish offers once their company is validated here.

import { useEffect, useState } from "react";
import { fetchCompanies, validateCompany } from "../api/admin";
import Alert from "../components/Alert";
import Avatar from "../components/Avatar";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { formatDate } from "../utils/format";

export default function AdminDashboard() {
  const [companies, setCompanies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);
  const [validatingId, setValidatingId] = useState(null);

  useEffect(() => {
    let ignore = false;

    fetchCompanies()
      .then((list) => {
        if (!ignore) setCompanies(list);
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
    fetchCompanies()
      .then(setCompanies)
      .catch((loadError) => setError(loadError.message))
      .finally(() => setIsLoading(false));
  }

  async function handleValidate(company) {
    setValidatingId(company.id);
    try {
      const data = await validateCompany(company.id);
      // Replace the company in the list with the validated version
      setCompanies(companies.map((item) => (item.id === company.id ? { ...item, ...data.company } : item)));
      setNotice({ type: "success", text: `${company.company_name} is validated. Its recruiters can now publish offers.` });
    } catch (validateError) {
      setNotice({ type: "error", text: validateError.message });
    } finally {
      setValidatingId(null);
    }
  }

  const pendingCount = companies.filter((company) => !company.validated_at).length;

  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Administration</p>
          <h1 className="page-header__title">Companies</h1>
          <p className="page-header__text">Check new companies and validate them so their recruiters can publish offers.</p>
        </div>
      </header>

      {isLoading ? (
        <Loader message="Loading the companies…" />
      ) : error ? (
        <div className="state-box">
          <Alert type="error" title="We could not load the companies">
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
              <p className="stat-card__value">{companies.length}</p>
              <p className="stat-card__label">Companies</p>
            </div>
            <div className="stat-card stat-card--accent">
              <p className="stat-card__value">{pendingCount}</p>
              <p className="stat-card__label">Waiting for validation</p>
            </div>
            <div className="stat-card stat-card--ink">
              <p className="stat-card__value">{companies.length - pendingCount}</p>
              <p className="stat-card__label">Validated</p>
            </div>
          </div>

          <section className="section" aria-labelledby="companies-title">
            <div className="section__header">
              <h2 id="companies-title" className="section__title">
                All companies
              </h2>
            </div>

            {companies.length === 0 ? (
              <div className="state-box state-box--small">
                <p className="state-box__text">No company yet. Companies appear here when a recruiter registers.</p>
              </div>
            ) : (
              <div className="table-wrapper" tabIndex="0" role="region" aria-label="All companies">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Company</th>
                      <th scope="col">Recruiters</th>
                      <th scope="col">Offers</th>
                      <th scope="col">Status</th>
                      <th scope="col">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {companies.map((company) => (
                      <tr key={company.id}>
                        <td>
                          <div className="person">
                            <Avatar name={company.company_name} size="small" />
                            <div>
                              <p className="person__name">{company.company_name}</p>
                              <p className="person__detail">
                                {[company.industry, company.city].filter(Boolean).join(" · ") || "No details yet"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td>{company.recruiters_count}</td>
                        <td>{company.offers_count}</td>
                        <td>
                          <StatusBadge status={company.validated_at ? "validated" : "pending"} />
                        </td>
                        <td>
                          {company.validated_at ? (
                            <span className="muted">Since {formatDate(company.validated_at)}</span>
                          ) : (
                            <button
                              type="button"
                              className="btn btn--primary btn--small"
                              disabled={validatingId === company.id}
                              aria-label={`Validate ${company.company_name}`}
                              onClick={() => handleValidate(company)}
                            >
                              {validatingId === company.id ? "Validating…" : "Validate"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
