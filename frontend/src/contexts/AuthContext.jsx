import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from "../utils/tokenStorage";
import { loginUser, fetchCurrentUser } from "../features/auth/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ token: null, user: null });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      const token = getStoredToken();
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const user = await fetchCurrentUser(token);
        setSession({ token, user });
      } catch {
        clearStoredToken();
        setSession({ token: null, user: null });
      } finally {
        setIsLoading(false);
      }
    };

    bootstrap();
  }, []);

  const login = async (credentials) => {
    const result = await loginUser(credentials);
    setStoredToken(result.access_token);
    setSession({ token: result.access_token, user: result.user });
    return result;
  };

  const logout = () => {
    clearStoredToken();
    setSession({ token: null, user: null });
  };

  const refreshCurrentUser = async () => {
    if (!session.token) {
      return null;
    }

    const user = await fetchCurrentUser(session.token);
    setSession((current) => ({ ...current, user }));
    return user;
  };

  const value = useMemo(
    () => ({
      session,
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.token),
      isAdmin: session.user?.role === "admin",
      isLoading,
      login,
      logout,
      refreshCurrentUser,
    }),
    [isLoading, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
