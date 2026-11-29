import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Restore login when page refreshes
  useEffect(() => {
    const restoreLogin = async () => {
      const token = localStorage.getItem("shopintel_token");

      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        setUser(response.data.user);
      } catch (error) {
        localStorage.removeItem("shopintel_token");
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    restoreLogin();
  }, []);

  // Login
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    localStorage.setItem(
      "shopintel_token",
      response.data.token
    );

    setUser(response.data.user);

    return response.data.user;
  };

  // Register
  const register = async (userData) => {
    const response = await api.post(
      "/auth/register",
      userData
    );

    localStorage.setItem(
      "shopintel_token",
      response.data.token
    );

    setUser(response.data.user);

    return response.data.user;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("shopintel_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};