// src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

import { AuthProvider } from "@/context/AuthContext";
import { RoleProvider } from "@/context/RoleContext";
import { SidebarProvider } from "@/context/SidebarContext"; // ✅ ADD THIS

import { RequireAuth } from "@/components/auth/RequireAuth";
import { RequireRole } from "@/components/auth/RequireRole";

import { MainLayout } from "@/components/layout/MainLayout";

/* ---------- PAGES ---------- */
import LiveIncidents from "@/pages/LiveIncidents";
import ReportIncident from "@/pages/ReportIncident";
import VerificationCenter from "@/pages/VerificationCenter";
import PriorityRouting from "@/pages/PriorityRouting";
import ResponderConsole from "@/pages/ResponderConsole";
import Analytics from "@/pages/Analytics";
import SystemHealth from "@/pages/SystemHealth";
import SettingsPage from "@/pages/SettingsPage";
import NotFound from "@/pages/NotFound";

/* ---------- AUTH ---------- */
import AuthSelectRole from "@/pages/auth/AuthSelectRole";
import CitizenLogin from "@/pages/auth/CitizenLogin";
import AuthorityLogin from "@/pages/auth/AuthorityLogin";
import RegisterCitizen from "@/pages/auth/RegisterCitizen";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />

        <AuthProvider>
          <RoleProvider>
            <SidebarProvider> {/* ✅ REQUIRED */}
              <BrowserRouter>
                <Routes>

                  {/* PUBLIC */}
                  <Route path="/login" element={<AuthSelectRole />} />
                  <Route path="/login/citizen" element={<CitizenLogin />} />
                  <Route path="/login/authority" element={<AuthorityLogin />} />
                  <Route path="/register" element={<RegisterCitizen />} />

                  {/* PROTECTED */}
                  <Route
                    path="/"
                    element={
                      <RequireAuth>
                        <MainLayout />
                      </RequireAuth>
                    }
                  >
                    <Route index element={<LiveIncidents />} />
                    <Route path="report" element={<ReportIncident />} />
                    <Route path="settings" element={<SettingsPage />} />

                    <Route
                      path="verification"
                      element={
                        <RequireRole roles={["OPERATOR", "ADMIN"]}>
                          <VerificationCenter />
                        </RequireRole>
                      }
                    />

                    <Route
                      path="routing"
                      element={
                        <RequireRole roles={["OPERATOR", "ADMIN"]}>
                          <PriorityRouting />
                        </RequireRole>
                      }
                    />

                    <Route
                      path="responder"
                      element={
                        <RequireRole roles={["OPERATOR", "ADMIN"]}>
                          <ResponderConsole />
                        </RequireRole>
                      }
                    />

                    <Route
                      path="analytics"
                      element={
                        <RequireRole roles={["ADMIN"]}>
                          <Analytics />
                        </RequireRole>
                      }
                    />

                    <Route
                      path="health"
                      element={
                        <RequireRole roles={["ADMIN"]}>
                          <SystemHealth />
                        </RequireRole>
                      }
                    />
                  </Route>

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </SidebarProvider>
          </RoleProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
