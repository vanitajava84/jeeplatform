
import { useState, type FormEvent } from "react";

function Login({
  onLoginSuccess,
  onRegisterClick,
}: {
  onLoginSuccess: () => void;
  onRegisterClick: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      alert("Please enter your email and password");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:8081/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      if (!response.ok) {
        alert("Invalid email or password");
        return;
      }

      onLoginSuccess();
    } catch {
      alert("Could not connect to the server. Please try again.");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <div className="login-brand-icon">
          <span>🎓</span>
        </div>

        <h1>JEE Mock Platform</h1>

        <p className="login-subtitle">
          Welcome back! Continue your JEE preparation.
        </p>

        <div className="login-divider"></div>

        <form onSubmit={handleLogin}>

          <div className="login-form-group">
            <label htmlFor="login-email">
              <span className="login-field-icon">✉</span>
              Email Address
            </label>

            <input
              id="login-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="login-form-group">
            <label htmlFor="login-password">
              <span className="login-field-icon">🔒</span>
              Password
            </label>

            <div className="password-input-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />

              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>
          </div>

          <button type="submit" className="primary-button login-submit">
            Login
            <span>→</span>
          </button>

        </form>

        <div className="login-footer">
          <p>
            New student?
            <button type="button" onClick={onRegisterClick}>
              Register here
            </button>
          </p>
        </div>

        <div className="login-bottom-text">
          Your journey towards JEE success starts here.
        </div>

      </div>
    </div>
  );
}

export default Login;
