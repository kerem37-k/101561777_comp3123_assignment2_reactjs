import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="navbar navbar-dark bg-dark">
      <div className="container d-flex flex-wrap gap-3">

        <Link
          className="navbar-brand fw-bold"
          to={isAuthenticated ? "/employees" : "/login"}
        >
          Employee Management
        </Link>

        <div className="d-flex align-items-center gap-3">

          {isAuthenticated ? (
            <>
              <Link className="nav-link text-white" to="/employees">
                Employees
              </Link>

              <button
                className="btn btn-outline-light btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="nav-link text-white" to="/login">
                Login
              </Link>

              <Link className="btn btn-primary btn-sm" to="/signup">
                Sign Up
              </Link>
            </>
          )}

        </div>
      </div>
    </nav>
  );
}