import { motion } from "framer-motion";
import {
  Bot,
  FolderKanban,
  LayoutDashboard,
  Plus,
  Settings,
  Sparkles,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const navigation = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Projects",
    href: "/dashboard/project",
    icon: FolderKanban,
  },
  {
    label: "AI Agents",
    href: "/dashboard/agents",
    icon: Bot,
  },
];

export default function DashboardSidebar() {
  const location = useLocation();

  return (
    <aside
  className="
    fixed
    left-0
    top-20
    z-40
    hidden
    h-[calc(100vh-5rem)]
    w-64
    border-r
    border-[var(--border)]
    bg-[var(--surface)]
    backdrop-blur-2xl
    lg:flex
    lg:flex-col
  "
>
      {/* Logo */}
      <div className="flex h-20 items-center gap-3 border-b border-[var(--border)] px-6">
        <div
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-xl
            bg-gradient-to-br
            from-indigo-500
            via-purple-500
            to-cyan-400
            text-white
            shadow-[0_0_25px_rgba(99,102,241,0.2)]
          "
        >
          <Sparkles className="h-4 w-4" />
        </div>

        <div>
          <p className="text-sm font-semibold text-[var(--foreground)]">
            Solaraith
          </p>

          <p className="text-[9px] uppercase tracking-[0.16em] text-[var(--muted-foreground)]">
            AI Workspace
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6">
        <p className="mb-3 px-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--subtle-foreground)]">
          Workspace
        </p>

        <div className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            const isActive =
              location.pathname === item.href ||
              (item.href === "/dashboard/project" &&
                location.pathname.startsWith("/dashboard/project"));

            return (
              <Link
                key={item.href}
                to={item.href}
                className={`
                  group
                  relative
                  flex
                  items-center
                  gap-3
                  rounded-xl
                  px-3
                  py-3
                  text-sm
                  font-medium
                  transition-all
                  duration-300
                  ${
                    isActive
                      ? "bg-indigo-500/10 text-indigo-500"
                      : "text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                  }
                `}
              >
                {isActive && (
                  <motion.span
                    layoutId="dashboard-sidebar-active"
                    className="
                      absolute
                      left-0
                      h-6
                      w-0.5
                      rounded-full
                      bg-gradient-to-b
                      from-indigo-500
                      to-cyan-400
                    "
                  />
                )}

                <Icon className="h-4 w-4 shrink-0" />

                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Create Project */}
        <div className="my-6 h-px bg-[var(--border)]" />

        <p className="mb-3 px-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--subtle-foreground)]">
          Project
        </p>

        <Link
          to="/dashboard/new"
          className="
            group
            flex
            items-center
            gap-3
            rounded-xl
            border
            border-indigo-400/15
            bg-indigo-500/[0.06]
            px-3
            py-3
            text-sm
            font-semibold
            text-indigo-500
            transition-all
            duration-300
            hover:-translate-y-0.5
            hover:border-indigo-400/25
            hover:bg-indigo-500/10
          "
        >
          <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />

          <span>New Project</span>
        </Link>
      </nav>

      {/* Bottom */}
      <div className="border-t border-[var(--border)] p-3">
        <Link
          to="/dashboard/settings"
          className="
            flex
            items-center
            gap-3
            rounded-xl
            px-3
            py-3
            text-sm
            font-medium
            text-[var(--muted-foreground)]
            transition-all
            duration-300
            hover:bg-[var(--surface-hover)]
            hover:text-[var(--foreground)]
          "
        >
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </Link>

        <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

            <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-emerald-500">
              System Online
            </span>
          </div>

          <p className="mt-2 text-[9px] leading-4 text-[var(--muted-foreground)]">
            AI infrastructure is operational.
          </p>
        </div>
      </div>
    </aside>
  );
}