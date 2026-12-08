import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { fastScrollTo } from "../../hooks/useScroll";

const links = [
  { label: "Workflow", href: "#workflow" },
  { label: "Agents", href: "#agents" },
  { label: "Features", href: "#features" },
  { label: "About", href: "#about" },
  { label: "Documentation", href: "/documentation" },
];

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const closeMenu = () => {
    setOpen(false);
  };

  const handleSectionNavigation = (
    event: React.MouseEvent<HTMLButtonElement>,
    href: string
  ) => {
    event.preventDefault();

    const id = href.substring(1);

    closeMenu();

    // Already on landing page
    if (location.pathname === "/") {
      const target = document.getElementById(id);

      if (!target) return;

      const navbarOffset = 105;

      const targetTop =
        target.getBoundingClientRect().top +
        window.scrollY -
        navbarOffset;

      fastScrollTo(targetTop, 300);

      window.history.replaceState(null, "", `#${id}`);

      return;
    }

    // Navigate to landing page first
    navigate(`/#${id}`);
  };

  return (
    <>
      {/* Menu Button */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={
          open ? "Close navigation menu" : "Open navigation menu"
        }
        aria-expanded={open}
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
          text-[var(--muted-foreground)]
          backdrop-blur-xl
          transition-all
          duration-300
          hover:border-[var(--border-strong)]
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
              aria-label="Close navigation menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMenu}
              className="
                fixed
                inset-0
                z-40
                bg-black/20
                backdrop-blur-sm
                dark:bg-black/50
                lg:hidden
              "
            />

            {/* Mobile Navigation */}
            <motion.div
              initial={{
                opacity: 0,
                y: -12,
                scale: 0.98,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: -12,
                scale: 0.98,
              }}
              transition={{
                type: "spring",
                stiffness: 350,
                damping: 28,
              }}
              className="
                absolute
                left-4
                right-4
                top-[calc(100%+0.75rem)]
                z-50
                overflow-hidden
                rounded-2xl
                border
                border-[var(--border)]
                bg-[var(--surface)]
                p-2
                shadow-[0_25px_80px_var(--shadow)]
                backdrop-blur-2xl
                lg:hidden
              "
            >
              {/* Glass Highlight */}
              <div
                className="
                  pointer-events-none
                  absolute
                  inset-x-0
                  top-0
                  h-px
                  bg-gradient-to-r
                  from-transparent
                  via-indigo-400/30
                  to-transparent
                "
              />

              <nav className="relative flex flex-col gap-1">
                {links.map((link, index) => {
                  const isSectionLink = link.href.startsWith("#");
                  const isActive =
                    !isSectionLink &&
                    location.pathname === link.href;

                  if (isSectionLink) {
                    return (
                      <motion.div
                        key={link.href}
                        initial={{
                          opacity: 0,
                          x: -12,
                        }}
                        animate={{
                          opacity: 1,
                          x: 0,
                        }}
                        transition={{
                          delay: index * 0.04,
                          duration: 0.25,
                        }}
                      >
                        <button
                          type="button"
                          onClick={(event) =>
                            handleSectionNavigation(
                              event,
                              link.href
                            )
                          }
                          className="
                            block
                            w-full
                            rounded-xl
                            px-4
                            py-3
                            text-left
                            text-sm
                            font-medium
                            text-[var(--muted-foreground)]
                            transition-all
                            duration-300
                            hover:bg-[var(--surface-hover)]
                            hover:text-[var(--foreground)]
                          "
                        >
                          {link.label}
                        </button>
                      </motion.div>
                    );
                  }

                  return (
                    <motion.div
                      key={link.href}
                      initial={{
                        opacity: 0,
                        x: -12,
                      }}
                      animate={{
                        opacity: 1,
                        x: 0,
                      }}
                      transition={{
                        delay: index * 0.04,
                        duration: 0.25,
                      }}
                    >
                      <Link
                        to={link.href}
                        onClick={closeMenu}
                        className={`
                          block
                          rounded-xl
                          px-4
                          py-3
                          text-sm
                          font-medium
                          transition-all
                          duration-300
                          ${
                            isActive
                              ? "border border-[var(--border)] bg-[var(--surface-hover)] text-[var(--foreground)]"
                              : "text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                          }
                        `}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  );
                })}

                {/* Divider */}
                <div className="my-2 h-px bg-[var(--border)]" />

                {/* Sign In */}
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="
                    rounded-xl
                    px-4
                    py-3
                    text-sm
                    font-medium
                    text-[var(--muted-foreground)]
                    transition-colors
                    hover:bg-[var(--surface-hover)]
                    hover:text-[var(--foreground)]
                  "
                >
                  Sign In
                </Link>

                {/* Launch Workspace */}
                <Link
                  to="/dashboard"
                  onClick={closeMenu}
                  className="
                    rounded-xl
                    bg-gradient-to-r
                    from-indigo-500
                    via-purple-500
                    to-blue-500
                    px-4
                    py-3
                    text-center
                    text-sm
                    font-semibold
                    text-white
                    shadow-lg
                    shadow-indigo-500/20
                    transition-all
                    hover:-translate-y-0.5
                    hover:shadow-indigo-500/30
                  "
                >
                  Launch Workspace
                </Link>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}