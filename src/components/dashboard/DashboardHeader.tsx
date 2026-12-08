import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import MobileDashboardMenu from "./MobileDashboardMenu";
import ThemeToggle from "../navbar/ThemeToggle";
import {
  Bell,
  ChevronDown,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function DashboardHeader() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <motion.header
      initial={{ opacity: 0, y: -15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="
        sticky
        top-0
        z-30
        border-b
        border-[var(--border)]
        bg-[var(--background)]/80
        backdrop-blur-2xl
      "
    >
      <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6">

        {/* Left */}
        <div className="flex min-w-0 items-center gap-3">

          {/* Mobile Menu */}
          <MobileDashboardMenu />

          <Link
            to="/"
            aria-label="Go to Solaraith home"
            className="flex min-w-0 items-center gap-3"
          >
            {/* Workspace Icon */}
            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-indigo-400/20
                bg-indigo-500/10
                text-indigo-500
              "
            >
              <Sparkles className="h-4 w-4" />
            </div>

            {/* Workspace Name */}
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--muted-foreground)]">
                Workspace
              </p>

              <h1 className="truncate text-sm font-semibold text-[var(--foreground)]">
                Solaraith AI
              </h1>
            </div>
          </Link>
        </div>

        {/* Search */}
        <div className="hidden max-w-md flex-1 md:block">
          <div
            className="
              flex
              h-10
              items-center
              gap-2
              rounded-xl
              border
              border-[var(--border)]
              bg-[var(--surface)]
              px-3
              text-[var(--muted-foreground)]
              transition-all
              duration-300
              focus-within:border-indigo-400/30
              focus-within:bg-[var(--surface-hover)]
            "
          >
            <Search className="h-4 w-4 shrink-0" />

            <input
              type="text"
              placeholder="Search projects, agents..."
              className="
                w-full
                bg-transparent
                text-xs
                text-[var(--foreground)]
                outline-none
                placeholder:text-[var(--muted-foreground)]
              "
            />

            <span
              className="
                hidden
                rounded-md
                border
                border-[var(--border)]
                bg-[var(--surface-hover)]
                px-1.5
                py-0.5
                text-[9px]
                sm:inline-block
              "
            >
              ⌘K
            </span>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">

          <div className="hidden sm:flex items-center gap-3">
            <ThemeToggle />

            {/* New Project */}
            <Link
              to="/dashboard/new"
              className="
                group
                inline-flex
                items-center
                gap-2
                rounded-xl
                bg-gradient-to-r
                from-indigo-500
                via-purple-500
                to-blue-500
                px-4
                py-2.5
                text-xs
                font-semibold
                text-white
                shadow-[0_0_25px_rgba(99,102,241,0.15)]
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:shadow-[0_0_35px_rgba(99,102,241,0.3)]
              "
            >
              <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
              New Project
            </Link>
          </div>

          {/* Notifications */}
          <div ref={notificationRef} className="relative">
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              type="button"
              aria-label="Notifications"
              className="
                relative
                flex
                h-[58px]
                w-[58px]
                items-center
                justify-center
                rounded-2xl
                border
                border-[var(--border)]
                bg-[var(--surface)]
                text-[var(--muted-foreground)]
                transition-all
                duration-300
                hover:border-indigo-500/20
                hover:bg-[var(--surface-hover)]
                hover:text-[var(--foreground)]
                hover:shadow-[0_0_15px_rgba(99,102,241,0.06)]
                cursor-pointer
              "
            >
              <div className="relative">
                <Bell className="h-5.5 w-5.5 text-[var(--muted-foreground)]" />
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#00e5ff] shadow-[0_0_8px_#00e5ff]" />
              </div>
            </button>

            {/* Notifications Dropdown */}
            <AnimatePresence>
              {isNotificationsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="
                    absolute
                    right-0
                    top-[68px]
                    w-80
                    overflow-hidden
                    rounded-2xl
                    border
                    border-indigo-500/20
                    bg-[var(--surface-solid)]
                    p-4
                    shadow-2xl
                    backdrop-blur-xl
                    z-50
                  "
                >
                  <div className="border-b border-white/5 pb-2.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#9AA3B5]">
                      Notifications
                    </h4>
                  </div>
                  <div className="mt-3 space-y-3">
                    {[
                      {
                        title: "Backend Agent compiled successfully",
                        time: "2 min ago",
                        desc: "Auth routers and models compiled with 0 issues.",
                        type: "success",
                      },
                      {
                        title: "Security scan passed",
                        time: "8 min ago",
                        desc: "Dependency check passed. 0 risks found.",
                        type: "success",
                      },
                      {
                        title: "Database migration applied",
                        time: "15 min ago",
                        desc: "Schema updated on production database replica.",
                        type: "info",
                      },
                    ].map((n, i) => (
                      <div
                        key={i}
                        className="text-xs border-b border-white/[0.02] pb-2 last:border-0 last:pb-0"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[var(--foreground)] truncate max-w-[180px]">
                            {n.title}
                          </span>
                          <span className="text-[9px] text-[var(--muted-foreground)] shrink-0">
                            {n.time}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--muted-foreground)] leading-4">
                          {n.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              type="button"
              className="
                flex
                h-[66px]
                w-[66px]
                sm:w-[200px]
                items-center
                justify-center
                sm:justify-between
                rounded-2xl
                border
                border-[var(--border)]
                bg-[var(--surface)]
                p-3
                sm:px-3.5
                sm:py-3
                transition-all
                duration-300
                hover:border-indigo-500/20
                hover:bg-[var(--surface-hover)]
                hover:shadow-[0_0_15px_rgba(99,102,241,0.06)]
                cursor-pointer
                text-left
              "
            >
              <div className="flex items-center gap-3">
                {/* Avatar square */}
                <div
                  className="
                    flex
                    h-[42px]
                    w-[42px]
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    bg-gradient-to-br
                    from-[#8B5CF6]
                    to-[#A78BFA]
                    text-base
                    font-bold
                    text-white
                    shadow-[0_2px_10px_rgba(139,92,246,0.2)]
                  "
                >
                  R
                </div>

                <div className="hidden sm:flex flex-col">
                  <span className="text-sm font-semibold text-[var(--foreground)] leading-5">
                    Rohit
                  </span>
                  <span className="text-[11px] text-[var(--muted-foreground)] font-medium leading-4">
                    Developer
                  </span>
                </div>
              </div>

              <ChevronDown className="hidden sm:block h-4 w-4 text-[var(--muted-foreground)] shrink-0" />
            </button>

            {/* Profile Dropdown */}
            <AnimatePresence>
              {isProfileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="
                    absolute
                    right-0
                    top-[76px]
                    w-[290px]
                    overflow-hidden
                    rounded-[20px]
                    border
                    border-indigo-500/15
                    bg-[var(--surface-solid)]
                    p-3
                    shadow-2xl
                    backdrop-blur-xl
                    z-50
                    flex
                    flex-col
                    gap-1
                  "
                >
                  {[
                    { label: "Profile", href: "#profile", isActive: true },
                    { label: "Account Settings", href: "/dashboard/settings" },
                    { label: "Sign Out", href: "/", isDestructive: true },
                  ].map((item) => {
                    const isLink = item.href.startsWith("/") && !item.href.startsWith("#");
                    const classes = `
                      block
                      w-full
                      rounded-xl
                      px-[18px]
                      py-3.5
                      text-left
                      text-[13px]
                      font-semibold
                      transition-all
                      duration-200
                      cursor-pointer
                      ${
                        item.isDestructive
                          ? "text-[#fb7185] hover:bg-rose-500/10"
                          : item.isActive
                            ? "bg-[var(--surface-hover)] text-[var(--foreground)] hover:opacity-90"
                            : "text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                      }
                    `;


                    if (isLink) {
                      return (
                        <Link
                          key={item.label}
                          to={item.href}
                          onClick={() => setIsProfileOpen(false)}
                          className={classes}
                        >
                          {item.label}
                        </Link>
                      );
                    }

                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          if (item.href.startsWith("#")) {
                            window.location.hash = item.href;
                          }
                        }}
                        className={classes}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.header>
  );
}