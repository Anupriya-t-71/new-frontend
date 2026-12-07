import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "@/app/store/hooks";

interface PermissionRouteProps {
  allowedRoles: string[];
}

export default function PermissionRoute({
  allowedRoles,
}: PermissionRouteProps) {
  const user = useAppSelector((state) => state.auth.user);

  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}