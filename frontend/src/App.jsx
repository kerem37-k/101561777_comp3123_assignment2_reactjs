import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import EmployeeList from "./pages/EmployeeList";
import AddEmployee from "./pages/AddEmployee";
import ViewEmployee from "./pages/ViewEmployee";
import EditEmployee from "./pages/EditEmployee";

import "./App.css";

function NotFound() {
  return (
    <div className="container text-center py-5">

      <h1 className="display-1 fw-bold">404</h1>

      <h2>Page Not Found</h2>

      <p className="text-muted">
        The requested page does not exist.
      </p>

      <Link to="/" className="btn btn-primary">
        Return Home
      </Link>

    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>

      <AuthProvider>

        <Navbar />

        <main>

          <Routes>

            <Route
              path="/"
              element={<Navigate to="/employees" replace />}
            />

            <Route path="/login" element={<Login />} />

            <Route path="/signup" element={<Signup />} />

            <Route
              path="/employees"
              element={
                <ProtectedRoute>
                  <EmployeeList />
                </ProtectedRoute>
              }
            />

            <Route
              path="/employees/add"
              element={
                <ProtectedRoute>
                  <AddEmployee />
                </ProtectedRoute>
              }
            />

            <Route
              path="/employees/:id"
              element={
                <ProtectedRoute>
                  <ViewEmployee />
                </ProtectedRoute>
              }
            />

            <Route
              path="/employees/:id/edit"
              element={
                <ProtectedRoute>
                  <EditEmployee />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />

          </Routes>

        </main>

        <footer className="text-center text-muted py-4">
          Employee Management System | COMP3123 Assignment 2
        </footer>

      </AuthProvider>

    </BrowserRouter>
  );
}