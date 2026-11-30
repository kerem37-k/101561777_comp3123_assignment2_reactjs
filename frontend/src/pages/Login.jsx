import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const value = identifier.trim();

    if (!value || !password) {
      setError("All fields are required.");
      return;
    }

    const isEmail = value.includes("@");

    if (
      isEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      setError("Enter a valid email address.");
      return;
    }

    if (!isEmail && (value.length < 3 || value.length > 50)) {
      setError("Username must be 3 to 50 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Password is too long.");
      return;
    }

    const credentials = isEmail
      ? { email: value, password }
      : { username: value, password };

    try {
      setLoading(true);

      await login(credentials);

      navigate("/employees", { replace: true });

    } catch (err) {
      if (err.response?.status === 429) {
        setError("Too many attempts. Please try again later.");
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to connect to the server."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/employees" replace />;
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">

          <div className="card shadow-sm p-4">

            <h2 className="text-center mb-2">
              Welcome Back
            </h2>

            <p className="text-muted text-center mb-4">
              Employee Management System
            </p>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="mb-3">
                <label htmlFor="identifier" className="form-label">
                  Username or Email
                </label>

                <input
                  id="identifier"
                  type="text"
                  className="form-control"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Login"}
              </button>

            </form>

            <p className="text-center mt-3 mb-0">
              Don't have an account?{" "}
              <Link to="/signup">Sign Up</Link>
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}