import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg" | "xl";
  closeOnOverlayClick?: boolean;
  showCloseButton?: boolean;
}

const sizes = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export default function Modal({
  isOpen,
  onClose,
  children,
  title,
  description,
  size = "md",
  closeOnOverlayClick = true,
  showCloseButton = true,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const originalOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeOnOverlayClick ? onClose : undefined}
            className="
              absolute
              inset-0
              bg-[#02040c]/75
              backdrop-blur-md
            "
            aria-hidden="true"
          />

          {/* Modal */}
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.96,
              y: 20,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.96,
              y: 20,
            }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 25,
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? "modal-title" : undefined}
            className={`
              relative
              w-full
              ${sizes[size]}
              max-h-[90vh]
              overflow-hidden
              rounded-2xl
              border
              border-white/10
              bg-[#0b1120]/90
              shadow-[0_25px_100px_rgba(0,0,0,0.55)]
              backdrop-blur-2xl
            `}
          >
            {/* Ambient glow */}
            <div
              className="
                pointer-events-none
                absolute
                -right-24
                -top-24
                h-48
                w-48
                rounded-full
                bg-indigo-500/15
                blur-3xl
              "
            />

            {/* Top glass highlight */}
            <div
              className="
                pointer-events-none
                absolute
                inset-x-0
                top-0
                h-px
                bg-gradient-to-r
                from-transparent
                via-white/25
                to-transparent
              "
            />

            {/* Header */}
            {(title || description || showCloseButton) && (
              <div className="relative flex items-start justify-between border-b border-white/[0.08] px-6 py-5">
                <div className="pr-10">
                  {title && (
                    <h2
                      id="modal-title"
                      className="text-lg font-semibold tracking-tight text-white"
                    >
                      {title}
                    </h2>
                  )}

                  {description && (
                    <p className="mt-1.5 text-sm leading-relaxed text-white/45">
                      {description}
                    </p>
                  )}
                </div>

                {showCloseButton && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="
                      absolute
                      right-4
                      top-4
                      inline-flex
                      h-9
                      w-9
                      items-center
                      justify-center
                      rounded-lg
                      border
                      border-white/10
                      bg-white/[0.04]
                      text-white/50
                      transition-all
                      duration-200
                      hover:border-white/20
                      hover:bg-white/[0.08]
                      hover:text-white
                      focus:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-indigo-400/50
                    "
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            {/* Content */}
            <div className="relative max-h-[calc(90vh-100px)] overflow-y-auto p-6">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}