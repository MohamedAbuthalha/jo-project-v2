import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { api, setAuthToken } from "../lib/api";

const AuthContext = createContext(null);

const TOKEN_KEY = "cms_token";
const USER_KEY = "cms_user";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem(TOKEN_KEY) || ""
  );
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState("");

  // Attach token to axios
  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  // Setup global 401 interceptor
  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (res) => res,
      (err) => {
        if (err.response?.status === 401) {
          logout();
        }
        return Promise.reject(err);
      }
    );

    return () => api.interceptors.response.eject(interceptor);
  }, []);

  useEffect(() => {
    setInitializing(false);
  }, []);

  const persist = (nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);

    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }

    if (nextUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  };

  const login = async ({ email, password }) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/auth/login", { email, password });
      persist(res.data.token, res.data.user);
      return { ok: true };
    } catch (e) {
      const message = e?.response?.data?.message || "Login failed";
      setError(message);
      return { ok: false, message };
    } finally {
      setLoading(false);
    }
  };

  const register = async ({ name, email, password }) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/auth/register", {
        name,
        email,
        password
      });
      persist(res.data.token, res.data.user);
      return { ok: true };
    } catch (e) {
      const message =
        e?.response?.data?.message || "Registration failed";
      setError(message);
      return { ok: false, message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    persist("", null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      initializing,
      error,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout
    }),
    [token, user, loading, initializing, error]
  );

  return (
    <AuthContext.Provider value={value}>
      {!initializing && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx)
    throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}