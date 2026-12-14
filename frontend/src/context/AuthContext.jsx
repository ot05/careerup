// Keeps the logged-in user for the whole app.
// The Sanctum token is saved in localStorage, so the user stays logged in after a page reload.
// Any component can read the user and call login / register / logout with useAuth().

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth";
import { getToken, removeToken, saveToken, setUnauthorizedHandler } from "../api/client";

const AuthContext = createContext(null);

// Each role has its own dashboard
export function getDashboardPath(role) {
  if (role === "candidate") return "/candidate";
  if (role === "recruiter") return "/recruiter";
  if (role === "admin") return "/admin";
  return "/";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // True while we check a token saved during a previous visit (false if there is no token)
  const [isLoading, setIsLoading] = useState(() => getToken() !== null);

  useEffect(() => {
    // If the API says the token is no longer valid, forget the user
    setUnauthorizedHandler(() => {
      removeToken();
      setUser(null);
    });

    if (!getToken()) {
      return;
    }

    // A token was saved: ask the API who it belongs to
    authApi
      .fetchCurrentUser()
      .then((currentUser) => setUser(currentUser))
      .catch(() => removeToken())
      .finally(() => setIsLoading(false));
  }, []);

  async function login(email, password) {
    const data = await authApi.login(email, password);
    saveToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(formData) {
    const data = await authApi.register(formData);
    saveToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    try {
      await authApi.logout();
    } catch {
      // The token may already be invalid: we log out locally anyway
    }
    removeToken();
    setUser(null);
  }

  // Reloads the user from the API (for example to see if a company was validated).
  // useCallback keeps the same function between renders, so pages can use it in useEffect.
  const refreshUser = useCallback(async () => {
    const currentUser = await authApi.fetchCurrentUser();
    setUser(currentUser);
    return currentUser;
  }, []);

  const value = { user, isLoading, login, register, logout, refreshUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook used by the components: const { user, login, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
