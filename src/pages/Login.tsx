import { motion } from "framer-motion";
import { Eye, EyeOff, LockKeyhole, Mail, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import Logo from "../components/navbar/Logo";
import AuthBackground from "../components/auth/AuthBackground";
import { login } from "../services/authService";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = {
      email: "",
      password: "",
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

    setErrors(nextErrors);
    setServerError("");

    if (nextErrors.email || nextErrors.password) {
      return;
    }

    try {
      setLoading(true);

      await login({
        usernameOrEmail: email.trim(),
        password,
      });

      navigate("/dashboard");
    } catch (error: any) {
      const response = error?.response;
      const data = response?.data;
      const validationErrors = data?.validationErrors as Record<string, string> | undefined;
      const validationMessage = validationErrors ? Object.values(validationErrors)[0] : undefined;
      const serverMessage = typeof data === "string" ? data : data?.message;
      const message = response?.status === 401
        ? "Invalid email or password. Check your credentials and try again."
        : validationMessage || serverMessage
          || (response?.status
            ? `Sign-in request failed (HTTP ${response.status}). Check the backend log for details.`
            : error?.request
              ? "Unable to reach the Solaraith server. Check that the backend is running and try again."
              : error?.message || "Unable to sign in right now. Please try again.");

      setServerError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--background)] px-5 py-10 text-[var(--foreground)] sm:px-6">
      <AuthBackground />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-[460px] rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_30px_100px_var(--shadow)] backdrop-blur-2xl sm:p-9"
      >
        <Link
          to="/"
          aria-label="Go to Solaraith home"
          className="mb-9 inline-flex rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60"
        >
          <Logo />
        </Link>

        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/15 bg-indigo-500/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-500">
            <Sparkles className="h-3 w-3" />
            Welcome Back
          </div>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Welcome back.
          </h1>

          <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
            Sign in to continue to your Solaraith AI workspace.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-xs font-medium text-[var(--foreground-secondary)]"
            >
              Email address
            </label>

            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />

              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-4 pl-11 text-sm text-[var(--foreground)] outline-none transition-all placeholder:text-[var(--subtle-foreground)] focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/10"
              />
            </div>

            {errors.email && (
              <p id="email-error" className="mt-2 text-xs text-red-400">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-xs font-medium text-[var(--foreground-secondary)]"
            >
              Password
            </label>

            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "password-error" : undefined
                }
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-4 pl-11 pr-11 text-sm text-[var(--foreground)] outline-none transition-all placeholder:text-[var(--subtle-foreground)] focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/10"
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {errors.password && (
              <p id="password-error" className="mt-2 text-xs text-red-400">
                {errors.password}
              </p>
            )}
          </div>

          {serverError && (
            <div className="rounded-xl border border-red-400/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">
              {serverError}
            </div>
          )}

          <div className="flex justify-end">
            <span className="text-xs font-medium text-indigo-500">
              Forgot password?
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(99,102,241,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_40px_rgba(99,102,241,0.32)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="my-7 flex items-center gap-3">
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--subtle-foreground)]">
            Workspace access
          </span>
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>

        <p className="text-center text-sm text-[var(--muted-foreground)]">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-indigo-500 hover:text-indigo-400"
          >
            Create account
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
