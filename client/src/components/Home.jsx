import { useAuthUser } from "../security/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthUser();

  return (
    <div className="home">
      <h1>Album Review Hub</h1>
      <div>
        {!isAuthenticated ? (
          <button className="btn-primary" onClick={() => navigate("/login")}>
            Log In
          </button>
        ) : (
          <button className="btn-primary" onClick={() => navigate("/app")}>
            Enter Site
          </button>
        )}
      </div>
      <div>
        <button className="btn-secondary" onClick={() => navigate("/register")}>
          Create new account
        </button>
      </div>
    </div>
  );
}
