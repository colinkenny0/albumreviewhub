import { useAuthUser } from "../security/AuthContext";
import { useNavigate } from "react-router-dom";
import styles from "../style/home.module.css";

export default function Home() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthUser();

  return (
    <div className={styles.home}>
      <h1>Album Review Hub</h1>
      <div className={styles.buttonWrapper}>
        {!isAuthenticated ? (
          <button
            className={styles.btnPrimary}
            onClick={() => navigate("/login")}
          >
            Log In
          </button>
        ) : (
          <button
            className={styles.btnPrimary}
            onClick={() => navigate("/app")}
          >
            Enter Site
          </button>
        )}
        <button
          className={styles.btnSecondary}
          onClick={() => navigate("/register")}
        >
          Create new account
        </button>
      </div>
    </div>
  );
}
