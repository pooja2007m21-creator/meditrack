// Keeps the logged-in user and JWT available to every component.
import { createContext, useContext, useState } from "react";
import { apiRequest } from "../utils/api.js";
import { useToast } from "./ToastContext.jsx";

const AuthContext = createContext(null);

function readSavedUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

// A JWT is 3 parts separated by dots; the middle part holds the expiry time ("exp").
function isTokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload.exp ? payload.exp * 1000 <= Date.now() : false;
  } catch {
    return true; // unreadable token -> treat as invalid
  }
}

function readSavedToken() {
  const saved = localStorage.getItem("token");
  if (saved && !isTokenExpired(saved)) return saved;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  return null;
}

export function AuthProvider({ children }) {
  const toast = useToast();
  const [token, setToken] = useState(readSavedToken);
  const [user, setUser] = useState(() => (readSavedToken() ? readSavedUser() : null));

  // Called after a successful login: save token + user
  const login = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  // Clears everything so protected pages become inaccessible
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  // Fetch helper for PROTECTED APIs: adds the JWT automatically.
  // If the server says 401 (token invalid/expired) we log the user out in one central place.
  const request = async (path, options = {}) => {
    try {
      return await apiRequest(path, { ...options, token });
    } catch (err) {
      if (err.status === 401) {
        logout();
        toast.error("Your session has expired. Please log in again.");
      }
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, request }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
