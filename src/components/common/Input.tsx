import React, { forwardRef } from "react";
import { AlertCircle } from "lucide-react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, icon, className = "", id, ...props }, ref) => {
    const inputId = id || props.name;

    return (
      <div className="w-full space-y-2">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-white/80"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {icon && (
            <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40">
              {icon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            {...props}
            className={`
              h-11
              w-full
              rounded-xl
              border
              bg-white/[0.04]
              px-4
              text-sm
              text-white
              outline-none
              backdrop-blur-xl
              transition-all
              duration-300
              placeholder:text-white/30
              hover:bg-white/[0.06]
              focus:bg-white/[0.07]
              focus:ring-2
              ${
                icon
                  ? "pl-11"
                  : ""
              }
              ${
                error
                  ? "border-red-400/40 focus:border-red-400/60 focus:ring-red-400/10"
                  : "border-white/10 focus:border-indigo-400/50 focus:ring-indigo-400/10"
              }
              disabled:cursor-not-allowed
              disabled:opacity-50
              ${className}
            `}
          />
        </div>

        {error ? (
          <div className="flex items-center gap-1.5 text-xs text-red-300">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>{error}</span>
          </div>
        ) : (
          hint && <p className="text-xs text-white/40">{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;