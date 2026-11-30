import api from "./axios";

export const getEmployees = () =>
  api.get("/emp/employees");

export const getEmployee = (id) =>
  api.get(`/emp/employees/${id}`);

export const createEmployee = (data) =>
  api.post("/emp/employees", data);

export const updateEmployee = (id, data) =>
  api.put(`/emp/employees/${id}`, data);

export const deleteEmployee = (id) =>
  api.delete("/emp/employees", {
    params: { eid: id }
  });

export const searchEmployees = (params) =>
  api.get("/emp/employees/search", { params });

export const getPictureUrl = (picture) => {
  if (!picture) return "";

  const base = import.meta.env.VITE_API_URL
    .replace(/\/api\/v1\/?$/, "");

  return `${base}${picture}`;
};

export const getErrorMessage = (error) => {
  const data = error.response?.data;

  if (error.response?.status === 429) {
    return "Too many requests. Please try again later.";
  }

  if ([403, 404].includes(error.response?.status)) {
    return "Employee not found or access denied.";
  }

  return (
    data?.errors?.map(item =>
      item.message || item
    ).join(", ") ||
    data?.message ||
    "Unable to connect to the server."
  );
};