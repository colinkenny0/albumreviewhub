import { useState } from "react";
import { useAuthUser } from "../security/AuthContext";
import { useNavigate } from "react-router-dom";
import styles from "../style/auth.module.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuthUser();
  const navigate = useNavigate();

  const validate = () => {
    if (!email || !password) {
      return "Please fill in all fields.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email) || email.length > 255) {
      return "Please enter a valid email address (under 255 characters).";
    }

    if (password.length < 8 || password.length > 100) {
      return "Password must be between 8 and 100 characters.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      await login(email, password);
      navigate("/app");
    } catch (err) {
      setError("Invalid email or password.");
    }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.container}>
        <h2 className={styles.header}>Log In</h2>
        {error && <div className={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Email</label>
            <input
              type="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Password</label>
            <input
              type="password"
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>
          <div className={styles.buttonGroup}>
            <input
              type="submit"
              value="Login"
              className={styles.primaryButton}
            />
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => navigate("/")}
            >
              Back Home
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
