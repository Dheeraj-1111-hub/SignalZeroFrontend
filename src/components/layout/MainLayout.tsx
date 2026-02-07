// src/components/layout/MainLayout.tsx
import { Outlet } from "react-router-dom";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { TopNavbar } from "@/components/layout/TopNavbar";

export function MainLayout() {
  return (
    <div className="min-h-screen bg-muted/40">
      {/* ───────── TOP NAVBAR ───────── */}
      <TopNavbar />

      {/* ───────── MAIN SHELL ───────── */}
      <div className="flex pt-14">
        {/* Sidebar */}
        <AppSidebar />

        {/* Content Area */}
        <main
          className="
            flex-1
            ml-16
            min-h-[calc(100vh-3.5rem)]
            p-6
            transition-all
            duration-200
          "
        >
          {/* Page Container */}
          <div
            className="
              max-w-[1400px]
              mx-auto
              bg-background
              rounded-xl
              shadow-sm
              border
              border-border
              p-6
              min-h-[calc(100vh-6rem)]
            "
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
