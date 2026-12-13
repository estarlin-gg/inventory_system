import { useState } from "react";
import { Outlet } from "react-router-dom";
import { SideBar } from "../components/ui/SideBar";

export const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const toggleSidebar = () => setSidebarOpen((open) => !open);

  return (
    <main className="flex h-dvh w-full flex-col overflow-hidden bg-white text-gray-900 lg:flex-row dark:bg-slate-900 dark:text-gray-100">
      <SideBar open={sidebarOpen} onToggle={toggleSidebar} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <section className="min-h-0 flex-1 overflow-y-auto p-4">
          <Outlet />
        </section>
      </div>
    </main>
  );
};
