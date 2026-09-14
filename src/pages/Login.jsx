import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const handleLogin = (event) => { event.preventDefault(); navigate("/home"); };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-lockup brand-lockup--login" aria-label="The Magic Shelf">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-mark__cover" /><span className="brand-mark__pages" />
            <span className="brand-mark__spark">✦</span>
          </span>
          <h1>The Magic Shelf</h1>
        </div>
        <p className="welcome-text">Enter the magical world of books ✨</p>
        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input type="email" placeholder="Enter your email" required />
          <label>Password</label>
          <div className="password-container">
            <input type={showPassword ? "text" : "password"} placeholder="Enter your password" required />
            <span className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "🙈" : "👁️"}
            </span>
          </div>
          <div className="login-options">
            <label className="remember-me"><input type="checkbox" /><span>Remember me</span></label>
            <span className="forgot-password">Forgot Password?</span>
          </div>
          <button type="submit">Enter The Magic Shelf ✨</button>
        </form>
        <p className="signup-text">Don't have an account? <span>Sign Up</span></p>
      </div>
    </div>
  );
}

export default Login;
