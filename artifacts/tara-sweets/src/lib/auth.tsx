import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useGetAdminMe, getGetAdminMeQueryKey, setAuthTokenGetter } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface AuthContextType {
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem("tara_admin_token");
  });
  const queryClient = useQueryClient();

  useEffect(() => {
    // Configure api-client auth getter
    setAuthTokenGetter(() => token);
    
    if (token) {
      localStorage.setItem("tara_admin_token", token);
    } else {
      localStorage.removeItem("tara_admin_token");
    }
  }, [token]);

  const { data: adminMe, isLoading, isError } = useGetAdminMe({
    query: {
      enabled: !!token,
      queryKey: getGetAdminMeQueryKey(),
      retry: false,
    }
  });

  useEffect(() => {
    if (isError) {
      setToken(null);
    }
  }, [isError]);

  const login = (newToken: string) => {
    setToken(newToken);
  };

  const logout = () => {
    setToken(null);
    queryClient.removeQueries({ queryKey: getGetAdminMeQueryKey() });
  };

  const isAuthenticated = !!token && !!adminMe;

  return (
    <AuthContext.Provider
      value={{
        token,
        login,
        logout,
        isAuthenticated,
        isLoading: !!token && isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
