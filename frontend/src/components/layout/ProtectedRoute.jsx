import { Navigate, useLocation } from "react-router-dom";
import Card from "../ui/Card";
import BubbleLoader from "../ui/BubbleLoader";
import { useAuth } from "../../contexts/AuthContext";

function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div style={{ padding: "2rem" }}>
        <Card>
          <BubbleLoader
            title="טוען את הסשן"
            subtitle="בודק את חיבור ה-Bubble שלך..."
          />
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;
