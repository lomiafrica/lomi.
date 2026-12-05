import type { ButtonHTMLAttributes, InputHTMLAttributes } from "react";
import { cn } from "@lomi./ui/cn";

const control =
  "inline-flex h-10 cursor-pointer items-center justify-center rounded-sm px-3 text-[13px] font-medium transition-colors disabled:opacity-50";

export function ConnectButton({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline";
}) {
  return (
    <button
      className={cn(
        control,
        variant === "primary"
          ? "bg-[#121317] text-white hover:bg-black"
          : "border border-gray-200 bg-white text-gray-900 hover:bg-gray-50",
        className,
      )}
      {...props}
    />
  );
}

export function ConnectField(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className="h-10 w-full rounded-sm border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none focus:border-[#4568FF]"
      {...props}
    />
  );
}
