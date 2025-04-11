import { useAuthUser } from "../security/AuthContext";
import { useNavigate, Outlet, Link } from "react-router-dom";
import styles from "../style/nav.module.css";

export default function AppLayout() {
  const { logout } = useAuthUser();
  const navigate = useNavigate();

  return (
    <div className={styles.app}>
      <div className={styles.title}>
        <h1>Album Review Hub</h1>
      </div>
      <div className={styles.header}>
        <nav className={styles.menu}>
          <ul className={styles.menuList}>
            <li>
              <Link to="/app">Reviews</Link>
            </li>
            <li>
              <Link to="/app/review/new">Create Review</Link>
            </li>
            <li>
              <Link to="/app/profile">Profile</Link>
            </li>
            <li className={styles.logoutItem}>
              <button
                className={styles.exitButton}
                onClick={async () => {
                  await logout();
                  navigate("/");
                }}
              >
                Log out
              </button>
            </li>
          </ul>
        </nav>
      </div>
      <div className={styles.content}>
        <Outlet />
      </div>
    </div>
  );
}
