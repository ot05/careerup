// Card summarizing one offer: company avatar, title, company, location, type and salary.
// With onSelect, clicking the card selects the offer (home page);
// without it, the title is a link to the offer page.

import { Link } from "react-router-dom";
import { formatPosted } from "../utils/format";
import { TYPE_LABELS } from "../utils/labels";
import Avatar from "./Avatar";

export default function OfferCard({ offer, isSelected = false, onSelect }) {
  const companyName = offer.company ? offer.company.company_name : "Company";

  return (
    <article className={isSelected ? "offer-card offer-card--selected" : "offer-card"}>
      <div className="offer-card__header">
        <Avatar name={companyName} />
        <div>
          <h3 className="offer-card__title">
            {onSelect ? (
              <button
                type="button"
                className="offer-card__link"
                aria-pressed={isSelected}
                onClick={() => onSelect(offer)}
              >
                {offer.title}
              </button>
            ) : (
              <Link to={`/offers/${offer.id}`} className="offer-card__link">
                {offer.title}
              </Link>
            )}
          </h3>
          <p className="offer-card__company">{companyName}</p>
        </div>
      </div>

      <p className="offer-card__location">
        {/* Small map pin icon */}
        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
        {offer.location}
      </p>

      <ul className="tag-list" aria-label="Offer details">
        <li className="tag tag--primary">{TYPE_LABELS[offer.offer_type] || offer.offer_type}</li>
        {offer.employment && <li className="tag">{offer.employment.contract_type}</li>}
        {offer.salary && <li className="tag">{offer.salary}</li>}
      </ul>

      <p className="offer-card__date">{formatPosted(offer.created_at)}</p>
    </article>
  );
}
