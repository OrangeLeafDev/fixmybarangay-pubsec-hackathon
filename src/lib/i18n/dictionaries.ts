import type { ApplicationStatus, Lane, Language, TicketState } from "@/types";

export interface Dictionary {
  common: {
    skipToContent: string;
    languageLabel: string;
    english: string;
    filipino: string;
    syntheticBannerTitle: string;
    syntheticBannerBody: string;
    simulationBanner: string;
    loading: string;
    errorTitle: string;
    retry: string;
    signIn: string;
    register: string;
    signOut: string;
    endSession: string;
    disclaimer: string;
  };
  nav: {
    home: string;
    apply: string;
    track: string;
    kiosk: string;
    display: string;
    admin: string;
  };
  landing: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    startApplication: string;
    trackStatus: string;
    kioskMode: string;
    officerPortal: string;
    publicQueue: string;
    servicesHeading: string;
    requirementsLabel: string;
    assistedCalloutTitle: string;
    assistedCalloutBody: string;
    privacyTitle: string;
    privacyBody: string;
  };
  statuses: Record<ApplicationStatus, string>;
  ticketStates: Record<TicketState, string>;
  lanes: Record<Lane, string>;
  routes: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    applyTitle: string;
    applySubtitle: string;
    trackTitle: string;
    trackSubtitle: string;
    kioskTitle: string;
    kioskSubtitle: string;
    adminTitle: string;
    adminSubtitle: string;
    adminDetailTitle: string;
    adminDetailSubtitle: string;
    displayTitle: string;
    displaySubtitle: string;
    dev1Notice: string;
    dev2Notice: string;
  };
}

export const DICTIONARIES: Record<Language, Dictionary> = {
  en: {
    common: {
      skipToContent: "Skip to main content",
      languageLabel: "Language",
      english: "EN",
      filipino: "FIL",
      syntheticBannerTitle: "DEMO ENVIRONMENT",
      syntheticBannerBody:
        "Use fictional details and sample IDs only. Downloads are not valid for official use.",
      simulationBanner:
        "Local demo",
      loading: "Loading...",
      errorTitle: "Something went wrong",
      retry: "Retry",
      signIn: "Sign in",
      register: "Create account",
      signOut: "Sign out",
      endSession: "End Kiosk Session",
      disclaimer:
        "Fictional demo · No official endorsement · Downloads marked SAMPLE — NOT VALID",
    },
    nav: {
      home: "Home",
      apply: "Apply",
      track: "Track",
      kiosk: "Kiosk",
      display: "Public Queue",
      admin: "Officer Desk",
    },
    landing: {
      eyebrow: "Fictional Public Service Prototype",
      headline: "Pre-screened barangay documents with less waiting at the counter",
      subheadline:
        "Prepare your Barangay Clearance or Certificate of Residency draft ahead of time, confirm synthetic ID details, and check in onsite for human-verified issuance.",
      startApplication: "Start Application",
      trackStatus: "Track My Application",
      kioskMode: "Onsite Kiosk Mode",
      officerPortal: "Officer Dashboard",
      publicQueue: "Public Queue Display",
      servicesHeading: "Available Mock Services",
      requirementsLabel: "Requirements",
      assistedCalloutTitle: "No accepted ID or applying for a minor?",
      assistedCalloutBody:
        "Never turned away automatically. Select the guardian- or officer-assisted pathway—minors do not independently upload IDs.",
      privacyTitle: "Privacy & Security Notice",
      privacyBody:
        "Only service-specific fields are collected. Uploaded synthetic IDs are validated in memory and discarded immediately without raw image storage. AI guidance is advisory only; an authorized barangay officer verifies and issues every document.",
    },
    statuses: {
      draft: "Draft (Not Yet Onsite)",
      submitted: "Submitted Onsite",
      under_review: "Under Officer Review",
      returned: "Returned for Correction",
      rejected: "Rejected",
      approved: "Approved (Pending Issuance)",
      issued: "Issued (PDF Ready)",
    },
    ticketStates: {
      waiting: "Waiting",
      called: "Called",
      serving: "Serving",
      skipped: "Skipped",
      completed: "Completed",
      cancelled: "Cancelled",
    },
    lanes: {
      standard: "Standard",
      priority: "Priority",
      assistance: "Assistance",
    },
    routes: {
      loginTitle: "Citizen & Staff Sign In",
      loginSubtitle:
        "Authenticate with Firebase Auth or select a synthetic demo persona when running in local simulation mode.",
      registerTitle: "Create Citizen Account",
      registerSubtitle:
        "Register with a fictional demo email and password to prepare drafts and track your applications privately.",
      applyTitle: "Your application",
      applySubtitle:
        "A clear next step, from choosing your document to sending your request.",
      trackTitle: "My Applications & Queue Tracker",
      trackSubtitle:
        "Follow your request, respond to corrections, and download your issued document.",
      kioskTitle: "Onsite Self-Service Kiosk",
      kioskSubtitle:
        "Large-target assisted intake interface. Always press End Kiosk Session when finished to clear form data.",
      adminTitle: "Barangay Officer Queue & Review Desk",
      adminSubtitle:
        "Authorized staff workspace for onsite check-in, counter management, lane calling, and application review.",
      adminDetailTitle: "Officer Application Verification",
      adminDetailSubtitle:
        "Verify identity, residency, barangay records, simulated fee status, and issue the watermarked PDF.",
      displayTitle: "Public Queue Display",
      displaySubtitle:
        "Sanitized waiting area monitor showing only ticket numbers, counter assignments, and queue states.",
      dev1Notice:
        "Assigned to Developer 1 (Citizen UI, Guided Intake & AI Adapter).",
      dev2Notice:
        "Assigned to Developer 2 (Backend APIs, Queue Engine, Officer Desk, PDF & Public Display).",
    },
  },
  fil: {
    common: {
      skipToContent: "Tumalon sa pangunahing nilalaman",
      languageLabel: "Wika",
      english: "EN",
      filipino: "FIL",
      syntheticBannerTitle: "PARA SA DEMO LAMANG",
      syntheticBannerBody:
        "Gumamit lamang ng kathang-isip na detalye at sample ID. Hindi valid ang mga download para sa opisyal na paggamit.",
      simulationBanner:
        "Lokal na demo",
      loading: "Naglo-load...",
      errorTitle: "May naganap na error",
      retry: "Subukan muli",
      signIn: "Mag-sign in",
      register: "Gumawa ng account",
      signOut: "Mag-sign out",
      endSession: "Tapusin ang Kiosk Session",
      disclaimer:
        "Kathang-isip na hackathon prototype na sumasangguni sa mga prinsipyo ng RA 10173, DICT, ISO/IEC 27001/27701, at WCAG 2.2 AA. Hindi opisyal na sistema ng gobyerno. Lahat ng PDF ay may watermark na SAMPLE — NOT VALID.",
    },
    nav: {
      home: "Tahanan",
      apply: "Mag-apply",
      track: "Subaybayan",
      kiosk: "Kiosk",
      display: "Pampublikong Pila",
      admin: "Desk ng Opisyal",
    },
    landing: {
      eyebrow: "Kathang-isip na Serbisyong Pampubliko",
      headline: "Mas mabilis na serbisyong pambarangay sa tulong ng pre-screening",
      subheadline:
        "Ihanda nang maaga ang draft ng Barangay Clearance o Sertipiko ng Paninirahan, kumpirmahin ang synthetic ID, at magpa-check-in onsite para sa beripikasyon ng opisyal.",
      startApplication: "Magsimula ng Aplikasyon",
      trackStatus: "Subaybayan ang Aplikasyon",
      kioskMode: "Onsite Kiosk Mode",
      officerPortal: "Dashboard ng Opisyal",
      publicQueue: "Public Queue Display",
      servicesHeading: "Mga Serbisyong Pang-Demo",
      requirementsLabel: "Mga Kailangan",
      assistedCalloutTitle: "Walang tanggap na ID o para sa menor de edad?",
      assistedCalloutBody:
        "Hindi awtomatikong tatanggihan. Piliin ang assisted pathway ng guardian o opisyal—hindi kailangan ng menor de edad na mag-upload ng ID nang mag-isa.",
      privacyTitle: "Abiso sa Privacy at Seguridad",
      privacyBody:
        "Mga kailangang detalye lamang ang kinokolekta. Ang mga synthetic ID ay sinusuri sa memory at agad na binubura nang walang raw image storage. Gabay lamang ang AI; opisyal ng barangay ang nagbe-beripika at nag-iisyu ng dokumento.",
    },
    statuses: {
      draft: "Draft (Hindi Pa Onsite)",
      submitted: "Isinumite Onsite",
      under_review: "Sinusuri ng Opisyal",
      returned: "Ibinalik para Itama",
      rejected: "Tinanggihan",
      approved: "Aprubado (Naghihintay ng Isyu)",
      issued: "Na-isyu na (Handa ang PDF)",
    },
    ticketStates: {
      waiting: "Naghihintay",
      called: "Tinawag",
      serving: "Pinaglilingkuran",
      skipped: "Nilaktawan",
      completed: "Tapos na",
      cancelled: "Kinansela",
    },
    lanes: {
      standard: "Karaniwan",
      priority: "Prayoridad",
      assistance: "Asistensya",
    },
    routes: {
      loginTitle: "Mag-sign in (Mamamayan at Opisyal)",
      loginSubtitle:
        "Mag-authenticate gamit ang Firebase Auth o pumili ng synthetic demo persona sa local simulation mode.",
      registerTitle: "Gumawa ng Account ng Mamamayan",
      registerSubtitle:
        "Magrehistro gamit ang kathang-isip na email at password upang maghanda ng draft at pribadong masubaybayan ang aplikasyon.",
      applyTitle: "Ginabayang Aplikasyon ng Serbisyo",
      applySubtitle:
        "Pumili ng serbisyo, pathway ng aplikante, synthetic ID pre-screening, at i-save ang iyong draft.",
      trackTitle: "Aking mga Aplikasyon at Pila",
      trackSubtitle:
        "Pribadong view para sa iyong mga draft, ticket sa pila, mga kailangang itama, at na-isyung PDF.",
      kioskTitle: "Onsite Self-Service Kiosk",
      kioskSubtitle:
        "Malalaking pindutan para sa onsite intake. Laging pindutin ang Tapusin ang Kiosk Session pagkatapos gamitin.",
      adminTitle: "Desk ng Opisyal sa Pila at Pagsusuri",
      adminSubtitle:
        "Workspace ng awtorisadong opisyal para sa onsite check-in, pamamahala ng counter, pagtawag sa pila, at pag-review.",
      adminDetailTitle: "Beripikasyon ng Aplikasyon",
      adminDetailSubtitle:
        "Beripikahin ang pagkakakilanlan, paninirahan, rekord, bayad, at mag-isyu ng watermarked PDF.",
      displayTitle: "Pampublikong Monitor ng Pila",
      displaySubtitle:
        "Sanitized display na nagpapakita lamang ng numero ng ticket, counter, at estado ng pila.",
      dev1Notice:
        "Nakatalaga kay Developer 1 (Citizen UI, Guided Intake at AI Adapter).",
      dev2Notice:
        "Nakatalaga kay Developer 2 (Backend APIs, Queue Engine, Officer Desk, PDF at Public Display).",
    },
  },
};
