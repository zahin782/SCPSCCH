import { cn } from "@/lib/utils";

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  glowColor?: "cyan" | "violet";
  align?: "left" | "center";
  className?: string;
}

const SectionTitle = ({
  title,
  subtitle,
  align = "left",
  className,
}: SectionTitleProps) => {
  return (
    <div
      className={cn(
        align === "center" ? "text-center max-w-2xl mx-auto" : "max-w-2xl",
        "mb-12",
        className
      )}
    >
      <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground leading-[1.15]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base md:text-lg text-muted-foreground leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionTitle;
