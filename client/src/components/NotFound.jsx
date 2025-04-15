import { useNavigate } from "react-router-dom";
import styles from "../style/notfound.module.css";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className={styles.notFoundPage}>
      <div className={styles.message}>Page Not Found</div>
      <button onClick={() => navigate("/")} className={styles.backButton}>
        Go Home
      </button>
    </div>
  );
}
