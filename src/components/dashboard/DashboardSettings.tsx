import { motion } from "framer-motion";
import {
  Bell,
  Check,
  ChevronRight,
  Globe,
  Lock,
  Palette,
  Save,
  Shield,
  User,
} from "lucide-react";
import { useState } from "react";

export default function DashboardSettings() {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);

    window.setTimeout(() => {
      setSaved(false);
    }, 2000);
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:py-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <div
            className="
              mb-3
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-indigo-400/15
              bg-indigo-500/[0.06]
              px-3
              py-1.5
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.16em]
              text-indigo-500
            "
          >
            <Palette className="h-3.5 w-3.5" />
            Workspace Settings
          </div>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Settings
          </h1>

          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Manage your workspace, account, security, and preferences.
          </p>
        </motion.div>

        {/* Settings Layout */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">

          {/* Navigation */}
          <motion.nav
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="h-fit rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 backdrop-blur-xl"
          >
            <SettingsNav
              icon={User}
              label="Profile"
              active
            />

            <SettingsNav
              icon={Bell}
              label="Notifications"
            />

            <SettingsNav
              icon={Shield}
              label="Security"
            />

            <SettingsNav
              icon={Globe}
              label="Preferences"
            />

            <SettingsNav
              icon={Lock}
              label="Privacy"
            />
          </motion.nav>

          {/* Content */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.15,
            }}
            className="
              rounded-3xl
              border
              border-[var(--border)]
              bg-[var(--surface)]
              p-5
              shadow-[0_20px_70px_var(--shadow)]
              backdrop-blur-2xl
              sm:p-7
            "
          >
            {/* Profile */}
            <div>
              <div className="flex items-center gap-3">
                <div
                  className="
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-xl
                    bg-indigo-500/10
                    text-indigo-500
                  "
                >
                  <User className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-base font-semibold">
                    Profile Information
                  </h2>

                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    Update your personal workspace information.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <InputField
                  label="Full Name"
                  defaultValue="Rohit"
                />

                <InputField
                  label="Role"
                  defaultValue="Developer"
                />

                <InputField
                  label="Email"
                  defaultValue="rohit@example.com"
                  type="email"
                />

                <InputField
                  label="Workspace"
                  defaultValue="Solaraith AI"
                />
              </div>
            </div>

            {/* Divider */}
            <div className="my-8 h-px bg-[var(--border)]" />

            {/* Preferences */}
            <div>
              <div className="flex items-center gap-3">
                <div
                  className="
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-xl
                    bg-purple-500/10
                    text-purple-500
                  "
                >
                  <Bell className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-base font-semibold">
                    Notifications
                  </h2>

                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    Control how Solaraith keeps you informed.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <ToggleRow
                  title="Agent completion"
                  description="Notify when an AI agent finishes its task."
                  enabled
                />

                <ToggleRow
                  title="Build failures"
                  description="Receive alerts when a project build fails."
                  enabled
                />

                <ToggleRow
                  title="Deployment updates"
                  description="Receive updates about deployment activity."
                  enabled={false}
                />
              </div>
            </div>

            {/* Divider */}
            <div className="my-8 h-px bg-[var(--border)]" />

            {/* Security */}
            <div>
              <div className="flex items-center gap-3">
                <div
                  className="
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-xl
                    bg-cyan-500/10
                    text-cyan-500
                  "
                >
                  <Shield className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-base font-semibold">
                    Security
                  </h2>

                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    Manage your workspace security preferences.
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium">
                      Two-factor authentication
                    </p>

                    <p className="mt-1 text-[10px] text-[var(--muted-foreground)]">
                      Add an additional layer of protection to your account.
                    </p>
                  </div>

                  <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[9px] font-semibold text-emerald-500">
                    Enabled
                  </span>
                </div>
              </div>
            </div>

            {/* Save */}
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={handleSave}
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
                  px-5
                  py-3
                  text-xs
                  font-semibold
                  text-white
                  shadow-[0_0_25px_rgba(99,102,241,0.18)]
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:shadow-[0_0_35px_rgba(99,102,241,0.3)]
                "
              >
                {saved ? (
                  <>
                    <Check className="h-4 w-4" />
                    Saved
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </motion.section>
        </div>
      </div>
    </main>
  );
}

/* -------------------------------- */
/* Settings Navigation              */
/* -------------------------------- */

function SettingsNav({
  icon: Icon,
  label,
  active = false,
}: {
  icon: typeof User;
  label: string;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      className={`
        flex
        w-full
        items-center
        justify-between
        rounded-xl
        px-3
        py-2.5
        text-xs
        font-medium
        transition-all
        duration-300
        ${
          active
            ? "bg-indigo-500/10 text-indigo-500"
            : "text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
        }
      `}
    >
      <span className="flex items-center gap-3">
        <Icon className="h-4 w-4" />
        {label}
      </span>

      <ChevronRight className="h-3.5 w-3.5" />
    </button>
  );
}

/* -------------------------------- */
/* Input                            */
/* -------------------------------- */

function InputField({
  label,
  defaultValue,
  type = "text",
}: {
  label: string;
  defaultValue: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
        {label}
      </span>

      <input
        type={type}
        defaultValue={defaultValue}
        className="
          h-11
          w-full
          rounded-xl
          border
          border-[var(--border)]
          bg-[var(--surface-hover)]
          px-3
          text-xs
          text-[var(--foreground)]
          outline-none
          transition-all
          duration-300
          placeholder:text-[var(--subtle-foreground)]
          focus:border-indigo-400/30
          focus:ring-2
          focus:ring-indigo-500/10
        "
      />
    </label>
  );
}

/* -------------------------------- */
/* Toggle                           */
/* -------------------------------- */

function ToggleRow({
  title,
  description,
  enabled,
}: {
  title: string;
  description: string;
  enabled: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
      <div>
        <p className="text-xs font-medium">
          {title}
        </p>

        <p className="mt-1 text-[10px] leading-5 text-[var(--muted-foreground)]">
          {description}
        </p>
      </div>

      <button
        type="button"
        aria-label={`Toggle ${title}`}
        className={`
          relative
          h-6
          w-11
          shrink-0
          rounded-full
          transition-colors
          duration-300
          ${
            enabled
              ? "bg-indigo-500"
              : "bg-[var(--border-strong)]"
          }
        `}
      >
        <span
          className={`
            absolute
            top-1
            h-4
            w-4
            rounded-full
            bg-white
            shadow-sm
            transition-transform
            duration-300
            ${
              enabled
                ? "translate-x-6"
                : "translate-x-1"
            }
          `}
        />
      </button>
    </div>
  );
}