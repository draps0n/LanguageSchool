import { createContext, useEffect, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import axios from "../api/axios";
import type { AuthData } from "../types";

interface AuthContextValue {
  userData: AuthData | null;
  setUserData: Dispatch<SetStateAction<AuthData | null>>;
}

const AuthContext = createContext<AuthContextValue>({} as AuthContextValue);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [userData, setUserData] = useState<AuthData | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await axios.get<AuthData>("/auth/refresh", {
          withCredentials: true,
          timeout: 5000,
        });
        setUserData(response.data);
      } catch (error) {
        setUserData(null);
      } finally {
        setIsRestoring(false);
      }
    };

    restoreSession();
  }, []);

  if (isRestoring) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ userData, setUserData }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
