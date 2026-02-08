import { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useSidebar } from "@/context/SidebarContext";
import { navItems } from "./navItems";

export function AppSidebar() {
  const { user } = useAuth();
  const { mobileOpen, close } = useSidebar();
  const location = useLocation();
  const [expanded, setExpanded] = useState(false);

  if (!user) return null;

  const items = navItems.filter(i => i.roles.includes(user.role));

  return (
    <>
      {/* ================= MOBILE ================= */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/40 z-40"
              onClick={close}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            <motion.aside
              className="fixed left-0 top-0 bottom-0 w-64 bg-sidebar z-50 flex flex-col shadow-xl"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
            >
              <div className="h-14 flex items-center justify-between px-4 border-b">
                <span className="font-semibold">SignalZero</span>
                <button onClick={close}>
                  <X />
                </button>
              </div>

              <nav className="p-2 space-y-1">
                {items.map(i => (
                  <Link
                    key={i.path}
                    to={i.path}
                    onClick={close}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-md",
                      location.pathname === i.path
                        ? "bg-sidebar-accent"
                        : "hover:bg-sidebar-accent"
                    )}
                  >
                    <i.icon className="h-5 w-5" />
                    {i.label}
                  </Link>
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ================= DESKTOP ================= */}
      <motion.aside
  className="hidden md:flex fixed left-0 top-14 bottom-0 z-[60] bg-sidebar border-r flex-col"

        animate={{ width: expanded ? 220 : 64 }}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
      >
        <nav className="p-2 flex-1 space-y-1">
          {items.map(i => (
            <Link
              key={i.path}
              to={i.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md hover:bg-sidebar-accent",
                location.pathname === i.path && "bg-sidebar-accent"
              )}
            >
              <i.icon className="h-5 w-5" />
              {expanded && i.label}
            </Link>
          ))}
        </nav>

        <button
          onClick={() => setExpanded(!expanded)}
          className="p-2 border-t"
        >
          {expanded ? <ChevronLeft /> : <ChevronRight />}
        </button>
      </motion.aside>
    </>
  );
}
