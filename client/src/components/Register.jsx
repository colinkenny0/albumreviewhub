import { useState } from "react";
import { useAuthUser } from "../security/AuthContext";
import { useNavigate } from "react-router-dom";
import styles from "../style/auth.module.css";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const { register } = useAuthUser();
  const navigate = useNavigate();

  const validateInputs = () => {
    if (!email || !password || !name) {
      return "All fields are required.";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Please enter a valid email address.";
    }
    if (password.length < 6) {
      return "Password must be at least 6 characters.";
    }
    if (name.length < 2) {
      return "Name must be at least 2 characters.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationMessage = validateInputs();
    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    try {
      await register(email, password, name);
      navigate("/app");
    } catch (err) {
      setError("Registration failed. Please try again.");
    }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.container}>
        <h1 className={styles.header}>Create a New Account</h1>

        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              Email
            </label>
            <input
              type="email"
              id="email"
              className={styles.input}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>
              Password
            </label>
            <input
              type="password"
              id="password"
              className={styles.input}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="name" className={styles.label}>
              Name
            </label>
            <input
              type="text"
              id="name"
              className={styles.input}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className={styles.buttonGroup}>
            <input
              type="submit"
              value="Sign Up"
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
