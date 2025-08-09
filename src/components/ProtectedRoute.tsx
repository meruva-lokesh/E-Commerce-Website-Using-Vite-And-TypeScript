import { ReactNode, useMemo } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../store";
import { Navigate, useLocation } from "react-router-dom";

type Props = { children: ReactNode; requireAdmin?: boolean };

export default function ProtectedRoute({ children, requireAdmin = false }: Props) {
  // Use store if available, but don't depend on it to avoid infinite "Loading..."
  const storeUser = useSelector((s: RootState) => (s as any).auth?.user ?? null);
  const location = useLocation();

  // Fall back to localStorage so a refresh doesn't look "unauthenticated"
  const sessionUser = useMemo(() => {
    try {
      const raw = localStorage.getItem("auth_user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const user = storeUser || sessionUser;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (requireAdmin && !user.isAdmin) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}