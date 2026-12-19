// Administrator dashboard: stat cards, the list of companies with a "Validate" button
// and the reported offers. A recruiter can only publish offers once their company is validated here.

import { useEffect, useState } from "react";
import { fetchCompanies, fetchReports, processReport, suspendOffer, validateCompany } from "../api/admin";
import Alert from "../components/Alert";
import Avatar from "../components/Avatar";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { formatDate } from "../utils/format";
import { splitReportReason } from "../utils/labels";

// Loads the companies and the reports at the same time
function loadDashboard() {
  return Promise.all([fetchCompanies(), fetchReports()]);
}

export default function AdminDashboard() {
  const [companies, setCompanies] = useState([]);
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);
  const [validatingId, setValidatingId] = useState(null);
  // Key of the report (or "offer-<id>") whose action is running, to disable its buttons
  const [busyKey, setBusyKey] = useState(null);

  useEffect(() => {
    let ignore = false;

    loadDashboard()
      .then(([companyList, reportList]) => {
        if (ignore) return;
        setCompanies(companyList);
        setReports(reportList);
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
      .then(([companyList, reportList]) => {
        setCompanies(companyList);
        setReports(reportList);
      })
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

  async function handleProcessReport(report) {
    setBusyKey(reportKey(report));
    try {
      const data = await processReport(report.offer_id, report.candidate_id);
      setReports(reports.map((item) => (reportKey(item) === reportKey(report) ? { ...item, state: "processed" } : item)));
      setNotice({ type: "success", text: data.message });
    } catch (processError) {
      setNotice({ type: "error", text: processError.message });
    } finally {
      setBusyKey(null);
    }
  }

  async function handleSuspendOffer(report) {
    setBusyKey("offer-" + report.offer_id);
    try {
      const data = await suspendOffer(report.offer_id);
      // Every report of this offer is now processed and the offer is suspended
      setReports(
        reports.map((item) =>
          item.offer_id === report.offer_id ? { ...item, state: "processed", offer_status: "suspended" } : item
        )
      );
      setNotice({ type: "success", text: `"${report.offer_title}": ${data.message}` });
    } catch (suspendError) {
      setNotice({ type: "error", text: suspendError.message });
    } finally {
      setBusyKey(null);
    }
  }

  const pendingCount = companies.filter((company) => !company.validated_at).length;
  const pendingReportsCount = reports.filter((report) => report.state === "pending").length;

  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">Administration</p>
          <h1 className="page-header__title">Companies</h1>
          <p className="page-header__text">
            Check new companies and validate them so their recruiters can publish offers, then review the reported
            offers.
          </p>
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
            <div className="stat-card stat-card--danger">
              <p className="stat-card__value">{pendingReportsCount}</p>
              <p className="stat-card__label">Reports to review</p>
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

          <ReportsSection
            reports={reports}
            busyKey={busyKey}
            onProcess={handleProcessReport}
            onSuspend={handleSuspendOffer}
          />
        </>
      )}
    </div>
  );
}

// A report is identified by its offer and its candidate (composite primary key)
function reportKey(report) {
  return report.offer_id + "-" + report.candidate_id;
}

function ReportsSection({ reports, busyKey, onProcess, onSuspend }) {
  return (
    <section className="section" aria-labelledby="reports-title">
      <div className="section__header">
        <h2 id="reports-title" className="section__title">
          Reported offers
        </h2>
      </div>

      {reports.length === 0 ? (
        <div className="state-box state-box--small">
          <p className="state-box__text">No report yet. Offers reported by candidates appear here.</p>
        </div>
      ) : (
        <div className="table-wrapper" tabIndex="0" role="region" aria-label="Reported offers">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Offer</th>
                <th scope="col">Reported by</th>
                <th scope="col">Reason</th>
                <th scope="col">Date</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => {
                const { reason, details } = splitReportReason(report.reason);
                const isOfferSuspended = report.offer_status === "suspended";
                const isBusy = busyKey === reportKey(report) || busyKey === "offer-" + report.offer_id;

                return (
                  <tr key={reportKey(report)}>
                    <td>
                      <p className="person__name">{report.offer_title}</p>
                      <p className="person__detail">
                        {report.company_name} · <StatusBadge status={report.offer_status} />
                      </p>
                    </td>
                    <td>{report.candidate_name}</td>
                    <td>
                      <p className="person__name">{reason}</p>
                      {details && <p className="person__detail report-details">{details}</p>}
                    </td>
                    <td>{formatDate(report.created_at)}</td>
                    <td>
                      {report.state === "pending" ? (
                        <span className="status-badge status-badge--pending">To review</span>
                      ) : (
                        <StatusBadge status="processed" />
                      )}
                    </td>
                    <td>
                      <div className="table-actions">
                        {report.state === "pending" && (
                          <button
                            type="button"
                            className="btn btn--secondary btn--small"
                            disabled={isBusy}
                            aria-label={`Mark the report of ${report.candidate_name} on ${report.offer_title} as processed`}
                            onClick={() => onProcess(report)}
                          >
                            Mark as processed
                          </button>
                        )}
                        {!isOfferSuspended && (
                          <button
                            type="button"
                            className="btn btn--danger btn--small"
                            disabled={isBusy}
                            aria-label={`Suspend the offer ${report.offer_title}`}
                            onClick={() => onSuspend(report)}
                          >
                            Suspend the offer
                          </button>
                        )}
                        {report.state === "processed" && isOfferSuspended && <span className="muted">Done</span>}
                      </div>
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
