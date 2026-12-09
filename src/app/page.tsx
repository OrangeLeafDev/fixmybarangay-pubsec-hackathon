"use client";

import Link from "next/link";
import { ArrowDownToLine, ArrowRight, Check, ClipboardCheck, FileCheck2, FileText, Home, MessageCircle, ScanLine, ShieldCheck } from "lucide-react";
import { CivicShell } from "@/components/shared/civic-shell";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/context";

export default function LandingPage() {
  const { language } = useI18n();
  const fil = language === "fil";
  const story = [
    { icon: FileText, title: fil ? "Piliin ang dokumento" : "Choose a document", body: fil ? "Clearance o certificate of residency." : "Clearance or certificate of residency." },
    { icon: ScanLine, title: fil ? "Ilagay ang detalye" : "Check & fill in", body: fil ? "May gabay sa ID at mga detalye." : "Get help with your ID and information." },
    { icon: ClipboardCheck, title: fil ? "Isumite para sa review" : "Submit for review", body: fil ? "Online o may tulong sa hall." : "Apply online or get help at the hall." },
    { icon: ArrowDownToLine, title: fil ? "Kunin ang dokumento" : "Receive your document", body: fil ? "Download o pickup pagkatapos ng issuance." : "Download or collect after officer issuance." },
  ];
  return <CivicShell><div className="space-y-8 sm:space-y-10">
    <section className="civic-hero rounded-[28px] px-6 py-8 text-white sm:p-10 lg:p-12">
      <div className="grid items-center gap-9 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div className="step-enter">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide"><span className="h-1.5 w-1.5 rounded-full bg-[#FBBF24]" />{fil ? "Serbisyo ng barangay, mas malinaw" : "Your barangay. Within reach."}</p>
          <h1 className="max-w-xl text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-[54px]">{fil ? <>Mga dokumento mo.<br /><span className="text-[#FBBF24]">Mas simpleng proseso.</span></> : <>Your documents.<br /><span className="text-[#FBBF24]">A simpler way.</span></>}</h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-blue-100">{fil ? "Mula unang tanong hanggang sa pagkuha ng dokumento. Mag-apply online o pumunta sa barangay hall — may gabay sa bawat hakbang." : "From your first question to your finished request. Apply online or visit the barangay hall, with a clear guide at every step."}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg" className="min-h-12 bg-white text-[#0F3B7A] shadow-lg hover:bg-blue-50"><Link href="/apply">{fil ? "Simulan ang application" : "Start an application"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button>
            <Button asChild variant="ghost" size="lg" className="min-h-12 text-white hover:bg-white/10 hover:text-white"><Link href="/track">{fil ? "Tingnan ang request ko" : "Track my request"}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button>
          </div>
          <p className="mt-6 flex items-center gap-2 text-xs text-blue-100"><ShieldCheck className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />{fil ? "Sinusuri at inaaprubahan ng opisyal" : "Reviewed by an officer. Guided from the start."}</p>
        </div>

        <div className="application-panel overflow-hidden rounded-2xl bg-white text-slate-900">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-700"><MessageCircle className="h-5 w-5" aria-hidden="true" /></span><div><p className="text-xs font-bold uppercase tracking-wider text-slate-500">{fil ? "Magsimula rito" : "Let’s start here"}</p><h2 className="text-base font-bold text-[#0F3B7A]">{fil ? "Anong dokumento ang kailangan mo?" : "What do you need today?"}</h2></div></div>
          <div className="space-y-3 p-5 sm:p-6">
            <Link href="/apply?service=clearance" className="group flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-500 hover:bg-blue-50 hover:shadow-sm"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F3B7A] text-white"><FileCheck2 className="h-5 w-5" aria-hidden="true" /></span><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-[#0F3B7A]">Barangay Clearance</span><span className="mt-0.5 block text-xs leading-relaxed text-slate-600">{fil ? "Para sa trabaho o iba pang transaksyon" : "For employment and other transactions"}</span></span><ArrowRight className="h-4 w-4 shrink-0 text-[#2563EB] transition-transform group-hover:translate-x-1" aria-hidden="true" /></Link>
            <Link href="/apply?service=residency" className="group flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-400 hover:bg-slate-50 hover:shadow-sm"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0F3B7A]"><Home className="h-5 w-5" aria-hidden="true" /></span><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-[#0F3B7A]">{fil ? "Sertipiko ng Paninirahan" : "Certificate of Residency"}</span><span className="mt-0.5 block text-xs leading-relaxed text-slate-600">{fil ? "Patunay ng iyong paninirahan sa barangay" : "For confirmation of your barangay residence"}</span></span><ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1" aria-hidden="true" /></Link>
            <p className="flex items-start gap-2 pt-1 text-xs leading-relaxed text-slate-500"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />{fil ? "Hindi sigurado? Tutulungan ka ng guide sa susunod na screen." : "Not sure yet? Your guide will help on the next screen."}</p>
          </div>
          <div className="border-t border-amber-100 bg-amber-50 px-5 py-3 text-xs leading-relaxed text-amber-950 sm:px-6">{fil ? "Walang ID o kailangan ng assistance? May pathway para sa iyo." : "No ID or need a hand? There’s an assisted pathway for you."}</div>
        </div>
      </div>
    </section>

    <section id="how-it-works" aria-labelledby="story-heading">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-[.14em] text-[#2563EB]">{fil ? "Malinaw na susunod na hakbang" : "Know what comes next"}</p><h2 id="story-heading" className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F3B7A]">{fil ? "Isang request. Apat na malinaw na hakbang." : "One request. A clear path forward."}</h2></div><span className="text-xs font-medium text-slate-500">{fil ? "Online + sa barangay hall" : "Online + at the barangay hall"}</span></div>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{story.map((item, index) => <li key={item.title} className="group rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md"><div className="mb-4 flex items-center justify-between"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${index === 3 ? "bg-emerald-50 text-emerald-700" : index === 1 ? "bg-orange-50 text-orange-700" : "bg-blue-50 text-[#0F3B7A]"}`}><item.icon className="h-5 w-5" aria-hidden="true" /></span><span className="font-mono text-xs font-semibold text-slate-400">0{index + 1}</span></div><h3 className="text-sm font-bold text-[#0F3B7A]">{item.title}</h3><p className="mt-2 text-xs leading-relaxed text-slate-500">{item.body}</p></li>)}</ol>
    </section>
    <details className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm"><summary className="cursor-pointer font-semibold text-slate-600">About this demo &amp; privacy</summary><p className="mt-3 leading-relaxed text-slate-500">Use fictional details and sample documents only. Uploaded files are processed in memory. Fees are simulated at PHP 0. Issued PDFs are marked SAMPLE — NOT VALID. Business Permit and Locational Clearance questions receive guidance and referrals.</p><p className="mt-3"><Link href="/kiosk" className="font-medium text-blue-800 underline">Use the onsite kiosk</Link></p></details>
  </div></CivicShell>;
}
