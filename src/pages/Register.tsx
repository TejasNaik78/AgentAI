import { motion } from "framer-motion";
import {
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthBackground from "../components/auth/AuthBackground";
import Logo from "../components/navbar/Logo";
import { register } from "../services/authService";

export default function Register() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = {
      fullName: fullName.trim() ? "" : "Full name is required.",
      email: "",
      password: "",
      confirmPassword: "",
    };

    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    setServerError("");

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    try {
      setLoading(true);

      await register({
        username: fullName.trim(),
        email: email.trim(),
        password,
      });

      navigate("/dashboard");
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        "Unable to create your account. Please try again.";

      setServerError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--background)] px-5 py-10 text-[var(--foreground)] sm:px-6">
      <AuthBackground />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55 }}
        className="relative z-10 w-full max-w-[460px] rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_30px_100px_var(--shadow)] backdrop-blur-2xl sm:p-9"
      >
        <Link
          to="/"
          aria-label="Go to Solaraith home"
          className="mb-8 inline-flex rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60"
        >
          <Logo />
        </Link>

        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/15 bg-indigo-500/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-500">
            <Sparkles className="h-3 w-3" />
            Create Your Workspace
          </div>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Create your account.
          </h1>

          <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
            Start building with your AI engineering workspace.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <Field
            id="full-name"
            label="Full Name"
            placeholder="Rohit Sukale"
            value={fullName}
            onChange={setFullName}
            icon={<User className="h-4 w-4" />}
            error={errors.fullName}
          />

          <Field
            id="register-email"
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={setEmail}
            icon={<Mail className="h-4 w-4" />}
            error={errors.email}
          />

          <PasswordField
            id="register-password"
            label="Password"
            placeholder="Create a password"
            value={password}
            onChange={setPassword}
            visible={showPassword}
            onToggle={() => setShowPassword((current) => !current)}
            error={errors.password}
          />

          <PasswordField
            id="confirm-password"
            label="Confirm Password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            visible={showConfirmPassword}
            onToggle={() =>
              setShowConfirmPassword((current) => !current)
            }
            error={errors.confirmPassword}
          />

          {serverError && (
            <div className="rounded-xl border border-red-400/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">
              {serverError}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="group mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(99,102,241,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_40px_rgba(99,102,241,0.32)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Check className="h-4 w-4" />
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[var(--muted-foreground)]">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-indigo-500 hover:text-indigo-400"
          >
            Sign In
          </Link>
        </p>
      </motion.div>
    </main>
  );
}

function Field({
  id,
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  icon,
  error,
}: {
  id: string;
  label: string;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  icon: React.ReactNode;
  error: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-medium text-[var(--foreground-secondary)]"
      >
        {label}
      </label>

      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]">
          {icon}
        </span>

        <input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-4 pl-11 text-sm text-[var(--foreground)] outline-none transition-all placeholder:text-[var(--subtle-foreground)] focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/10"
        />
      </div>

      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  );
}

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  visible,
  onToggle,
  error,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  error: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-medium text-[var(--foreground-secondary)]"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />

        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-4 pl-11 pr-11 text-sm text-[var(--foreground)] outline-none transition-all placeholder:text-[var(--subtle-foreground)] focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/10"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={
            visible
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>

      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  );
}
