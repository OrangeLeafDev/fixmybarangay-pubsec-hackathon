"use client";

import { useState } from "react";
import { Bot, Send } from "lucide-react";
import { useAuthSession } from "@/components/shared/auth-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { apiFetch } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n/context";
import type { AiChatResponse, GuidanceTopic, Service } from "@/types";

const guides = [
  ["Let’s start with your document. Choose the one you need, then continue. You can come back and change your choice.", "Gagabayan kita. Piliin muna ang dokumento. Next para magpatuloy, Back para bumalik."],
  ["Tell us who is applying. Minors and anyone who needs help can use the assisted pathway.", "Sino ang aplikante? May assisted pathway para sa minor o nangangailangan ng tulong."],
  ["Let’s check your ID. Try a current, expired or unreadable sample, upload a mock image/PDF, or continue with officer assistance.", "I-check natin ang ID. Subukan ang sample, mag-upload ng mock image/PDF, o magpatuloy sa assistance."],
  ["Enter your name and address. Tell us why you need the document; I can suggest formal wording for you to review.", "Ilagay ang pangalan at address. Ilagay ang layunin; may formal wording suggestion na puwedeng i-review."],
  ["Almost done! Review your details, choose download or pickup, then submit online or save for a hall visit. An officer makes the final decision.", "Malapit na! I-review ang detalye, piliin ang download o pickup, at isumite online o i-save para sa hall. Opisyal ang magpapasya."],
];

export function PolicyConcierge({ service, step = 0 }: { service: Service; step?: number }) {
  const { language } = useI18n();
  const { user } = useAuthSession();
  const [topic, setTopic] = useState<GuidanceTopic>(service);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<AiChatResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function ask() {
    if (!user || !question.trim()) return;
    setBusy(true); setError("");
    try { setAnswer(await apiFetch<AiChatResponse>("/api/ai/chat", { method: "POST", token: user.token, body: JSON.stringify({ message: question, language, service, topic }) })); }
    catch (err) { setError(err instanceof Error ? err.message : "Please try again."); }
    finally { setBusy(false); }
  }
  return (
    <aside className="overflow-hidden rounded-2xl border border-amber-200/80 bg-[#FFF9ED] p-4" aria-label="Guided concierge">
      <div className="flex gap-3"><Bot className="mt-0.5 h-8 w-8 shrink-0 rounded-lg bg-amber-100 p-1.5 text-amber-800" aria-hidden="true" /><div><p className="text-xs font-bold uppercase tracking-wide text-[#0F3B7A]">Your guide</p><p className="mt-1 text-sm leading-relaxed text-slate-700">{guides[step]?.[language === "fil" ? 1 : 0]}</p></div></div>
      <details className="mt-3 border-t border-amber-200 pt-3">
        <summary className="cursor-pointer text-sm font-semibold text-[#0F3B7A]">{language === "fil" ? "May tanong ka?" : "Have a question? Ask the concierge"}</summary>
        <div className="mt-3 space-y-3">
          <label className="block text-xs font-semibold">Question topic<Select aria-label="Question topic" value={topic} onChange={(e) => setTopic(e.target.value as GuidanceTopic)}><option value="portal">Using this portal</option><option value="clearance">Barangay Clearance</option><option value="residency">Certificate of Residency</option><option value="business_permit">Business Permit — guidance / referral</option><option value="locational_clearance">Locational Clearance — guidance / referral</option></Select></label>
          <p className="text-xs text-slate-600">Demo guidance only. Ask a general question; do not include personal information.</p>
          <div className="flex gap-2"><Input aria-label="Ask the concierge" placeholder="e.g. How do I apply online?" value={question} maxLength={500} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void ask(); } }} /><Button type="button" disabled={!user || busy || !question.trim()} onClick={() => void ask()}><Send className="h-4 w-4" aria-hidden="true" /><span>{busy ? "…" : "Ask"}</span></Button></div>
          {!user ? <p className="text-xs text-slate-600">Start a demo session to ask a question.</p> : null}
          {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
          {answer ? <div className="rounded-xl bg-white p-3 text-sm" aria-live="polite"><p>{answer.reply}</p><div className="mt-2 flex flex-wrap gap-3 text-xs text-blue-800">{answer.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="underline">{source.title}</a>)}</div><p className="mt-2 text-xs text-slate-500">Demo guidance · Reviewed by an officer</p></div> : null}
        </div>
      </details>
    </aside>
  );
}
