import { Outlet } from "react-router-dom";

import DashboardHeader from "../components/dashboard/DashboardHeader";
import DashboardSidebar from "../components/dashboard/DashboardSidebar";

export default function DashboardShell() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <DashboardHeader />

      <div className="flex min-h-[calc(100vh-5rem)]">
        <DashboardSidebar />

        <div className="relative min-w-0 flex-1 overflow-hidden lg:pl-64">
          <Outlet />
        </div>
      </div>
    </main>
  );
}