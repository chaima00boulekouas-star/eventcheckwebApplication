
import { useState } from "react";
import AuthContext from "./AuthContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    sessionStorage.getItem("access_token")
  );

  const login = (userData, accessToken) => {
    setUser(userData);
    setToken(accessToken);

    sessionStorage.setItem("access_token", accessToken);
    sessionStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");
  };

  const isAuthenticated = Boolean(token);

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
