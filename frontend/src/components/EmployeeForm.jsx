import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProfilePicture from "./ProfilePicture";

const fields = [
  { name: "first_name", label: "First Name", type: "text" },
  { name: "last_name", label: "Last Name", type: "text" },
  { name: "email", label: "Email", type: "email" },
  { name: "position", label: "Position", type: "text" },
  { name: "department", label: "Department", type: "text" },
  { name: "salary", label: "Salary (CAD)", type: "number" },
  { name: "date_of_joining", label: "Date of Joining", type: "date" }
];

export default function EmployeeForm({
  initialData = {},
  onSubmit,
  loading,
  buttonText
}) {
  const [form, setForm] = useState({
    first_name: initialData.first_name || "",
    last_name: initialData.last_name || "",
    email: initialData.email || "",
    position: initialData.position || "",
    department: initialData.department || "",
    salary: initialData.salary ?? "",
    date_of_joining:
      initialData.date_of_joining?.slice(0, 10) || ""
  });

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");

  useEffect(() => {
    if (!file) return;

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleChange = (e) => {
    setForm(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const handleFile = (e) => {
    setFileError("");
    setFile(null);
    setPreview("");

    const selected = e.target.files[0];

    if (!selected) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type)) {
      setFileError("Only JPEG, PNG and WebP images are allowed.");
      e.target.value = "";
      return;
    }

    if (selected.size > 2 * 1024 * 1024) {
      setFileError("Profile picture must not exceed 2 MB.");
      e.target.value = "";
      return;
    }

    setFile(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (fileError) {
      setError("Please select a valid profile picture.");
      return;
    }

    if (Object.values(form).some(value => !String(value).trim())) {
      setError("All employee fields are required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Enter a valid email address.");
      return;
    }

    if (!Number.isFinite(Number(form.salary)) || Number(form.salary) < 0) {
      setError("Salary must be a positive number or zero.");
      return;
    }

    const data = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      data.append(key, String(value).trim());
    });

    if (file) {
      data.append("profile_picture", file);
    }

    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit}>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="row g-3">

        {fields.map(field => (
          <div className="col-md-6" key={field.name}>

            <label htmlFor={field.name} className="form-label">
              {field.label}
            </label>

            <input
              id={field.name}
              name={field.name}
              type={field.type}
              className="form-control"
              value={form[field.name]}
              onChange={handleChange}
              required
              maxLength={field.type === "text" ? 100 : undefined}
              min={field.type === "number" ? 0 : undefined}
              step={field.type === "number" ? "0.01" : undefined}
            />

          </div>
        ))}

        <div className="col-12">

          <label htmlFor="profile_picture" className="form-label">
            Profile Picture
          </label>

          <div className="mb-3">

            {preview ? (
              <img
                src={preview}
                alt="Selected profile preview"
                width="100"
                height="100"
                style={{
                  objectFit: "cover",
                  borderRadius: "50%"
                }}
              />
            ) : (
              <ProfilePicture
                picture={initialData.profile_picture}
                size={100}
              />
            )}

          </div>

          <input
            id="profile_picture"
            type="file"
            className="form-control"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
          />

          <small className="text-muted">
            JPEG, PNG or WebP. Maximum 2 MB.
          </small>

          {fileError && (
            <div className="text-danger mt-2" role="alert">
              {fileError}
            </div>
          )}

          {fileError && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary mt-2"
              onClick={() => setFileError("")}
            >
              Continue without a new picture
            </button>
          )}

        </div>

      </div>

      <div className="d-flex gap-2 mt-4">

        <button
          className="btn btn-primary"
          type="submit"
          disabled={loading}
        >
          {loading ? "Saving..." : buttonText}
        </button>

        <Link to="/employees" className="btn btn-secondary">
          Cancel
        </Link>

      </div>

    </form>
  );
}