import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover3D?: boolean;
  glowColor?: "cyan" | "violet";
  onClick?: () => void;
}

const GlassCard = ({
  children,
  className,
  hover3D = false,
  onClick,
}: GlassCardProps) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-2xl p-6",
        hover3D || onClick ? "glass-surface-interactive" : "glass-surface",
        hover3D && "hover:-translate-y-0.5",
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
};

export default GlassCard;
