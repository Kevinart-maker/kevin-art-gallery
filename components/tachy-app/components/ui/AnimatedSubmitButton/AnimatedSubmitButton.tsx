"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Spinner } from "./Spinner";
import buttonStyles from "../Button/Button.module.css";

interface AnimatedSubmitButtonProps {
  idleText: string | React.ReactNode;
  successText?: string | React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => Promise<void> | void;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit" | "reset";
  formAction?: string | ((formData: FormData) => void | Promise<void>);
  isLoading?: boolean;
  isSuccess?: boolean;
  spinnerColor?: string;
  variant?: "primary" | "custom";
}

export default function AnimatedSubmitButton({
  idleText,
  successText = "Success!",
  onClick,
  disabled,
  className,
  type = "button",
  formAction,
  isLoading,
  isSuccess,
  spinnerColor = "rgba(255, 255, 255, 0.65)",
  variant = "primary",
}: AnimatedSubmitButtonProps) {
  const [internalState, setInternalState] = useState<"idle" | "loading" | "success">("idle");

  const currentState = isLoading ? "loading" : isSuccess ? "success" : internalState;

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (currentState === "success" || currentState === "loading" || disabled) return;

    if (onClick) {
      setInternalState("loading");
      try {
        const result = onClick(e);
        if (result instanceof Promise) {
          await result;
          setInternalState("success");
          setTimeout(() => setInternalState("idle"), 3000);
        } else {
          // If no promise is returned (e.g. validation failed), revert to idle
          setInternalState("idle");
        }
      } catch (err: any) {
        setInternalState("idle");
        // If it's a Next.js redirect error, we need to re-throw it 
        // so Next.js can handle the redirect
        if (err?.message === 'NEXT_REDIRECT' || err?.digest?.includes('NEXT_REDIRECT')) {
          throw err;
        }
      }
    }
  };

  const content = {
    idle: idleText,
    loading: <Spinner size={16} color={spinnerColor} />,
    success: successText,
  };

  return (
    <motion.button
      className={variant === "primary" ? `${buttonStyles.buttonWrapper} ${className || ""}` : className}
      disabled={currentState === "loading" || disabled}
      onClick={handleClick}
      type={type}
      formAction={formAction as any}
      whileTap={{ scale: 0.96 }}
      transition={{
        duration: 0.2,
        ease: [0.32, 0.72, 0, 1]
      }}
      layout
    >
      <motion.div className={variant === "primary" ? buttonStyles.buttonInner : "w-full h-full flex items-center justify-center"} layout>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            key={currentState}
            className="flex items-center justify-center gap-2"
          >
            {content[currentState]}
          </motion.span>
        </AnimatePresence>
      </motion.div>
    </motion.button>
  );
}
