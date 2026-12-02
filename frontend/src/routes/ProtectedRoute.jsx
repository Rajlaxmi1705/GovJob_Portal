import { Navigate, Outlet, useLocation } from "react-router-dom";
import { homePathFor, useAuth } from "../context/AuthContext";

/**
 * Hides pages from the wrong users in the UI. This is only for convenience:
 * the real protection is Spring Security on the backend.
 */
export default function ProtectedRoute({ role }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    const loginPath = role === "RECRUITER" ? "/login/recruiter" : "/login/candidate";
    return <Navigate to={loginPath} replace state={{ from: location.pathname }} />;
  }
  if (role && user.role !== role) {
    return <Navigate to={homePathFor(user)} replace />;
  }
  return <Outlet />;
}
