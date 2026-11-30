import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ProfilePicture from "../components/ProfilePicture";

import {
  getEmployees,
  searchEmployees,
  deleteEmployee,
  getErrorMessage
} from "../api/employeeApi";

export default function EmployeeList() {
    const location = useLocation();
  const [employees, setEmployees] = useState([]);
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
  location.state?.message || ""
);
  const [searched, setSearched] = useState(false);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getEmployees();
      setEmployees(response.data);
      setSearched(false);

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();

    const params = {};

    if (department.trim()) {
      params.department = department.trim();
    }

    if (position.trim()) {
      params.position = position.trim();
    }

    if (!Object.keys(params).length) {
      setError("Enter a department or position.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await searchEmployees(params);

      setEmployees(response.data);
      setSearched(true);

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setDepartment("");
    setPosition("");
    setSuccess("");
    loadEmployees();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) {
      return;
    }

    try {
      setDeleting(id);
      setError("");
      setSuccess("");

      await deleteEmployee(id);

      setEmployees(previous =>
        previous.filter(employee => employee._id !== id)
      );

      setSuccess("Employee deleted successfully.");

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="container py-4">

      <div className="d-flex flex-wrap justify-content-between
      align-items-center mb-4 gap-3">

        <div>
          <h2 className="fw-bold">Employees</h2>
          <p className="text-muted mb-0">
            Manage your employee records.
          </p>
        </div>

        <Link to="/employees/add" className="btn btn-primary">
          + Add Employee
        </Link>
      </div>

      <div className="card shadow-sm p-3 mb-4">

        <h5 className="mb-3">Search Employees</h5>

        <form onSubmit={handleSearch} className="row g-3">

          <div className="col-md-4">
            <label htmlFor="department" className="form-label">
              Department
            </label>

            <input
              id="department"
              className="form-control"
              placeholder="e.g. Engineering"
              value={department}
              maxLength={100}
              onChange={e => setDepartment(e.target.value)}
            />
          </div>

          <div className="col-md-4">
            <label htmlFor="position" className="form-label">
              Position
            </label>

            <input
              id="position"
              className="form-control"
              placeholder="e.g. Developer"
              value={position}
              maxLength={100}
              onChange={e => setPosition(e.target.value)}
            />
          </div>

          <div className="col-md-4 d-flex align-items-end gap-2">
            <button
              className="btn btn-primary"
              disabled={loading}
            >
              Search
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={clearSearch}
              disabled={loading}
            >
              Clear
            </button>
          </div>

        </form>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5" role="status">
          <div className="spinner-border text-primary" />
          <p className="mt-2">Loading employees...</p>
        </div>
      ) : employees.length === 0 ? (
        <div className="card p-5 text-center text-muted">
          {searched ? "No matching employees." : "No employees yet."}
        </div>
      ) : (
        <div className="card shadow-sm">

          <div className="card-header bg-white">
            {searched ? "Search Results" : "All Employees"}
            {" "}({employees.length})
          </div>

          <div className="table-responsive">

            <table className="table table-hover align-middle mb-0">

              <thead className="table-light">
                <tr>
                  <th>Photo</th>
                  <th>Name</th>
                  <th>Position</th>
                  <th>Department</th>
                  <th>Salary</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {employees.map(employee => (
                  <tr key={employee._id}>

                    <td>
                      <ProfilePicture picture={employee.profile_picture} />
                    </td>

                    <td>
                      {employee.first_name} {employee.last_name}
                    </td>

                    <td>{employee.position}</td>

                    <td>{employee.department}</td>

                    <td>
                      {Number(employee.salary).toLocaleString("en-CA", {
                        style: "currency",
                        currency: "CAD"
                      })}
                    </td>

                    <td>
                      <div className="d-flex gap-2">

                        <Link
                          className="btn btn-outline-primary btn-sm"
                          to={`/employees/${employee._id}`}
                        >
                          View
                        </Link>

                        <Link
                          className="btn btn-outline-secondary btn-sm"
                          to={`/employees/${employee._id}/edit`}
                        >
                          Edit
                        </Link>

                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDelete(employee._id)}
                          disabled={deleting === employee._id}
                        >
                          {deleting === employee._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        </div>
      )}
    </div>
  );
}