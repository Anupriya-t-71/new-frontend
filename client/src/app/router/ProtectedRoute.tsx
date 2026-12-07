import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "@/app/store/hooks";
import { getAccessToken } from "@/features/auth/api/token";
import { RootState } from "@/app/store/store";

export default function ProtectedRoute() {
  const user = useAppSelector((state:RootState) => state.auth.user);
  const token = getAccessToken();

  if (!user && !token) {
    return <Navigate to="/auth/login" replace />;
  }

  return <Outlet />;
}