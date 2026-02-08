import {
  Menu,
  ChevronDown,
  User,
  LogOut,
  Settings,
  MapPin,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSidebar } from "@/context/SidebarContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const roleLabels = {
  CITIZEN: "Citizen",
  OPERATOR: "Operator",
  ADMIN: "Administrator",
};

export function TopNavbar() {
  const { user, logout } = useAuth();
  const { open } = useSidebar(); // ✅ IMPORTANT
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50",
        "h-14 bg-card/80 backdrop-blur",
        "border-b border-border",
        "flex items-center justify-between px-3 sm:px-4"
      )}
    >
      {/* LEFT */}
      <div className="flex items-center gap-3 min-w-0">
        {/* MOBILE HAMBURGER */}
        <button
          onClick={open}
          className="md:hidden p-2 rounded-lg hover:bg-muted transition"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* LOGO */}
        <div className="flex items-center gap-2 shrink-0">
          <img src="/logo.png" alt="SignalZero" className="h-7 w-7 rounded-md" />
          <span className="hidden sm:block text-lg font-semibold">
            SignalZero
          </span>
        </div>

        <div className="hidden sm:block h-4 w-px bg-border" />

        {/* CITY */}
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground truncate">
          <MapPin className="h-4 w-4 shrink-0" />
          <span className="truncate max-w-[200px]">
            {user?.city ?? "Unknown"}
          </span>
        </div>
      </div>

      {/* RIGHT */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-muted">
            <div className="h-8 w-8 rounded-full bg-primary/15 flex items-center justify-center">
              <User className="h-4 w-4 text-primary" />
            </div>

            <div className="hidden md:flex flex-col text-left">
              <span className="text-sm font-medium truncate max-w-[160px]">
                {user?.name ?? user?.email}
              </span>
              <span className="text-xs text-muted-foreground">
                {user ? roleLabels[user.role] : ""}
              </span>
            </div>

            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-52 rounded-xl">
          <DropdownMenuLabel className="text-xs text-muted-foreground">
            Account
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => navigate("/settings")}>
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={handleLogout}
            className="text-destructive"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
