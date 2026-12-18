import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const role = user?.role?.toLowerCase();

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/events" replace />;
  }

  return children;
}

export default ProtectedRoute;