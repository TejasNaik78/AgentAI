import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  FolderKanban,
  LayoutDashboard,
  Menu,
  Plus,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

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

export default function MobileDashboardMenu() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const closeMenu = () => setOpen(false);

  return (
    <>
      {/* Menu Button */}
      <button
        type="button"
        aria-label={open ? "Close dashboard menu" : "Open dashboard menu"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-xl
          border
          border-[var(--border)]
          bg-[var(--surface)]
          text-[var(--foreground-secondary)]
          backdrop-blur-xl
          transition-all
          duration-300
          hover:bg-[var(--surface-hover)]
          hover:text-[var(--foreground)]
          lg:hidden
        "
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <Menu className="h-5 w-5" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.button
              type="button"
              aria-label="Close dashboard menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMenu}
              className="
                fixed
                inset-0
                z-40
                bg-black/40
                backdrop-blur-sm
                lg:hidden
              "
            />

            {/* Mobile Drawer */}
            <motion.aside
              initial={{
                opacity: 0,
                x: -25,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              exit={{
                opacity: 0,
                x: -25,
              }}
              transition={{
                type: "spring",
                stiffness: 350,
                damping: 30,
              }}
              className="
                fixed
                bottom-0
                left-0
                top-0
                z-50
                flex
                w-[280px]
                flex-col
                border-r
                border-[var(--border)]
                bg-[var(--background)]
                shadow-[20px_0_70px_var(--shadow)]
                lg:hidden
              "
            >
              {/* Header */}
              <div
                className="
                  flex
                  h-16
                  items-center
                  justify-between
                  border-b
                  border-[var(--border)]
                  px-4
                "
              >
                <div className="flex items-center gap-3">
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
                      shadow-[0_0_20px_rgba(99,102,241,0.2)]
                    "
                  >
                    <Sparkles className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      Solaraith
                    </p>

                    <p className="text-[9px] uppercase tracking-[0.15em] text-[var(--muted-foreground)]">
                      AI Workspace
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close dashboard menu"
                  onClick={closeMenu}
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-[var(--border)]
                    bg-[var(--surface)]
                    text-[var(--muted-foreground)]
                    transition-all
                    duration-300
                    hover:bg-[var(--surface-hover)]
                    hover:text-[var(--foreground)]
                  "
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Navigation */}
              <nav className="flex-1 overflow-y-auto p-4">
                <p className="mb-3 px-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--subtle-foreground)]">
                  Workspace
                </p>

                <div className="space-y-1">
                  {navigation.map((item, index) => {
                    const Icon = item.icon;

                    const isActive =
                      location.pathname === item.href;

                    return (
                      <motion.div
                        key={item.href}
                        initial={{
                          opacity: 0,
                          x: -12,
                        }}
                        animate={{
                          opacity: 1,
                          x: 0,
                        }}
                        transition={{
                          delay: index * 0.05,
                          duration: 0.25,
                        }}
                      >
                        <Link
                          to={item.href}
                          onClick={closeMenu}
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
                              layoutId="mobile-dashboard-active"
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

                          <Icon className="h-4 w-4" />

                          {item.label}
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Project */}
                <div className="my-6 h-px bg-[var(--border)]" />

                <p className="mb-3 px-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--subtle-foreground)]">
                  Project
                </p>

                <Link
                  to="/dashboard/new"
                  onClick={closeMenu}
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
                  New Project
                </Link>

                {/* Settings */}
                <Link
                  to="/dashboard/settings"
                  onClick={closeMenu}
                  className="
                    mt-2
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
                  Settings
                </Link>
              </nav>

              {/* System Status */}
              <div className="border-t border-[var(--border)] p-4">
                <div
                  className="
                    rounded-xl
                    border
                    border-[var(--border)]
                    bg-[var(--surface-hover)]
                    p-3
                  "
                >
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

                    <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-emerald-500">
                      System Online
                    </span>
                  </div>

                  <p className="mt-2 text-[9px] leading-4 text-[var(--muted-foreground)]">
                    AI engineering infrastructure is operational.
                  </p>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}