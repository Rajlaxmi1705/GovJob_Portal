import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { TOKEN_KEY, USER_KEY } from "../services/api";
import { authApi } from "../services";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const saveSession = useCallback((auth) => {
    localStorage.setItem(TOKEN_KEY, auth.token);
    localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
    setUser(auth.user);
    return auth.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  // The API layer fires this event on a 401 (expired or invalid token).
  useEffect(() => {
    window.addEventListener("gjp:session-expired", logout);
    return () => window.removeEventListener("gjp:session-expired", logout);
  }, [logout]);

  // On first load, confirm the stored token is still accepted by the server.
  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY)) {
      authApi
        .me()
        .then((fresh) => {
          localStorage.setItem(USER_KEY, JSON.stringify(fresh));
          setUser(fresh);
        })
        .catch(() => {
          /* a 401 already triggered logout through the event */
        });
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      login: async (email, password, role) => saveSession(await authApi.login({ email, password, role })),
      registerCandidate: async (payload) => saveSession(await authApi.registerCandidate(payload)),
      registerRecruiter: async (payload) => saveSession(await authApi.registerRecruiter(payload)),
      updateStoredName: (fullName) => {
        setUser((current) => {
          const next = { ...current, fullName };
          localStorage.setItem(USER_KEY, JSON.stringify(next));
          return next;
        });
      },
      logout,
    }),
    [user, saveSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export function homePathFor(user) {
  if (!user) return "/";
  return user.role === "RECRUITER" ? "/recruiter" : "/candidate";
}
