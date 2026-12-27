import React from "react";

export type DomainKey = "cp" | "webdev" | "aiml" | "video" | "graphics";

interface DomainArtworkProps {
  domain: DomainKey;
}

const DomainArtwork: React.FC<DomainArtworkProps> = ({ domain }) => {
  switch (domain) {
    case "cp":
      return (
        <svg
          viewBox="0 0 280 120"
          fill="none"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Balanced algorithmic tree / graph motif */}
          <path
            d="M140 28 L82 62 M140 28 L198 62 M82 62 L48 94 M82 62 L114 94 M198 62 L166 94 M198 62 L232 94"
            className="stroke-primary/35 dark:stroke-primary/45"
            strokeWidth="1.5"
          />
          <circle cx="140" cy="28" r="9" className="fill-primary/15 stroke-primary" strokeWidth="1.5" />
          <circle cx="82" cy="62" r="7.5" className="fill-background stroke-primary/70" strokeWidth="1.5" />
          <circle cx="198" cy="62" r="7.5" className="fill-background stroke-primary/70" strokeWidth="1.5" />
          <circle cx="48" cy="94" r="5.5" className="fill-background stroke-foreground/30" strokeWidth="1.5" />
          <circle cx="114" cy="94" r="5.5" className="fill-primary/20 stroke-primary" strokeWidth="1.5" />
          <circle cx="166" cy="94" r="5.5" className="fill-background stroke-foreground/30" strokeWidth="1.5" />
          <circle cx="232" cy="94" r="5.5" className="fill-primary/20 stroke-primary" strokeWidth="1.5" />
          <path
            d="M140 28 L198 62 L232 94"
            className="stroke-primary"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "webdev":
      return (
        <svg
          viewBox="0 0 280 120"
          fill="none"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Modular browser / layout architecture */}
          <rect
            x="28"
            y="18"
            width="224"
            height="86"
            rx="8"
            className="fill-background/85 stroke-foreground/15"
            strokeWidth="1.25"
          />
          <line x1="28" y1="36" x2="252" y2="36" className="stroke-foreground/12" strokeWidth="1.25" />
          <circle cx="42" cy="27" r="2.5" className="fill-foreground/25" />
          <circle cx="51" cy="27" r="2.5" className="fill-foreground/25" />
          <circle cx="60" cy="27" r="2.5" className="fill-foreground/25" />
          <rect x="42" y="48" width="90" height="44" rx="4" className="fill-primary/12 stroke-primary/35" strokeWidth="1.25" />
          <rect x="142" y="48" width="96" height="12" rx="3" className="fill-foreground/12" />
          <rect x="142" y="66" width="70" height="8" rx="2" className="fill-foreground/8" />
          <rect x="142" y="80" width="44" height="12" rx="3" className="fill-primary/70" />
        </svg>
      );

    case "aiml":
      return (
        <svg
          viewBox="0 0 280 120"
          fill="none"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Structured layered neural topology */}
          {[32, 60, 88].map((y1) =>
            [40, 78].map((y2) => (
              <line
                key={`${y1}-${y2}`}
                x1="64"
                y1={y1}
                x2="140"
                y2={y2}
                className="stroke-foreground/15"
                strokeWidth="1.15"
              />
            ))
          )}
          {[40, 78].map((y1) =>
            [28, 60, 92].map((y2) => (
              <line
                key={`b-${y1}-${y2}`}
                x1="140"
                y1={y1}
                x2="216"
                y2={y2}
                className="stroke-primary/30"
                strokeWidth="1.25"
              />
            ))
          )}
          {[32, 60, 88].map((y) => (
            <circle key={`l1-${y}`} cx="64" cy={y} r="6.5" className="fill-background stroke-foreground/35" strokeWidth="1.5" />
          ))}
          {[40, 78].map((y) => (
            <circle key={`l2-${y}`} cx="140" cy={y} r="8" className="fill-primary/15 stroke-primary" strokeWidth="1.5" />
          ))}
          {[28, 60, 92].map((y, idx) => (
            <circle
              key={`l3-${y}`}
              cx="216"
              cy={y}
              r="6.5"
              className={idx === 1 ? "fill-primary stroke-primary" : "fill-background stroke-foreground/35"}
              strokeWidth="1.5"
            />
          ))}
        </svg>
      );

    case "video":
      return (
        <svg
          viewBox="0 0 280 120"
          fill="none"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Editorial non-linear editing timeline */}
          <rect x="26" y="24" width="228" height="18" rx="4" className="fill-foreground/[0.05] stroke-foreground/12" strokeWidth="1" />
          <rect x="34" y="27" width="84" height="12" rx="2.5" className="fill-amber-600/25 dark:fill-amber-400/25 stroke-amber-700/40 dark:stroke-amber-400/45" strokeWidth="1" />
          <rect x="124" y="27" width="118" height="12" rx="2.5" className="fill-primary/20 stroke-primary/40" strokeWidth="1" />

          <rect x="26" y="50" width="228" height="18" rx="4" className="fill-foreground/[0.05] stroke-foreground/12" strokeWidth="1" />
          <rect x="64" y="53" width="112" height="12" rx="2.5" className="fill-foreground/15 stroke-foreground/25" strokeWidth="1" />

          <rect x="26" y="76" width="228" height="18" rx="4" className="fill-foreground/[0.05] stroke-foreground/12" strokeWidth="1" />
          {[38, 46, 54, 62, 70, 78, 86, 94, 102, 110, 118, 126, 134, 142, 150, 158, 166, 174, 182, 190, 198, 206, 214, 222, 230, 238].map((x, i) => {
            const h = 3 + ((i * 7) % 8);
            return (
              <line
                key={x}
                x1={x}
                y1={85 - h / 2}
                x2={x}
                y2={85 + h / 2}
                className="stroke-foreground/30"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            );
          })}

          {/* Playhead */}
          <line x1="146" y1="16" x2="146" y2="100" className="stroke-primary" strokeWidth="1.75" />
          <polygon points="141,16 151,16 146,23" className="fill-primary" />
        </svg>
      );

    case "graphics":
      return (
        <svg
          viewBox="0 0 280 120"
          fill="none"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Swiss grid + clean bezier vector pen motif */}
          <rect x="38" y="20" width="68" height="80" rx="4" className="fill-foreground/[0.04] stroke-foreground/15" strokeWidth="1" />
          <circle cx="118" cy="60" r="34" className="fill-primary/10 stroke-primary/40" strokeWidth="1.25" />
          <path
            d="M78 88 C108 18, 176 22, 214 78"
            className="stroke-foreground/65"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <line x1="78" y1="88" x2="108" y2="26" className="stroke-primary/55" strokeWidth="1.1" strokeDasharray="3 3" />
          <line x1="214" y1="78" x2="180" y2="28" className="stroke-primary/55" strokeWidth="1.1" strokeDasharray="3 3" />
          <circle cx="108" cy="26" r="3.5" className="fill-primary" />
          <circle cx="180" cy="28" r="3.5" className="fill-primary" />
          <rect x="74" y="84" width="8" height="8" rx="1.5" className="fill-background stroke-foreground/70" strokeWidth="1.5" />
          <rect x="210" y="74" width="8" height="8" rx="1.5" className="fill-background stroke-foreground/70" strokeWidth="1.5" />
        </svg>
      );
  }
};

export default DomainArtwork;
