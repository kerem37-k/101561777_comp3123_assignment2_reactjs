import { useState } from "react";
import { useNavigate } from "react-router-dom";
import EmployeeForm from "../components/EmployeeForm";

import {
  createEmployee,
  getErrorMessage
} from "../api/employeeApi";

export default function AddEmployee() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (data) => {
    try {
      setLoading(true);
      setError("");

      await createEmployee(data);

      navigate("/employees", {
        state: { message: "Employee created successfully." }
      });

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">

      <div className="card shadow-sm p-4 mx-auto employee-form-card">

        <h2 className="fw-bold mb-2">Add Employee</h2>

        <p className="text-muted mb-4">
          Enter the information for a new employee.
        </p>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <EmployeeForm
          onSubmit={handleSubmit}
          loading={loading}
          buttonText="Add Employee"
        />

      </div>

    </div>
  );
}