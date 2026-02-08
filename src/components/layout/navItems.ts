// src/components/layout/navItems.ts
import {
  Map,
  AlertTriangle,
  CheckCircle2,
  Navigation,
  Radio,
  BarChart3,
  Activity,
  Settings,
} from "lucide-react";

export type UserRole = "CITIZEN" | "OPERATOR" | "ADMIN";

export interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
  roles: UserRole[];
}

export const navItems: NavItem[] = [
  {
    icon: Map,
    label: "Live Incidents",
    path: "/",
    roles: ["CITIZEN", "OPERATOR", "ADMIN"],
  },
  {
    icon: AlertTriangle,
    label: "Report Incident",
    path: "/report",
    roles: ["CITIZEN"],
  },
  {
    icon: CheckCircle2,
    label: "Verification",
    path: "/verification",
    roles: ["OPERATOR", "ADMIN"],
  },
  {
    icon: Navigation,
    label: "Priority Routing",
    path: "/routing",
    roles: ["OPERATOR", "ADMIN"],
  },
  {
    icon: Radio,
    label: "Responder Console",
    path: "/responder",
    roles: ["OPERATOR"],
  },
  {
    icon: BarChart3,
    label: "Analytics",
    path: "/analytics",
    roles: ["ADMIN"],
  },
  {
    icon: Activity,
    label: "System Health",
    path: "/health",
    roles: ["ADMIN"],
  },
  {
    icon: Settings,
    label: "Settings",
    path: "/settings",
    roles: ["ADMIN"],
  },
];
