import { useAuthUser } from "../security/AuthContext";
import { useNavigate, Outlet, Link } from "react-router-dom";

export default function AppLayout() {
  const { user, logout } = useAuthUser();
  const navigate = useNavigate();

  return (
    <div className="app">
      <div className="title">
        <h1>Album Review Hub</h1>
      </div>
      <div className="header">
        <nav className="menu">
          <ul className="menu-list">
            <li>
              <Link to="/app">Reviews</Link>
            </li>
            <li>
              <Link to="/app/review/new">Create Review</Link>
            </li>
            <li>
              <Link to="/app/profile">Profile</Link>
            </li>
            <li>
              <button
                className="exit-button"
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
        <div>Welcome 👋 {user?.name} </div>
      </div>
      <div className="content">
        <Outlet />
      </div>
    </div>
  );
}
