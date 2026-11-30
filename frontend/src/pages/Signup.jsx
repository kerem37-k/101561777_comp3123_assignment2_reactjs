import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const { signup, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const username = form.username.trim();
    const email = form.email.trim();

    if (username.length < 3 || username.length > 50) {
      setError("Username must be 3 to 50 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }

    if (
      form.password.length < 8 ||
      new TextEncoder().encode(form.password).length > 72
    ) {
      setError(
        "Password must be at least 8 characters and no more than 72 bytes."
      );
      return;
    }

    try {
      setLoading(true);

      await signup({
        username,
        email,
        password: form.password
      });

      navigate("/login", { replace: true });

    } catch (err) {
      const data = err.response?.data;

      if (err.response?.status === 429) {
        setError("Too many attempts. Please try again later.");
      } else if (err.response?.status === 409) {
        setError("Username or email already exists.");
      } else {
        setError(
          data?.errors?.map((item) => item.message).join(", ") ||
          data?.message ||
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
              Create Account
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
                <label htmlFor="username" className="form-label">
                  Username
                </label>

                <input
                  id="username"
                  name="username"
                  type="text"
                  className="form-control"
                  value={form.username}
                  onChange={handleChange}
                  autoComplete="username"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Password
                </label>

                <input
                  id="password"
                  name="password"
                  type="password"
                  className="form-control"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <small className="text-muted">
                  Minimum 8 characters
                </small>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading}
              >
                {loading ? "Creating account..." : "Sign Up"}
              </button>

            </form>

            <p className="text-center mt-3 mb-0">
              Already have an account?{" "}
              <Link to="/login">Login</Link>
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}