import { createContext, useContext, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );

  const login = async (credentials) => {
    const response = await api.post(
      "/user/login",
      credentials
    );

    const newToken = response.data.token;

    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  const signup = async (userData) => {
    return api.post("/user/signup", userData);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        isAuthenticated: Boolean(token),
        login,
        signup,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);