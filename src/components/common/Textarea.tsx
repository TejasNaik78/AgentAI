import React, { forwardRef } from "react";
import { AlertCircle } from "lucide-react";

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className = "", id, ...props }, ref) => {
    const textareaId = id || props.name;

    return (
      <div className="w-full space-y-2">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-medium text-white/80"
          >
            {label}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          {...props}
          className={`
            min-h-32
            w-full
            resize-y
            rounded-xl
            border
            bg-white/[0.04]
            px-4
            py-3
            text-sm
            leading-6
            text-white
            outline-none
            backdrop-blur-xl
            transition-all
            duration-300
            placeholder:text-white/30
            hover:bg-white/[0.06]
            focus:bg-white/[0.07]
            ${
              error
                ? "border-red-400/40 focus:border-red-400/60 focus:ring-2 focus:ring-red-400/10"
                : "border-white/10 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/10"
            }
            disabled:cursor-not-allowed
            disabled:opacity-50
            ${className}
          `}
        />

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

Textarea.displayName = "Textarea";

export default Textarea;