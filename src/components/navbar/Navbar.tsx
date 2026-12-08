import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import ThemeToggle from "./ThemeToggle";
import { fastScrollTo } from "../../hooks/useScroll";

const navItems = [
  {
    label: "Workflow",
    href: "#workflow",
  },
  {
    label: "Agents",
    href: "#agents",
  },
  {
    label: "Features",
    href: "#features",
  },
  {
    label: "About",
    href: "#about",
  },
  {
    label: "Documentation",
    href: "/documentation",
  },
];

/** Section IDs observed for active-state highlighting */
const SECTION_IDS = ["features", "agents", "workflow", "about"];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Track which section is currently in view for active-state highlighting
  useEffect(() => {
    if (location.pathname !== "/") {
      setActiveSection(null);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-80px 0px -40% 0px", threshold: 0 }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  const handleSectionNavigation = (
    event: React.MouseEvent<HTMLButtonElement>,
    href: string
  ) => {
    event.preventDefault();

    const id = href.substring(1);

    // Already on the landing page
    if (location.pathname === "/") {
      const target = document.getElementById(id);

      if (!target) return;

      const navbarOffset = 105;

      const targetTop =
        target.getBoundingClientRect().top +
        window.scrollY -
        navbarOffset;

      fastScrollTo(targetTop, 300);

      // Update hash without triggering another navigation.
      window.history.replaceState(null, "", `#${id}`);

      return;
    }

    // Coming from About / Documentation / Dashboard.
    // Navigate to the landing page with the target section.
    navigate(`/#${id}`);
  };

  const handleLogoClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (location.pathname === "/") {
      event.preventDefault();
      fastScrollTo(0, 300);
      // Clear hash in browser history smoothly
      window.history.pushState(null, "", "/");
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-8">
      <motion.nav
        initial={{
          opacity: 0,
          y: -20,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.5,
          ease: "easeOut",
        }}
        className={`
          relative
          mx-auto
          flex
          h-16
          max-w-7xl
          items-center
          justify-between
          rounded-2xl
          border
          border-white/10
          ${isScrolled ? "bg-[#070b18]/90 shadow-[0_12px_50px_rgba(0,0,0,0.5)]" : "bg-[#070b18]/70 shadow-[0_8px_32px_rgba(0,0,0,0.3)]"}
          px-3
          backdrop-blur-2xl
          sm:px-4
        `}
      >
        {/* Top Glass Reflection */}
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

        {/* Logo */}
        <Link
          to="/#hero"
          onClick={handleLogoClick}
          aria-label="Solaraith home"
          className="relative z-10 shrink-0 cursor-pointer"
        >
          <Logo />
        </Link>

        {/* Desktop Navigation */}
        <nav className="relative z-10 hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const isSectionLink = item.href.startsWith("#");
            const sectionId = isSectionLink ? item.href.substring(1) : null;
            const isSectionActive =
              location.pathname === "/" && sectionId === activeSection;

            if (isSectionLink) {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={(event) =>
                    handleSectionNavigation(event, item.href)
                  }
                  className={`
                    rounded-lg
                    px-3
                    py-2
                    text-sm
                    font-medium
                    transition-all
                    duration-300
                    ${
                      isSectionActive
                        ? "bg-white/[0.08] text-white border border-cyan-400/30 shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                        : "text-[#9AA3B5] hover:bg-white/[0.06] hover:text-white"
                    }
                  `}
                >
                  {item.label}
                  {isSectionActive && (
                    <span className="mx-auto mt-0.5 block h-0.5 w-2 rounded-full bg-[#06b6d4] shadow-[0_0_6px_#06b6d4]" />
                  )}
                </button>
              );
            }

            return (
              <Link
                key={item.label}
                to={item.href}
                className="
                  rounded-lg
                  px-3
                  py-2
                  text-sm
                  font-medium
                  text-[#9AA3B5]
                  transition-all
                  duration-300
                  hover:bg-white/[0.06]
                  hover:text-white
                "
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="relative z-10 flex items-center gap-2">
          {/* Theme Toggle */}
          {location.pathname !== "/" && <ThemeToggle />}

          {/* Sign In */}
          <Link
            to="/login"
            className="
              hidden
              rounded-xl
              px-3
              py-2
              text-sm
              font-medium
              text-[#9AA3B5]
              transition-all
              duration-300
              hover:text-white
              sm:inline-flex
            "
          >
            Sign In
          </Link>

          {/* Launch Workspace */}
          <Link
            to="/dashboard"
            className="
              group
              relative
              hidden
              items-center
              gap-1.5
              overflow-hidden
              rounded-xl
              border
              border-indigo-400/25
              bg-gradient-to-r
              from-indigo-500
              via-purple-500
              to-blue-500
              px-4
              py-2.5
              text-sm
              font-semibold
              text-white
              shadow-[0_0_25px_rgba(99,102,241,0.25)]
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:shadow-[0_0_35px_rgba(99,102,241,0.4)]
              sm:inline-flex
            "
          >
            {/* Button Shine */}
            <span
              className="
                pointer-events-none
                absolute
                inset-0
                -translate-x-full
                bg-gradient-to-r
                from-transparent
                via-white/15
                to-transparent
                transition-transform
                duration-700
                group-hover:translate-x-full
              "
            />

            <span className="relative z-10">
              Launch Workspace
            </span>

            <ArrowUpRight
              className="
                relative
                z-10
                h-4
                w-4
                transition-transform
                duration-300
                group-hover:-translate-y-0.5
                group-hover:translate-x-0.5
              "
            />
          </Link>

          {/* Mobile Menu */}
          <MobileMenu />
        </div>
      </motion.nav>
    </header>
  );
}