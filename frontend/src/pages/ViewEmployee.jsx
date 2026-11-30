import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ProfilePicture from "../components/ProfilePicture";

import {
  getEmployee,
  getErrorMessage
} from "../api/employeeApi";

export default function ViewEmployee() {
  const { id } = useParams();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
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

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-CA", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC"
    });
  };

  const formatSalary = (salary) =>
    Number(salary).toLocaleString("en-CA", {
      style: "currency",
      currency: "CAD"
    });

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

  const details = [
    ["Employee ID", employee._id],
    ["First Name", employee.first_name],
    ["Last Name", employee.last_name],
    ["Email", employee.email],
    ["Position", employee.position],
    ["Department", employee.department],
    ["Salary", formatSalary(employee.salary)],
    ["Date of Joining", formatDate(employee.date_of_joining)],
    ["Created At", formatDate(employee.created_at)],
    ["Updated At", formatDate(employee.updated_at)]
  ];

  return (
    <div className="container py-4">

      <div className="card shadow-sm p-4 mx-auto employee-form-card">

        <h2 className="fw-bold mb-4">Employee Details</h2>

        <div className="text-center mb-4">

          <ProfilePicture
            picture={employee.profile_picture}
            size={120}
          />

          <h3 className="mt-3">
            {employee.first_name} {employee.last_name}
          </h3>

          <p className="text-muted">
            {employee.position}
          </p>

        </div>

        <div className="table-responsive">

          <table className="table table-bordered">
            <tbody>
              {details.map(([label, value]) => (
                <tr key={label}>
                  <th scope="row" className="table-light">
                    {label}
                  </th>
                  <td className="text-break">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>

        </div>

        <div className="d-flex flex-wrap gap-2 mt-3">

          <Link
            to={`/employees/${id}/edit`}
            className="btn btn-primary"
          >
            Edit Employee
          </Link>

          <Link
            to="/employees"
            className="btn btn-secondary"
          >
            Back to Employees
          </Link>

        </div>

      </div>

    </div>
  );
}