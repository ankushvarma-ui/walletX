import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loading from "./Loading";

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Loading message="Loading your account…" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ returnTo: location.pathname + location.search }} />;
  }

  return children;
}
