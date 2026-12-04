
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { apiRequest } from "../lib/api.js";
import "./Login.css";

function Login() {
  const [searchParams] = useSearchParams();
  const isAdminLogin = searchParams.get("mode") === "admin";

  const [isSignup, setIsSignup] = useState(
    searchParams.get("mode") === "signup" && !isAdminLogin
  );

  const [verificationPurpose, setVerificationPurpose] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const setFeedback = (text, error = false) => {
    setMessage(text);
    setIsError(error);
  };

  const saveLogin = (result) => {
    localStorage.setItem("magic-shelf-token", result.token);

    localStorage.setItem(
      "magic-shelf-user",
      JSON.stringify(result.user)
    );

    window.dispatchEvent(new Event("magic-shelf-auth-change"));
  };

  // USER OR ADMIN CREDENTIAL LOGIN
  const handleCredentials = async (event) => {
    event.preventDefault();
    setFeedback("");
    setIsSubmitting(true);

    try {
      const endpoint = isSignup
        ? "/auth/signup"
        : isAdminLogin
        ? "/auth/admin/login"
        : "/auth/login";

      const result = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify({
          ...(isSignup ? { name: name.trim() } : {}),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      // Normal user login completes immediately.
      if (!isSignup && !isAdminLogin) {
        if (result.user?.role !== "user") {
          throw new Error("This account cannot access User Login.");
        }

        saveLogin(result);
        navigate("/home");
        return;
      }

      // Signup and admin login require OTP.
      setVerificationPurpose(result.purpose);
      setCode("");
      setFeedback(result.message);
    } catch (error) {
      setFeedback(error.message, true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // OTP VERIFICATION
  const handleVerification = async (event) => {
    event.preventDefault();
    setFeedback("");
    setIsSubmitting(true);

    try {
      const result = await apiRequest("/auth/verify", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code,
          purpose: verificationPurpose,
        }),
      });

      if (isAdminLogin && result.user?.role !== "admin") {
        throw new Error("Admin access required.");
      }

      saveLogin(result);

      navigate(
        verificationPurpose === "admin-login"
          ? "/admin/dashboard"
          : "/home"
      );
    } catch (error) {
      setFeedback(error.message, true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // RESEND OTP
  const resendCode = async () => {
    setFeedback("");
    setIsSubmitting(true);

    try {
      const result = await apiRequest("/auth/resend", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          purpose: verificationPurpose,
        }),
      });

      setFeedback(result.message);
    } catch (error) {
      setFeedback(error.message, true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsSignup((value) => !value);
    setFeedback("");
    setPassword("");
  };

  const cancelVerification = () => {
    setVerificationPurpose("");
    setCode("");
    setFeedback("");
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-lockup brand-lockup--login">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-mark__cover" />
            <span className="brand-mark__pages" />
            <span className="brand-mark__spark">✦</span>
          </span>

          <h1>The Magic Shelf</h1>
        </div>

        <h2 style={{ textAlign: "center", marginBottom: "10px" }}>
          {isAdminLogin
            ? "Admin Login"
            : isSignup
            ? "Create Account"
            : "User Login"}
        </h2>

        <p className="welcome-text">
          {verificationPurpose
            ? "Check your inbox for your verification code ✨"
            : isAdminLogin
            ? "Welcome back, Administrator ✨"
            : isSignup
            ? "Create your account and start exploring ✨"
            : "Enter the magical world of books ✨"}
        </p>

        {verificationPurpose ? (
          <form onSubmit={handleVerification}>
            <p className="verification-hint">
              We sent a 6-digit code to <strong>{email}</strong>.
              It expires in 10 minutes.
            </p>

            <label htmlFor="otp-code">
              {verificationPurpose === "admin-login"
                ? "Admin verification code"
                : "Email verification code"}
            </label>

            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(event) =>
                setCode(
                  event.target.value.replace(/\D/g, "").slice(0, 6)
                )
              }
              required
            />

            {message && (
              <p
                className={`auth-message${isError ? " auth-message--error" : ""}`}
                role="alert"
              >
                {message}
              </p>
            )}

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Please wait…"
                : verificationPurpose === "admin-login"
                ? "Verify OTP and Open Dashboard"
                : "Verify email and continue"}
            </button>

            <button
              type="button"
              className="resend-code"
              onClick={resendCode}
              disabled={isSubmitting}
            >
              Resend code
            </button>

            <button
              type="button"
              className="resend-code"
              onClick={cancelVerification}
              disabled={isSubmitting}
            >
              Use a different email
            </button>
          </form>
        ) : (
          <form onSubmit={handleCredentials}>
            {isSignup && (
              <>
                <label htmlFor="name">Full Name</label>

                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  minLength={2}
                  maxLength={80}
                />
              </>
            )}

            <label htmlFor="email">Email Address</label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <label htmlFor="password">Password</label>

            <div className="password-container">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={
                  isSignup ? "new-password" : "current-password"
                }
                placeholder={
                  isSignup
                    ? "At least 8 characters"
                    : "Enter your password"
                }
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={isSignup ? 8 : undefined}
                maxLength={128}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                aria-pressed={showPassword}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {message && (
              <p
                className={`auth-message${isError ? " auth-message--error" : ""}`}
                role="alert"
              >
                {message}
              </p>
            )}

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Please wait…"
                : isAdminLogin
                ? "Continue to Admin Verification"
                : isSignup
                ? "Create Account ✨"
                : "Login ✨"}
            </button>
          </form>
        )}

        {!verificationPurpose && !isAdminLogin && (
          <p className="signup-text">
            {isSignup
              ? "Already have an account? "
              : "Don't have an account? "}

            <button type="button" onClick={toggleMode}>
              {isSignup ? "Log in" : "Sign Up"}
            </button>
          </p>
        )}

        {!verificationPurpose && (
          <p className="signup-text" style={{ marginTop: "16px" }}>
            {isAdminLogin ? (
              <Link to="/login">← User Login</Link>
            ) : (
              <Link to="/login?mode=admin">Admin Login</Link>
            )}
          </p>
        )}

        <p className="login-home-link">
          <Link to="/">← Back to the bookstore</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
