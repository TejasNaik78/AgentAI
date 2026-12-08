import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Building2,
  Lock,
  TrendingUp,
  Mail,
  Bot,
  GitBranch,
  Sparkles,
  BookOpen,
  HelpCircle,
  FileCode2,
  Send,
  Briefcase,
  Layers3,
  CheckCircle2,
} from "lucide-react";
import Logo from "../navbar/Logo";
import { fastScrollTo } from "../../hooks/useScroll";

/* ─────────────────────────────────────────────
   ANIMATION VARIANTS
───────────────────────────────────────────── */
const ctaVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (custom: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: "easeOut" as const,
      delay: custom * 0.08,
    },
  }),
};

const panelVariants: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.75,
      ease: "easeOut" as const,
      delay: 0.15,
    },
  },
};

const colVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (custom: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut" as const,
      delay: 0.25 + custom * 0.09,
    },
  }),
};

const badgeVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: (custom: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut" as const,
      delay: 0.45 + custom * 0.07,
    },
  }),
};

export default function Footer() {
  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // IntersectionObserver: reset on exit, replay on every re-entry
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.06,
        rootMargin: "-40px 0px -40px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visible = prefersReducedMotion ? true : isVisible;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setTimeout(() => {
      setEmail("");
      setSubscribed(false);
    }, 4000);
  };

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    const id = href.substring(1);
    const target = document.getElementById(id);
    if (target) {
      const navbarOffset = 105;
      const targetTop =
        target.getBoundingClientRect().top + window.scrollY - navbarOffset;
      fastScrollTo(targetTop, 300);
    }
  };

  return (
    <footer
      ref={sectionRef}
      className="relative z-10 border-t border-[var(--border)] bg-[#030611] text-[var(--foreground)] transition-colors duration-300 overflow-hidden"
    >
      {/* Background Engineering Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute inset-0 opacity-25 [background-image:var(--grid-pattern)] [background-size:48px_48px]" />
        <div className="absolute left-1/2 top-1/3 h-[500px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-cyan-500/10 blur-[160px]" />
        <div className="absolute left-1/4 bottom-1/4 h-[350px] w-[500px] rounded-full bg-cyan-500/5 blur-[140px]" />
      </div>

      {/* ==========================================================
          LEVEL 1: CLOSING CTA SECTION
          ========================================================== */}
      <div className="relative px-4 pt-24 pb-16 sm:px-8 sm:pt-32 sm:pb-20 lg:px-12 lg:pt-36 lg:pb-24">
        <div className="mx-auto max-w-4xl text-center">
          {/* Eyebrow */}
          <motion.p
            custom={0}
            variants={ctaVariants}
            initial="hidden"
            animate={visible ? "visible" : "hidden"}
            className="mb-4 text-[10px] font-bold uppercase tracking-[0.26em] text-cyan-400 sm:text-xs"
          >
            BUILD WHAT COMES NEXT
          </motion.p>

          {/* Headline */}
          <motion.h2
            custom={1}
            variants={ctaVariants}
            initial="hidden"
            animate={visible ? "visible" : "hidden"}
            className="text-4xl font-medium leading-[0.98] tracking-[-0.045em] text-white sm:text-6xl lg:text-7xl"
          >
            Let Your{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              AI Engineering Team
            </span>
            <br />
            Take It From Here.
          </motion.h2>

          {/* Description */}
          <motion.p
            custom={2}
            variants={ctaVariants}
            initial="hidden"
            animate={visible ? "visible" : "hidden"}
            className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base sm:leading-7"
          >
            From idea to production, Solaraith coordinates the entire software
            engineering lifecycle.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            custom={3}
            variants={ctaVariants}
            initial="hidden"
            animate={visible ? "visible" : "hidden"}
            className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row"
          >
            <Link
              to="/dashboard/new"
              className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-black shadow-[0_0_30px_rgba(255,255,255,0.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_40px_rgba(255,255,255,0.4)]"
            >
              Launch Workspace
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <a
              href="#agents"
              onClick={(e) => scrollToSection(e, "#agents")}
              className="group inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-7 py-3.5 text-sm font-medium text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-white/[0.08]"
            >
              Explore Agents
              <ChevronRight className="h-4 w-4 text-cyan-400 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </motion.div>
        </div>

        {/* Animated Background Energy Wave Ribbon */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center overflow-hidden opacity-60">
          <motion.svg
            animate={
              prefersReducedMotion
                ? {}
                : {
                    x: ["-5%", "5%", "-5%"],
                    opacity: [0.5, 0.75, 0.5],
                  }
            }
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="h-28 w-[1400px] text-cyan-500/20"
            viewBox="0 0 1400 120"
            fill="none"
          >
            <path
              d="M0,60 C300,120 600,0 900,70 C1100,110 1300,30 1400,60"
              stroke="url(#cta-gradient-1)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <path
              d="M0,80 C350,10 650,100 1000,40 C1200,10 1350,90 1400,70"
              stroke="url(#cta-gradient-2)"
              strokeWidth="1.5"
            />
            <defs>
              <linearGradient id="cta-gradient-1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
                <stop offset="30%" stopColor="#06b6d4" stopOpacity="0.8" />
                <stop offset="70%" stopColor="#8b5cf6" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="cta-gradient-2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0" />
                <stop offset="40%" stopColor="#6366f1" stopOpacity="0.6" />
                <stop offset="80%" stopColor="#06b6d4" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
              </linearGradient>
            </defs>
          </motion.svg>
        </div>
      </div>

      {/* ==========================================================
          LEVEL 2: FOOTER GLASS PANEL CONTAINER
          ========================================================== */}
      <div className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-8 lg:px-12">
        <motion.div
          variants={panelVariants}
          initial="hidden"
          animate={visible ? "visible" : "hidden"}
          className="relative overflow-hidden rounded-[26px] sm:rounded-[30px] border border-indigo-500/20 bg-gradient-to-b from-[#080d1e]/85 via-[#04060f]/95 to-[#020308] p-7 sm:p-10 lg:p-12 shadow-[0_20px_70px_rgba(0,0,0,0.6)] backdrop-blur-2xl"
        >
          {/* Top Glass Shimmer Line */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

          {/* 5-Column Grid */}
          <div className="grid gap-10 lg:grid-cols-[1.3fr_0.9fr_0.9fr_0.9fr_1.4fr] lg:gap-8 xl:gap-10">
            
            {/* ── COLUMN 1: BRAND ── */}
            <motion.div custom={0} variants={colVariants} initial="hidden" animate={visible ? "visible" : "hidden"}>
              <Link to="/" className="inline-block">
                <Logo />
              </Link>

              <p className="mt-5 max-w-xs text-xs sm:text-[13px] leading-relaxed text-white/65">
                Autonomous software engineering with AI agents. Coordinates
                intent, architecture, code, testing, and deployment.
              </p>

              {/* System Status Pill */}
              <div className="mt-6 flex items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[10px] font-mono font-semibold uppercase tracking-[0.16em] text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                  SYSTEM OPERATIONAL
                </span>
              </div>

              {/* Social Icon Buttons */}
              <div className="mt-7 flex items-center gap-2.5">
                {[
                  {
                    icon: (props: React.SVGProps<SVGSVGElement>) => (
                      <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
                        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                      </svg>
                    ),
                    href: "https://github.com",
                    label: "GitHub",
                  },
                  {
                    icon: (props: React.SVGProps<SVGSVGElement>) => (
                      <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
                        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.893.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                      </svg>
                    ),
                    href: "https://discord.gg",
                    label: "Discord",
                  },
                  {
                    icon: (props: React.SVGProps<SVGSVGElement>) => (
                      <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                      </svg>
                    ),
                    href: "https://linkedin.com",
                    label: "LinkedIn",
                  },
                  {
                    icon: (props: React.SVGProps<SVGSVGElement>) => (
                      <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                    ),
                    href: "https://x.com",
                    label: "X",
                  },
                ].map((social, i) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={i}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="group/btn flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/70 transition-all duration-300 hover:scale-105 hover:border-cyan-400/50 hover:bg-cyan-500/10 hover:text-cyan-300 hover:shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                    >
                      <Icon className="h-4 w-4 transition-transform group-hover/btn:scale-110" />
                    </a>
                  );
                })}
              </div>
            </motion.div>

            {/* ── COLUMN 2: PLATFORM ── */}
            <motion.div custom={1} variants={colVariants} initial="hidden" animate={visible ? "visible" : "hidden"}>
              <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                PLATFORM
              </p>
              <ul className="space-y-3 text-xs sm:text-sm">
                {[
                  { label: "Agents", href: "#agents", icon: Bot },
                  { label: "Workflow", href: "#workflow", icon: GitBranch },
                  { label: "Features", href: "#features", icon: Layers3 },
                  { label: "About", href: "#about", icon: Sparkles },
                ].map((link, i) => {
                  const Icon = link.icon;
                  return (
                    <li key={i}>
                      <a
                        href={link.href}
                        onClick={(e) => scrollToSection(e, link.href)}
                        className="group flex items-center justify-between text-white/70 transition-colors duration-200 hover:text-white"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-3.5 w-3.5 text-cyan-400/70 transition-colors group-hover:text-cyan-300" />
                          <span>{link.label}</span>
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 text-white/30 transition-all duration-200 group-hover:translate-x-1 group-hover:text-cyan-400" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.div>

            {/* ── COLUMN 3: RESOURCES ── */}
            <motion.div custom={2} variants={colVariants} initial="hidden" animate={visible ? "visible" : "hidden"}>
              <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                RESOURCES
              </p>
              <ul className="space-y-3 text-xs sm:text-sm">
                {[
                  { label: "Documentation", to: "/documentation", icon: BookOpen },
                  { label: "About", href: "#about", icon: Layers3 },
                  { label: "Contact Support", href: "mailto:hello@solaraith.ai", icon: HelpCircle },
                  { label: "Release Notes", to: "/documentation", icon: FileCode2 },
                ].map((link, i) => {
                  const Icon = link.icon;
                  if (link.to) {
                    return (
                      <li key={i}>
                        <Link
                          to={link.to}
                          className="group flex items-center justify-between text-white/70 transition-colors duration-200 hover:text-white"
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="h-3.5 w-3.5 text-indigo-400/70 transition-colors group-hover:text-indigo-300" />
                            <span>{link.label}</span>
                          </span>
                          <ChevronRight className="h-3.5 w-3.5 text-white/30 transition-all duration-200 group-hover:translate-x-1 group-hover:text-indigo-400" />
                        </Link>
                      </li>
                    );
                  }
                  return (
                    <li key={i}>
                      <a
                        href={link.href}
                        onClick={(e) => link.href && scrollToSection(e, link.href)}
                        className="group flex items-center justify-between text-white/70 transition-colors duration-200 hover:text-white"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-3.5 w-3.5 text-indigo-400/70 transition-colors group-hover:text-indigo-300" />
                          <span>{link.label}</span>
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 text-white/30 transition-all duration-200 group-hover:translate-x-1 group-hover:text-indigo-400" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.div>

            {/* ── COLUMN 4: COMPANY ── */}
            <motion.div custom={3} variants={colVariants} initial="hidden" animate={visible ? "visible" : "hidden"}>
              <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                COMPANY
              </p>
              <ul className="space-y-3 text-xs sm:text-sm">
                {[
                  { label: "About Solaraith", href: "#about", icon: Building2 },
                  { label: "Contact Us", href: "mailto:hello@solaraith.ai", icon: Send },
                  { label: "Careers", href: "mailto:careers@solaraith.ai", icon: Briefcase },
                  {
                    label: "GitHub",
                    href: "https://github.com",
                    icon: (props: React.SVGProps<SVGSVGElement>) => (
                      <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
                        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                      </svg>
                    ),
                    external: true,
                  },
                ].map((link, i) => {
                  const Icon = link.icon;
                  return (
                    <li key={i}>
                      <a
                        href={link.href}
                        target={link.external ? "_blank" : undefined}
                        rel={link.external ? "noopener noreferrer" : undefined}
                        onClick={(e) => !link.external && link.href && scrollToSection(e, link.href)}
                        className="group flex items-center justify-between text-white/70 transition-colors duration-200 hover:text-white"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-3.5 w-3.5 text-purple-400/70 transition-colors group-hover:text-purple-300" />
                          <span>{link.label}</span>
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 text-white/30 transition-all duration-200 group-hover:translate-x-1 group-hover:text-purple-400" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.div>

            {/* ── COLUMN 5: NEWSLETTER CARD ── */}
            <motion.div
              custom={4}
              variants={colVariants}
              initial="hidden"
              animate={visible ? "visible" : "hidden"}
              className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-b from-[#0e142e]/90 via-[#0a0d20]/80 to-[#060814]/90 p-5 shadow-lg backdrop-blur-md"
            >
              {/* Card top edge glow */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent" />

              {/* Icon Badge */}
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-400/30 bg-indigo-500/10 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.2)]">
                <Mail className="h-4 w-4" />
              </div>

              {/* Title & Description */}
              <h4 className="mt-3 text-sm font-bold text-white">Stay in the loop</h4>
              <p className="mt-1 text-xs leading-relaxed text-white/60">
                Get updates on new features, agents, and engineering insights.
              </p>

              {/* Form */}
              <form onSubmit={handleSubscribe} className="mt-4 space-y-2.5">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder-white/40 shadow-inner outline-none transition-all duration-300 focus:border-cyan-400/60 focus:bg-black/60 focus:ring-1 focus:ring-cyan-400/40"
                />

                <button
                  type="submit"
                  className="group relative flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(99,102,241,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_30px_rgba(99,102,241,0.55)] active:translate-y-0"
                >
                  {subscribed ? (
                    <span className="flex items-center gap-1.5 text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Subscribed!
                    </span>
                  ) : (
                    <>
                      <span>Subscribe</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              </form>
            </motion.div>

          </div>

          {/* ==========================================================
              FOOTER BOTTOM BAR: COPYRIGHT & TRUST BADGES
              ========================================================== */}
          <div className="mt-10 border-t border-white/[0.08] pt-7 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Left Copyright */}
            <p className="font-mono text-[11px] text-white/40">
              © {new Date().getFullYear()} Solaraith AI. All rights reserved.
            </p>

            {/* Right Trust Badges */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              {[
                { label: "SOC 2 Compliant", icon: ShieldCheck, color: "text-cyan-400", border: "border-cyan-500/20 bg-cyan-500/5" },
                { label: "Enterprise Grade", icon: Building2, color: "text-indigo-400", border: "border-indigo-500/20 bg-indigo-500/5" },
                { label: "Encrypted by Default", icon: Lock, color: "text-purple-400", border: "border-purple-500/20 bg-purple-500/5" },
                { label: "Built for Scale", icon: TrendingUp, color: "text-cyan-400", border: "border-cyan-500/20 bg-cyan-500/5" },
              ].map((badge, i) => {
                const Icon = badge.icon;
                return (
                  <motion.div
                    key={i}
                    custom={i}
                    variants={badgeVariants}
                    initial="hidden"
                    animate={visible ? "visible" : "hidden"}
                    className={`flex items-center gap-2 rounded-xl border ${badge.border} px-3 py-1.5 shadow-sm transition-all duration-300 hover:border-white/20`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${badge.color}`} />
                    <span className="font-mono text-[10px] font-semibold tracking-wide text-white/80">
                      {badge.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </div>

        </motion.div>
      </div>
    </footer>
  );
}
