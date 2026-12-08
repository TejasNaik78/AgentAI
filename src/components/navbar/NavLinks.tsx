import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";

const links = [
  { label: "Features", href: "/features" },
  { label: "AI Agents", href: "/agents" },
  { label: "Workflow", href: "/workflow" },
  { label: "About", href: "/about" },
  { label: "Documentation", href: "/documentation" },
];

export default function NavLinks() {
  const location = useLocation();

  return (
    <nav
      aria-label="Main navigation"
      className="hidden items-center gap-1 lg:flex"
    >
      {links.map((link) => {
        const isActive = location.pathname === link.href;

        return (
          <Link
            key={link.href}
            to={link.href}
            className="group relative rounded-lg px-3 py-2 text-sm text-white/55 transition-colors duration-300 hover:text-white"
          >
            <span className="relative z-10">{link.label}</span>

            {isActive && (
              <motion.span
                layoutId="navbar-active"
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 30,
                }}
                className="
                  absolute
                  inset-0
                  rounded-lg
                  border
                  border-white/10
                  bg-white/[0.06]
                "
              />
            )}

            <span
              className="
                absolute
                inset-0
                rounded-lg
                bg-white/[0.04]
                opacity-0
                transition-opacity
                duration-300
                group-hover:opacity-100
              "
            />
          </Link>
        );
      })}
    </nav>
  );
}