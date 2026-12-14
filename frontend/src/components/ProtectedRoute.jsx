// Wraps a page that needs a logged-in user (and optionally a given role).
// Guests are sent to the login page; users with another role go to their own dashboard.

import { Navigate, useLocation } from "react-router-dom";
import { getDashboardPath, useAuth } from "../context/AuthContext";
import Loader from "./Loader";

export default function ProtectedRoute({ role, children }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Wait until we know if a saved token is still valid
  if (isLoading) {
    return <Loader message="Checking your session…" />;
  }

  if (!user) {
    // "from" lets the login page bring the user back here afterwards
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (role && user.role !== role) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return children;
}
