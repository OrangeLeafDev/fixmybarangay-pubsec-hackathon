import { Check, ClipboardList, FileText, ScanLine, Send, UserRound } from "lucide-react";

const stages = [
  { en: "Document", fil: "Dokumento", detail: "Choose what you need", icon: FileText },
  { en: "Applicant", fil: "Aplikante", detail: "Choose your pathway", icon: UserRound },
  { en: "Identity", fil: "Pagkakakilanlan", detail: "Check an ID or get help", icon: ScanLine },
  { en: "Details", fil: "Detalye", detail: "Fill in your information", icon: ClipboardList },
  { en: "Review", fil: "I-review", detail: "Choose how to submit", icon: Send },
];

export function ApplicationProgress({ step, fil, onBackTo }: { step: number; fil: boolean; onBackTo: (step: number) => void }) {
  return <nav aria-label="Application steps" className="rounded-2xl border border-slate-200 bg-white p-4 lg:p-5">
    <div className="mb-4 flex items-center justify-between lg:block">
      <p className="text-xs font-bold uppercase tracking-[.14em] text-slate-500">{fil ? "Ang application mo" : "Your application"}</p>
      <p className="text-xs font-semibold text-[#0F3B7A] lg:mt-2">{fil ? "Hakbang" : "Step"} {step + 1} {fil ? "sa" : "of"} 5</p>
    </div>
    <ol className="grid grid-cols-5 gap-1 lg:grid-cols-1 lg:gap-2">
      {stages.map((stage, index) => {
        const done = index < step;
        const current = index === step;
        const Icon = done ? Check : stage.icon;
        return <li key={stage.en} aria-current={current ? "step" : undefined}>
          <button type="button" disabled={!done} onClick={() => onBackTo(index)} aria-label={`${fil ? stage.fil : stage.en}${done ? ": edit previous step" : current ? ": current step" : ": upcoming step"}`} className={`flex w-full flex-col items-center gap-2 rounded-xl p-2 text-center transition-colors lg:flex-row lg:gap-3 lg:p-3 lg:text-left ${current ? "bg-[#0F3B7A] text-white shadow-sm" : done ? "cursor-pointer text-emerald-800 hover:bg-emerald-50" : "text-slate-400"}`}>
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${current ? "bg-white/15" : done ? "bg-emerald-50" : "bg-slate-50"}`}><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
            <span><span className="block text-[10px] font-semibold sm:text-xs lg:text-sm">{fil ? stage.fil : stage.en}</span><span className={`mt-0.5 hidden text-xs lg:block ${current ? "text-blue-100" : "text-slate-500"}`}>{done ? "Completed · edit" : stage.detail}</span></span>
          </button>
        </li>;
      })}
    </ol>
    <div className="mt-5 hidden border-t border-slate-100 pt-4 lg:block"><p className="text-xs font-semibold text-slate-700">Pick up where you left off</p><p className="mt-1 text-xs leading-relaxed text-slate-500">Save a draft at any step. Your information stays with your application.</p></div>
  </nav>;
}
