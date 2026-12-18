
import { useState } from "react";
import AuthContext from "./AuthContext";

export function AuthProvider({ children }) {

  // Restore user information after refresh
  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem("auth_user");

    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      sessionStorage.removeItem("auth_user");
      return null;
    }
  });

  // Restore token after refresh
  const [token, setToken] = useState(() => {
    return sessionStorage.getItem("access_token");
  });

  // Login
  const login = (userData, accessToken) => {
    setUser(userData);
    setToken(accessToken);

    sessionStorage.setItem(
      "access_token",
      accessToken
    );

    sessionStorage.setItem(
      "auth_user",
      JSON.stringify(userData)
    );
  };

  // Logout
  const logout = () => {
    setUser(null);
    setToken(null);

    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("auth_user");
  };

  const isAuthenticated = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
