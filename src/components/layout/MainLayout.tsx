// src/components/layout/MainLayout.tsx
import { Outlet } from "react-router-dom";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { TopNavbar } from "@/components/layout/TopNavbar";

export function MainLayout() {
  return (
    <div className="min-h-screen bg-muted/40 relative">
      {/* TOP NAV */}
      <TopNavbar />

      {/* SIDEBAR */}
      <AppSidebar />

      {/* CONTENT */}
      <main
        className="
          pt-14
          md:pl-16
          min-h-screen
          relative
          z-10
        "
      >
        <Outlet />
      </main>
    </div>
  );
}
