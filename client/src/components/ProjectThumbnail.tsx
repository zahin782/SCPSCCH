import React from "react";
import { Code2, Cpu, Globe } from "lucide-react";

interface ProjectThumbnailProps {
  title: string;
  category: string;
  featured?: boolean;
}

const ProjectThumbnail: React.FC<ProjectThumbnailProps> = ({
  title,
  category,
  featured = false,
}) => {
  const normalized = title.toLowerCase();

  // Tailored architectural interface preview for SCPSC Portal
  if (normalized.includes("portal")) {
    return (
      <div className="relative w-full h-full bg-[#EEF2F7] dark:bg-[#0D1626] p-5 sm:p-7 flex items-center justify-center overflow-hidden">
        <div className="w-full max-w-md rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#121D30] shadow-sm overflow-hidden transition-transform duration-300 group-hover:-translate-y-1">
          <div className="h-8 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between bg-[#F7F9FC] dark:bg-[#0E1728]">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600" />
              <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600" />
              <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600" />
            </div>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
              scpscch.tech
            </span>
          </div>
          <div className="p-4 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/attached_assets/scpsc-logo_1765371182144.png"
                alt=""
                className="h-9 w-9 rounded-full bg-white border border-slate-200 p-0.5 object-contain shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  SCPSC Cyber Hub Portal
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  Member Directory · Events · Verification
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {["Events", "Projects", "Verify"].map((item, idx) => (
                <div
                  key={item}
                  className={`rounded-lg p-2.5 border ${
                    idx === 0
                      ? "bg-[#1D4E89]/[0.07] dark:bg-[#67A4EC]/10 border-[#1D4E89]/20 dark:border-[#67A4EC]/25"
                      : "bg-slate-50 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.06]"
                  }`}
                >
                  <div className="text-[10px] font-medium text-slate-700 dark:text-slate-200">
                    {item}
                  </div>
                  <div className="mt-1.5 h-1.5 w-8 rounded-full bg-slate-300/80 dark:bg-slate-600" />
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-slate-200/80 dark:border-white/[0.06] bg-slate-50 dark:bg-white/[0.03] p-3 flex items-center justify-between">
              <div className="space-y-1.5 w-2/3">
                <div className="h-2 w-24 rounded bg-slate-800/75 dark:bg-slate-200/75" />
                <div className="h-1.5 w-36 rounded bg-slate-400/50 dark:bg-slate-500/60" />
              </div>
              <div className="h-6 w-14 rounded bg-[#1D4E89] dark:bg-[#67A4EC]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Tailored code contest preview for CodeArena
  if (normalized.includes("codearena") || category.toLowerCase() === "cp") {
    return (
      <div className="relative w-full h-full bg-[#101928] text-slate-100 p-5 flex items-center justify-center overflow-hidden">
        <div className="w-full rounded-xl border border-white/10 bg-[#0B1220] shadow-sm overflow-hidden transition-transform duration-300 group-hover:-translate-y-1">
          <div className="h-7 px-3 border-b border-white/[0.08] flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-400">contest_dp.cpp</span>
            <span className="text-[10px] font-mono text-emerald-400">O(n log n)</span>
          </div>
          <div className="p-3.5 font-mono text-[11px] leading-relaxed space-y-1 text-slate-300">
            <div><span className="text-sky-400">vector</span>&lt;<span className="text-sky-400">int</span>&gt; lis;</div>
            <div><span className="text-indigo-300">for</span> (<span className="text-sky-400">int</span> x : nums) &#123;</div>
            <div className="pl-3">auto it = lower_bound(lis.begin(), lis.end(), x);</div>
            <div className="pl-3"><span className="text-indigo-300">if</span> (it == lis.end()) lis.push_back(x);</div>
            <div className="pl-3"><span className="text-indigo-300">else</span> *it = x;</div>
            <div>&#125;</div>
            <div className="pt-1 text-slate-500">// Longest Increasing Subsequence</div>
          </div>
        </div>
      </div>
    );
  }

  // Tailored AI vision preview for SmartAttendance
  if (normalized.includes("attendance") || category.toLowerCase().includes("ai")) {
    return (
      <div className="relative w-full h-full bg-[#E9F0F2] dark:bg-[#0C1921] p-5 flex items-center justify-center overflow-hidden">
        <div className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#11222C] shadow-sm p-4 transition-transform duration-300 group-hover:-translate-y-1">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-100">
              Classroom Recognition Grid
            </span>
            <span className="text-[10px] font-mono text-teal-700 dark:text-teal-300">
              OpenCV · TF
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6].map((slot) => (
              <div
                key={slot}
                className="aspect-[4/3] rounded-lg border border-dashed border-teal-700/35 dark:border-teal-400/30 bg-teal-600/[0.06] dark:bg-teal-400/[0.07] flex items-center justify-center"
              >
                <div className="h-5 w-5 rounded-full border border-teal-700/50 dark:border-teal-300/50" />
              </div>
            ))}
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div className="h-full w-4/5 rounded-full bg-teal-700 dark:bg-teal-400" />
          </div>
        </div>
      </div>
    );
  }

  // Fallback architectural plate for any future admin-added project
  const FallbackIcon =
    category.toLowerCase().includes("ai") ? Cpu : category.toLowerCase().includes("cp") ? Code2 : Globe;

  return (
    <div
      className={`relative w-full h-full bg-secondary/70 dark:bg-muted/70 flex flex-col items-center justify-center gap-3 p-6 ${
        featured ? "min-h-[260px]" : "min-h-[190px]"
      }`}
    >
      <div className="h-12 w-12 rounded-2xl bg-background border border-border flex items-center justify-center shadow-subtle">
        <FallbackIcon className="w-5 h-5 text-primary" aria-hidden="true" />
      </div>
      <span className="text-xs font-medium text-muted-foreground text-center">
        {category} · {title}
      </span>
    </div>
  );
};

export default ProjectThumbnail;
