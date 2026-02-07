import { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Map,
  AlertTriangle,
  CheckCircle2,
  Navigation,
  Radio,
  BarChart3,
  Activity,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
  roles: Array<"CITIZEN" | "OPERATOR" | "ADMIN">;
}

const navItems: NavItem[] = [
  { icon: Map, label: "Live Incidents", path: "/", roles: ["CITIZEN", "OPERATOR", "ADMIN"] },
  { icon: AlertTriangle, label: "Report Incident", path: "/report", roles: ["CITIZEN"] },
  { icon: CheckCircle2, label: "Verification", path: "/verification", roles: ["OPERATOR", "ADMIN"] },
  { icon: Navigation, label: "Priority Routing", path: "/routing", roles: ["OPERATOR", "ADMIN"] },
  { icon: Radio, label: "Responder Console", path: "/responder", roles: ["OPERATOR"] },
  { icon: BarChart3, label: "Analytics", path: "/analytics", roles: ["ADMIN"] },
  { icon: Activity, label: "System Health", path: "/health", roles: ["ADMIN"] },
  { icon: Settings, label: "Settings", path: "/settings", roles: ["ADMIN"] },
];

export function AppSidebar() {
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  if (!user) return null;

  const visibleItems = navItems.filter(item =>
    item.roles.includes(user.role)
  );

  return (
    <motion.aside
      className="fixed left-0 top-14 bottom-0 z-40 bg-sidebar border-r border-sidebar-border flex flex-col"
      animate={{ width: expanded ? 220 : 64 }}
      transition={{ duration: 0.2 }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <nav className="flex-1 py-4 px-2">
        <ul className="space-y-1">
          {visibleItems.map(item => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors",
                    "hover:bg-sidebar-accent",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {expanded && (
                    <span className="text-sm font-medium">
                      {item.label}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-2 border-t">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-center p-2 rounded-md hover:bg-sidebar-accent"
        >
          {expanded ? <ChevronLeft /> : <ChevronRight />}
        </button>
      </div>
    </motion.aside>
  );
}
