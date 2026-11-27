import { lazy } from "react";
import { Navigate } from "react-router-dom";
import Shell from "../../components/Shell";
import Loading from "../../components/Loading";
import { useAuth } from "../../context/AuthContext";

const Dashboard = lazy(() => import("../Dashboard/Dashboard"));

export default function Landing() {
  const { user, loading } = useAuth();
  if (loading) return <Loading message="Opening your wallet…" />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <Shell preview><Dashboard preview /></Shell>;
}
