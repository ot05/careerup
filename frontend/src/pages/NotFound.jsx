// Page shown for any URL that does not exist.

import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container not-found">
      <p className="not-found__code">404</p>
      <h1>Page not found</h1>
      <p className="muted">The page you are looking for does not exist or has been moved.</p>
      <Link to="/" className="btn btn--primary">
        Back to the offers
      </Link>
    </div>
  );
}
