import type { ButtonHTMLAttributes } from "react";

type Variant = "white" | "pink" | "black";

const variants: Record<Variant, string> = {
  white: "bg-white text-black",
  pink: "bg-hot-pink text-black",
  black: "bg-black text-white",
};

export function BrutalButton({
  variant = "white",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`brutal inline-flex items-center justify-center px-4 py-2 text-sm font-bold tracking-[0.08em] uppercase whitespace-nowrap disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
