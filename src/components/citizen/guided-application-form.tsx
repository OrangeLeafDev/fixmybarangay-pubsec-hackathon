"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardList, FileText, FileUp, ScanLine, Send, UserRound } from "lucide-react";
import { useAuthSession } from "@/components/shared/auth-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n/context";
import type { Application, ApplicationDetailResponse, ApplicationResponse, Draft, FormalizePurposeResponse, Service, ValidateIdResponse } from "@/types";
import { PolicyConcierge } from "./policy-concierge";
import { ApplicationProgress } from "./application-progress";

const emptyDraft: Draft = { service: "clearance", applicantType: "adult", name: "", address: "", purpose: "", documentType: "government_id", guardianAssistance: false, priorityRequested: false, ageBand: "adult", deliveryMethod: "download" };
const titles = ["What document do you need?", "Who is applying?", "Let’s check your ID", "A few details about you", "Ready to send your request?"];
const filTitles = ["Anong dokumento ang kailangan mo?", "Sino ang aplikante?", "I-check ang ID", "Ilagay ang detalye", "I-review at isumite"];

export function GuidedApplicationForm({ mode = "standard", initialService, editApplicationId }: { mode?: "standard" | "kiosk"; initialService?: Service; editApplicationId?: string }) {
  const { user, simulationMode, signInSimulation, signOut } = useAuthSession();
  const { language } = useI18n();
  const [form, setForm] = useState<Draft>({ ...emptyDraft, service: initialService ?? "clearance" });
  const [step, setStep] = useState(0);
  const [editingId, setEditingId] = useState(editApplicationId);
  const [saved, setSaved] = useState<Application | null>(null);
  const [result, setResult] = useState<ValidateIdResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [channel, setChannel] = useState<"online" | "onsite">("online");
  const [sample, setSample] = useState<"current" | "expired" | "unreadable">("current");
  const [format, setFormat] = useState<"image" | "pdf">("image");
  const [suggestion, setSuggestion] = useState("");
  const [fileName, setFileName] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousUid = useRef<string | undefined>(undefined);
  const fil = language === "fil";
  const assisted = form.applicantType === "minor" || form.guardianAssistance || form.documentType === "none";
  const StepIcon = [FileText, UserRound, ScanLine, ClipboardList, Send][step] ?? FileText;

  useEffect(() => { headingRef.current?.focus(); }, [step]);
  useEffect(() => {
    if (previousUid.current && previousUid.current !== user?.uid) {
      setForm({ ...emptyDraft, service: initialService ?? "clearance" }); setResult(null); setSaved(null); setEditingId(undefined); setSuggestion(""); setFileName(""); setStep(0);
    }
    previousUid.current = user?.uid;
  }, [user?.uid, initialService]);
  useEffect(() => {
    if (!editApplicationId || !user) return;
    let active = true;
    apiFetch<ApplicationDetailResponse>(`/api/applications/${editApplicationId}`, { token: user.token }).then(({ application }) => {
      if (!active) return;
      if (!["draft", "returned"].includes(application.status)) { setError("This application is already submitted. Open Track to see its progress."); return; }
      setForm({ service: application.service, applicantType: application.applicantType, name: application.name, address: application.address, purpose: application.purpose, documentType: application.documentType, guardianAssistance: application.guardianAssistance, priorityRequested: application.priorityRequested, ageBand: application.ageBand, guardianName: application.guardianName, deliveryMethod: application.deliveryMethod ?? "download", idAssessmentId: application.idAssessmentId, formalPurpose: application.formalPurpose }); setEditingId(application.id);
    }).catch((err: unknown) => { if (active) setError(err instanceof Error ? err.message : "Unable to load draft."); });
    return () => { active = false; };
  }, [editApplicationId, user]);

  async function checkFile(file: File, fixture?: typeof sample) {
    if (!user) return;
    setBusy(true); setError(""); setFileName(file.name); setResult(null);
    setForm((prev) => ({ ...prev, idAssessmentId: undefined }));
    try {
      const data = new FormData(); data.append("file", file); if (fixture) data.append("sample", fixture);
      const response = await apiFetch<ValidateIdResponse>("/api/ai/validate-id", { method: "POST", token: user.token, body: data });
      setResult(response); setForm((prev) => ({ ...prev, idAssessmentId: response.assessmentId }));
    } catch (err) { setError(err instanceof Error ? err.message : "Check failed; you can continue with assistance."); }
    finally { setBusy(false); }
  }
  async function simulate() {
    setBusy(true); setError("");
    try {
      let file: File;
      if (format === "pdf") {
        const { jsPDF } = await import("jspdf"); const pdf = new jsPDF();
        pdf.text("SYNTHETIC DEMO ID - NOT VALID", 20, 30); pdf.text("Alex Demo", 20, 50); pdf.text(`Fixture: ${sample}`, 20, 65);
        pdf.text(`Demo expiry: ${new Date().getFullYear() + (sample === "expired" ? -1 : 1)}-12-31`, 20, 80);
        file = new File([pdf.output("arraybuffer")], `synthetic-${sample}.pdf`, { type: "application/pdf" });
      } else {
        const canvas = document.createElement("canvas"); canvas.width = 640; canvas.height = 360;
        const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Image generation unavailable; try PDF.");
        ctx.fillStyle = "#eef2ff"; ctx.fillRect(0, 0, 640, 360); ctx.fillStyle = "#0F3B7A"; ctx.font = "bold 25px sans-serif";
        ctx.fillText("SYNTHETIC DEMO ID - NOT VALID", 25, 60); ctx.font = "22px sans-serif";
        ctx.fillText(sample === "unreadable" ? "[unreadable sample]" : "Alex Demo", 25, 140);
        ctx.fillText(`Fixture: ${sample}`, 25, 200); ctx.fillText(`Demo expiry: ${new Date().getFullYear() + (sample === "expired" ? -1 : 1)}-12-31`, 25, 250);
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png")); if (!blob) throw new Error("Could not create sample.");
        file = new File([blob], `synthetic-${sample}.png`, { type: "image/png" });
      }
      await checkFile(file, sample);
    } catch (err) { setError(err instanceof Error ? err.message : "Please try again."); }
    finally { setBusy(false); }
  }
  async function save(submitOnline: boolean, finish = true) {
    if (!user) { setError("Start a citizen session first."); return; }
    setBusy(true); setError("");
    try {
      const response = await apiFetch<ApplicationResponse>(editingId ? `/api/applications/${editingId}` : "/api/applications", { method: editingId ? "PATCH" : "POST", token: user.token, body: JSON.stringify(form) });
      setEditingId(response.application.id);
      const final = submitOnline ? await apiFetch<ApplicationResponse>(`/api/applications/${response.application.id}/submit`, { method: "POST", token: user.token, body: "{}" }) : response;
      if (finish) setSaved(final.application);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save."); }
    finally { setBusy(false); }
  }
  function next() {
    if (step === 3 && !formRef.current?.reportValidity()) return;
    setError(""); setStep((current) => Math.min(4, current + 1));
  }
  async function suggest() {
    if (!user) return;
    setBusy(true); setError("");
    try { const response = await apiFetch<FormalizePurposeResponse>("/api/ai/formalize", { method: "POST", token: user.token, body: JSON.stringify({ purpose: form.purpose, language }) }); setSuggestion(response.formalPurpose); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to suggest wording."); }
    finally { setBusy(false); }
  }

  if (saved) return <div className="mx-auto max-w-2xl application-panel rounded-3xl border border-emerald-200 bg-white p-8 text-center sm:p-12"><CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" /><h2 className="mt-4 text-2xl font-bold text-[#0F3B7A]">{saved.status === "submitted" ? "Submitted online — you're all set" : "Your draft is saved"}</h2><p className="mt-3 text-sm text-slate-600">{saved.status === "submitted" ? "An officer will review your request. No visit or queue ticket is needed to submit online. Track will show corrections, approval and your issued sample PDF." : "Resume this draft from Track, or visit the hall for officer-assisted check-in."}</p><p className="mt-3 text-sm">Collection: <strong>{saved.deliveryMethod === "pickup" ? "Barangay hall pickup" : "Download sample PDF"}</strong> · PHP 0 demo only</p><Button asChild className="mt-6"><Link href="/track">Track my application <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button>{mode === "kiosk" ? <Button type="button" variant="outline" className="ml-3 mt-6" onClick={() => void signOut()}>End kiosk session</Button> : null}</div>;

  return <div className="grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-7">
    <aside className="space-y-4 lg:sticky lg:top-6">
      <ApplicationProgress step={step} fil={fil} onBackTo={(previousStep) => { if (!busy) { setError(""); setStep(previousStep); } }} />
      <PolicyConcierge key={user?.uid ?? "welcome"} service={form.service} step={step} />
    </aside>
    <form key={step} ref={formRef} onSubmit={(e) => { e.preventDefault(); if (step < 4) next(); else void save(channel === "online"); }} className="application-panel step-enter min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
      <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-6"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]"><StepIcon className="h-6 w-6" aria-hidden="true" /></span><div><p className="mb-1 text-[11px] font-bold uppercase tracking-[.14em] text-slate-400">{fil ? "Hakbang" : "Step"} 0{step + 1}</p><h2 ref={headingRef} tabIndex={-1} className="text-xl font-bold tracking-tight text-[#0F3B7A] outline-none sm:text-2xl">{(fil ? filTitles : titles)[step]}</h2></div></div>
      {step === 0 ? <div className="space-y-4">
        {!user ? <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4"><div><p className="text-sm font-semibold text-[#0F3B7A]">{simulationMode ? "Try the guided demo" : "Sign in to continue"}</p><p className="mt-1 text-xs text-slate-500">{simulationMode ? "Use the sample citizen account to get started." : "Save your progress and follow your request."}</p></div>{simulationMode ? <Button type="button" onClick={() => signInSimulation("sim-citizen-alex")}>Start demo as Alex<ArrowRight className="h-4 w-4" aria-hidden="true" /></Button> : <Button asChild><Link href="/login">Sign in</Link></Button>}</div> : <p className="flex items-center gap-2 text-sm text-slate-600"><CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />Welcome, {user.displayName}.</p>}
        {(["clearance", "residency"] as const).map((service) => <label key={service} className={`group flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-5 transition-[border-color,background-color,box-shadow] ${form.service === service ? "border-[#2563EB] bg-blue-50/50 shadow-sm" : "border-slate-100 hover:border-slate-300 hover:bg-slate-50"}`}><input type="radio" name="service" checked={form.service === service} onChange={() => setForm((prev) => ({ ...prev, service }))} className="h-4 w-4 shrink-0 accent-[#2563EB]" /><span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${form.service === service ? "bg-[#0F3B7A] text-white" : "bg-slate-100 text-slate-500"}`}><FileText className="h-5 w-5" aria-hidden="true" /></span><span><strong className="block text-base text-[#0F3B7A]">{service === "clearance" ? "Barangay Clearance" : "Certificate of Residency"}</strong><span className="mt-1 block text-xs leading-relaxed text-slate-500">{service === "clearance" ? "For employment or other transactions. Includes officer records review." : "For confirmation of your residence in the barangay."}</span></span></label>)}
        <p className="text-xs text-slate-500">Need a Business Permit or Locational Clearance? Open the concierge question box for guidance and an official referral.</p>
      </div> : null}
      {step === 1 ? <div className="space-y-4"><Label htmlFor="applicant-type">Applicant pathway</Label><Select id="applicant-type" value={form.applicantType} onChange={(e) => { const value = e.target.value as Draft["applicantType"]; setForm((prev) => ({ ...prev, applicantType: value, ageBand: value === "minor" ? "minor" : "adult", guardianAssistance: value !== "adult", documentType: value === "minor" ? "none" : "government_id", idAssessmentId: undefined })); setResult(null); }}><option value="adult">Adult — applying for myself</option><option value="minor">Minor — guardian / officer assisted</option><option value="representative">Applying with a representative</option></Select>{form.applicantType !== "adult" ? <div className="rounded-xl bg-orange-50 p-4 text-sm">We will guide you through assistance. Minors do not need to independently upload an ID.<Label htmlFor="guardian-name" className="mt-3 block">Guardian / representative name (optional)</Label><Input id="guardian-name" value={form.guardianName ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, guardianName: e.target.value }))} maxLength={120} /></div> : <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.guardianAssistance} onChange={(e) => setForm((prev) => ({ ...prev, guardianAssistance: e.target.checked }))} />I would like officer assistance</label>}</div> : null}
      {step === 2 ? <div className="space-y-4">{form.applicantType === "minor" ? <p className="rounded-xl bg-orange-50 p-4 text-sm">Your application will use the assisted pathway. Continue to enter the applicant details.</p> : <><p className="text-sm text-slate-600">Upload an ID or try a sample check. You can continue with officer assistance if you do not have an accepted ID.</p><div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-medium">Try a sample check<Select aria-label="Try a sample check" value={sample} onChange={(e) => setSample(e.target.value as typeof sample)}><option value="current">Readable and current</option><option value="expired">Expired</option><option value="unreadable">Unreadable</option></Select></label><label className="text-sm font-medium">File format<Select aria-label="File format" value={format} onChange={(e) => setFormat(e.target.value as typeof format)}><option value="image">Mock image (PNG)</option><option value="pdf">Mock PDF</option></Select></label></div><Button type="button" disabled={!user || busy} onClick={() => void simulate()}><FileUp className="h-4 w-4" aria-hidden="true" />{busy ? "Checking…" : "Try this sample ID"}</Button><details className="rounded-xl border border-slate-200 p-3"><summary className="cursor-pointer text-sm font-semibold">Upload an ID image or PDF</summary><input key={user?.uid ?? "none"} className="mt-3 block w-full text-sm" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" aria-label="Upload ID image or PDF" disabled={!user || busy} onChange={(e) => { const file = e.target.files?.[0]; if (file) void checkFile(file); e.target.value = ""; }} /><p className="mt-2 text-xs text-slate-500">PNG, JPEG, WebP or PDF, up to 5 MB. Use sample documents only in this demo.</p></details></>}
        {result ? <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm" aria-live="polite"><p className="font-bold">{fileName} · {result.mode === "simulation" ? "Simulated result" : result.mode === "gemini" ? "AI advisory result" : "Manual check needed"}</p><p>Readable: {result.readable === null ? "Unknown" : result.readable ? "Yes" : "No"} · Current: {result.expired === null ? "Unknown" : result.expired ? "No — expired" : "Yes (expiry date)"}</p>{result.expiresOn ? <p>Expiry date: {result.expiresOn}</p> : null}<p className="text-xs">{result.warnings.join(" ")} This cannot establish authenticity or the latest issued version.</p>{result.extracted.name ? <><p>{result.extracted.name}<br />{result.extracted.address}</p><Button type="button" size="sm" variant="outline" onClick={() => setForm((prev) => ({ ...prev, name: result.extracted.name ?? prev.name, address: result.extracted.address ?? prev.address }))}>Confirm &amp; use these details</Button></> : null}</div> : null}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.documentType === "none"} onChange={(e) => setForm((prev) => ({ ...prev, documentType: e.target.checked ? "none" : "government_id", idAssessmentId: e.target.checked ? undefined : result?.assessmentId }))} />No accepted ID — continue with assistance</label><p className="text-xs text-slate-500">Expired, missing or unreadable IDs never cause automatic rejection.</p>
      </div> : null}
      {step === 3 ? <div className="space-y-4"><div><Label htmlFor="applicant-name">Name</Label><Input id="applicant-name" required minLength={2} maxLength={120} value={form.name} placeholder={form.applicantType === "minor" ? "Sam Demo" : "Alex Demo"} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} /></div><div><Label htmlFor="applicant-address">Address</Label><Input id="applicant-address" required minLength={4} maxLength={200} value={form.address} placeholder="123 Sample Street, Purok Uno, Barangay Halimbawa" onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))} /></div><div><Label htmlFor="application-purpose">Purpose</Label><Textarea id="application-purpose" required minLength={3} maxLength={160} value={form.purpose} placeholder="e.g. Employment requirements" onChange={(e) => { setForm((prev) => ({ ...prev, purpose: e.target.value, formalPurpose: undefined })); setSuggestion(""); }} /><Button type="button" size="sm" variant="outline" className="mt-2" disabled={!user || busy || form.purpose.trim().length < 3} onClick={() => void suggest()}>Suggest formal wording</Button></div>{suggestion ? <div className="rounded-xl bg-blue-50 p-3 text-sm"><p>{suggestion}</p><Button type="button" size="sm" variant="secondary" className="mt-2" onClick={() => { setForm((prev) => ({ ...prev, formalPurpose: suggestion })); setSuggestion(""); }}>Confirm this wording for my PDF</Button></div> : null}{form.formalPurpose ? <p className="text-sm text-emerald-800">Confirmed wording: {form.formalPurpose}</p> : null}<button type="button" className="text-xs font-medium text-blue-800 underline" onClick={() => setForm((prev) => ({ ...prev, name: form.applicantType === "minor" ? "Sam Demo" : "Alex Demo", address: "123 Sample Street, Purok Uno, Barangay Halimbawa", purpose: "Para sa trabaho", formalPurpose: undefined }))}>Fill with sample details</button></div> : null}
      {step === 4 ? <div className="space-y-5"><dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl bg-slate-50 p-4 text-sm"><dt className="text-slate-500">Document</dt><dd>{form.service === "clearance" ? "Barangay Clearance" : "Certificate of Residency"}</dd><dt className="text-slate-500">Name</dt><dd>{form.name}</dd><dt className="text-slate-500">Address</dt><dd>{form.address}</dd><dt className="text-slate-500">Purpose</dt><dd>{form.formalPurpose ?? form.purpose}</dd><dt className="text-slate-500">Identity</dt><dd>{assisted || result?.readable !== true || result.expired !== false ? "Officer assistance / verification" : "ID pre-check complete; officer verifies"}</dd></dl><fieldset className="space-y-2"><legend className="mb-2 text-sm font-bold">How would you like to receive it?</legend><label className="flex gap-2 text-sm"><input type="radio" name="delivery" checked={form.deliveryMethod !== "pickup"} onChange={() => setForm((prev) => ({ ...prev, deliveryMethod: "download" }))} />Download sample PDF after officer issuance</label><label className="flex gap-2 text-sm"><input type="radio" name="delivery" checked={form.deliveryMethod === "pickup"} onChange={() => setForm((prev) => ({ ...prev, deliveryMethod: "pickup" }))} />Barangay hall pickup (sample PDF also available)</label></fieldset><fieldset className="space-y-2"><legend className="mb-2 text-sm font-bold">Choose how to submit</legend><label className="flex gap-2 text-sm"><input type="radio" name="channel" checked={channel === "online"} onChange={() => setChannel("online")} />Submit online for officer review</label><label className="flex gap-2 text-sm"><input type="radio" name="channel" checked={channel === "onsite"} onChange={() => setChannel("onsite")} />Save draft and visit the barangay hall</label></fieldset><p className="rounded-xl bg-amber-50 p-3 text-xs">PHP 0 demo fee / simulated exemption. No real payment is collected. An officer verifies, approves and issues every document. PDFs are SAMPLE — NOT VALID with a blank signing space.</p></div> : null}
      {error ? <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5"><Button type="button" variant="outline" disabled={step === 0 || busy} onClick={() => { setError(""); setStep((current) => current - 1); }}><ArrowLeft className="h-4 w-4" aria-hidden="true" />{fil ? "Bumalik" : "Back"}</Button><div className="flex gap-2">{user ? <Button type="button" variant="ghost" disabled={busy} onClick={() => void save(false)}>Save draft</Button> : null}<Button type="submit" disabled={!user || user.role !== "citizen" || busy}>{busy ? "Please wait…" : step === 4 ? channel === "online" ? "Submit online" : "Save for hall visit" : fil ? "Susunod" : "Next"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Button></div></div>
    </form>
    {mode === "kiosk" ? <Button type="button" variant="accent" size="kiosk" onClick={() => void signOut()}>End kiosk session</Button> : null}
  </div>;
}
