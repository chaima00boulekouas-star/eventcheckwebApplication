
import { useState } from "react";
import AuthContext from "./AuthContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser =
        sessionStorage.getItem("auth_user") ||
        sessionStorage.getItem("user");

      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return sessionStorage.getItem("access_token");
  });

  // Login
  const login = (userData, accessToken) => {
    setUser(userData);
    setToken(accessToken);

    sessionStorage.setItem("access_token", accessToken);
    sessionStorage.setItem("auth_user", JSON.stringify(userData));
    sessionStorage.removeItem("user");
  };

  // Logout
  const logout = () => {
    setUser(null);
    setToken(null);

    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("auth_user");
    sessionStorage.removeItem("user");
  };

  const isAuthenticated = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
