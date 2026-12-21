import { Navigate } from "react-router-dom";
import { isAuthenticated, logout } from "../utils/auth";

// Pages inside this wrapper need a valid, non-expired JWT; otherwise go to login.
function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    logout();
    return <Navigate to="/" replace />;
  }
  return children;
}

export default ProtectedRoute;
