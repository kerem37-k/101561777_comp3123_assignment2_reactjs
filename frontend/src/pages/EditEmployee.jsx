import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import EmployeeForm from "../components/EmployeeForm";

import {
  getEmployee,
  updateEmployee,
  getErrorMessage
} from "../api/employeeApi";

export default function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadEmployee = async () => {
      try {
        setLoading(true);
        setError("");
        setEmployee(null);

        const response = await getEmployee(id);

        setEmployee(response.data);

      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    loadEmployee();
  }, [id]);

  const handleSubmit = async (data) => {
    try {
      setSaving(true);
      setError("");

      await updateEmployee(id, data);

      navigate("/employees", {
        state: { message: "Employee updated successfully." }
      });

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container text-center py-5" role="status">
        <div className="spinner-border text-primary" />
        <p className="mt-2">Loading employee...</p>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="container py-4">

        <div className="alert alert-danger" role="alert">
          {error || "Employee not found."}
        </div>

        <Link to="/employees" className="btn btn-secondary">
          Back to Employees
        </Link>

      </div>
    );
  }

  return (
    <div className="container py-4">

      <div className="card shadow-sm p-4 mx-auto employee-form-card">

        <h2 className="fw-bold mb-2">Edit Employee</h2>

        <p className="text-muted mb-4">
          Update employee information and profile picture.
        </p>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <EmployeeForm
          key={id}
          initialData={employee}
          onSubmit={handleSubmit}
          loading={saving}
          buttonText="Save Changes"
        />

      </div>

    </div>
  );
}