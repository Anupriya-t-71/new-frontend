import { Outlet } from "react-router-dom";
import AuthNavbar from "@/layouts/auth/AuthNavbar";

export default function AuthLayout() {

  return (
    <main className="auth-layout min-h-screen w-full flex flex-col items-center justify-around bg-background px-4">

      <AuthNavbar/>

      <Outlet />

      <footer className="text-center text-xs text-muted-foreground py-5">
        © 2026 RouteIQ Logistics Technologies Pvt Ltd ·{" "}
        <a href="#privacy" className="hover:underline"> Privacy </a>{" "} · {" "}
        <a href="#terms" className="hover:underline">
          Terms
        </a>
      </footer>
    </main>
  );
}

