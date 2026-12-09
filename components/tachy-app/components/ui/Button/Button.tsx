"use client";

import { motion } from "motion/react";
import Image from "next/image";
import styles from "./Button.module.css";

interface ButtonProps {
  children: React.ReactNode;
  formAction?: (formData: FormData) => void;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  disabled?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export default function Button({ children, formAction, onClick, type, className, disabled, onMouseEnter, onMouseLeave }: ButtonProps) {
  return (
    <motion.button
      className={`${styles.buttonWrapper} ${className || ""}`}
      formAction={formAction}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      type={type}
      disabled={disabled}
      whileTap={{ scale: 0.94 }}
      transition={{
        type: "spring",
        mass: 0.5,
        stiffness: 70,
        damping: 26,
      }}
    >
      <div className={styles.buttonInner}>
        {children}
      </div>
    </motion.button>
  );
}
