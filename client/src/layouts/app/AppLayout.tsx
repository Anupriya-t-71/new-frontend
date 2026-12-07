import { Outlet } from "react-router-dom";


import AppSidebar from "@/layouts/app/AppSidebar";
import AppNavbar from "@/layouts/app/AppNavbar";
export default function AppLayout() {
  
  return (
    <div className="">
        <AppNavbar/>
      <div className="flex">
        <AppSidebar />
        <Outlet />
      </div>
    </div>
  );
}
