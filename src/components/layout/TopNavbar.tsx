// src/components/layout/TopNavbar.tsx
import { Activity, ChevronDown, User, LogOut, Settings } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRole } from "@/context/RoleContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SystemStatus } from "@/types/incident";
import { useNavigate } from "react-router-dom";

/* ---------------- MOCK SYSTEM STATUS (ADMIN / DISPATCHER ONLY) ---------------- */

const mockStatus: SystemStatus = {
  status: "normal",
  activeIncidents: 23,
  queueBacklog: 4,
  avgResponseTime: 8.5,
};

const roleLabels = {
  citizen: "Citizen",
  dispatcher: "Dispatcher",
  responder: "First Responder",
  admin: "City Admin",
};

export function TopNavbar() {
  const { logout } = useAuth();
  const { currentRole, userName, city } = useRole();
  const navigate = useNavigate();

  const showSystemStatus =
    currentRole === "dispatcher" || currentRole === "admin";

  const statusConfig = {
    normal: { label: "Normal", className: "status-normal" },
    elevated: { label: "High Load", className: "status-elevated" },
    crisis: { label: "Crisis", className: "status-crisis" },
  };

  const status = statusConfig[mockStatus.status];

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-card border-b border-border flex items-center px-4 justify-between">
      {/* ---------------- LEFT: LOGO ---------------- */}
      <div className="flex items-center gap-3">
        <Activity className="h-6 w-6 text-primary" />
        <span className="text-lg font-semibold tracking-tight">
          SignalZero
        </span>
        <div className="h-4 w-px bg-border" />
        <span className="text-sm text-muted-foreground">{city}</span>
      </div>

      {/* ---------------- CENTER: SYSTEM STATUS (ROLE-BASED) ---------------- */}
      {showSystemStatus && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-md">
          <span
            className={`h-2 w-2 rounded-full ${status.className}`}
          />
          <span className="text-xs font-medium">
            {status.label}
          </span>
          <span className="text-xs text-muted-foreground">
            • {mockStatus.activeIncidents} active
          </span>
        </div>
      )}

      {/* ---------------- RIGHT: PROFILE ---------------- */}
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-muted transition-colors">
          <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center">
            <User className="h-4 w-4 text-primary" />
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-medium">{userName}</p>
            <p className="text-xs text-muted-foreground">
              {roleLabels[currentRole]}
            </p>
          </div>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel>Account</DropdownMenuLabel>
          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => navigate("/settings")}>
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={handleLogout} className="text-destructive">
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
