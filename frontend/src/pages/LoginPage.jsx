import { Navigate } from "react-router-dom";
import LoginForm from "../features/auth/LoginForm";
import { useAuth } from "../contexts/AuthContext";
import styles from "./LoginPage.module.css";

function LoginPage() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className={styles.page}>
      <div className={styles.logoWrap}>
        <img
          alt="לוגו Bubble"
          className={styles.logo}
          src="/logo.png"
        />
      </div>
      <div className={styles.formWrap}>
        <LoginForm />
      </div>
    </div>
  );
}

export default LoginPage;
