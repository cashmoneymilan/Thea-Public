"use client";

interface BrandMarkProps {
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showWord?: boolean;
  className?: string;
}

const SIZE: Record<NonNullable<BrandMarkProps["size"]>, string> = {
  sm: "text-[18px]",
  md: "text-[28px]",
  lg: "text-[48px] sm:text-[56px]",
};

export default function BrandMark({
  tone = "light",
  size = "md",
  showWord = true,
  className = "",
}: BrandMarkProps) {
  const s = SIZE[size];
  const color = tone === "dark" ? "text-[#2a2520]" : "text-[#e8e0d4]";

  if (!showWord) return null;

  return (
    <span
      className={`inline-flex items-center ${s} ${color} italic opacity-85 leading-none ${className}`}
      style={{ fontFamily: "var(--font-eb-garamond)" }}
    >
      Thea
    </span>
  );
}
