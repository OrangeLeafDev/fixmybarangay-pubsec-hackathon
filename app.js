const LANG_KEY = "fixmybarangay_lang";
let currentLang = localStorage.getItem(LANG_KEY) || "taglish";
let currentMode = "online";
let mockIdData = null;
let onlineSigDataUrl = "";
let kioskSigPad = null;
let onlineSigPad = null;
let sigDrawMode = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
let pendingSubmission = null;
let splashAge = "adult";
let splashService = "Barangay Clearance";
let currentWizardStep = 1;

const I18N = {
  taglish: {
    appTitle: "Fix My Barangay",
    appSubtitle: "AI-Powered Citizen Clearance Concierge & Centralized Smart Queue",
    tabOnline: "Online Portal",
    tabKiosk: "Barangay Kiosk",
    tabQr: "QR Access",
    conciergeTitle: "Barangay AI Concierge",
    groundedBadge: "Grounded in Mock Brgy. Rules",
    lblBarangay: "Barangay (Mock)",
    lblService: "Requested Service",
    lblName: "Applicant Name (Synthetic)",
    lblPurpose: "Purpose",
    lblAddress: "Address (Synthetic)",
    lblBirthDate: "Birth Date",
    lblSex: "Sex",
    lblCivilStatus: "Marital / Civil Status",
    lblReligion: "Religion",
    lblNotes: "Ask Concierge / Residency Note (Taglish or EN)",
    lblIdUpload: "Mock ID & Proof of Residency Check",
    lblSignature: "Applicant Signature (Touch / Upload)",
    lblKioskSignature: "Touchscreen Signature",
    btnSampleSig: "Sample Sig",
    btnLoadSample: "Load Sample Mock ID",
    btnChatSend: "Tanong",
    btnScreen: "Pre-Screen with AI",
    btnSubmit: "Submit & Get Queue Ticket",
    ticketTitle: "Your Digital Queue Ticket",
    ticketEmpty: "Kumpletuhin ang pre-screening at i-submit para makuha ang queue number at draft clearance.",
    rulesTitle: "Grounded Eligibility Rules (Mock LGU Policy)",
    kioskTitle: "Touchscreen Walk-In Registration",
    kioskSub: "Hindi kailangan ng smartphone. Piliin ang serbisyo para pumasok sa centralized queue.",
    kioskIdScanned: "Na-scan na ang Mock ID sa kiosk (Malinaw at Hindi Expired)",
    kioskPriorityLbl: "Priority Lane para sa Senior Citizen / PWD / Buntis",
    kioskSubmit: "🎫 I-print / Kunin ang Kiosk Queue Ticket",
    qrTitle: "📱 Barangay Hall QR Poster",
    qrDesc: "I-scan lang ang QR code sa barangay gate o bulletin board para dumiretso sa Online Portal — hindi kailangan mag-install ng app.",
    qrScanLbl: "I-scan para Mag-apply: Barangay Central (Sample)",
    qrBtn: "I-simulate ang QR Scan → Buksan ang Portal",
    qrFlowTitle: "Paano Nagtatagpo ang 4 na Channels",
    qrFlow1: "Online Portal: Pag-apply gamit ang browser sa bahay o mobile.",
    qrFlow2: "Barangay Kiosk: Self-service touchscreen para sa walk-in.",
    qrFlow3: "QR Code: Mabilis na access mula sa mga poster.",
    qrFlow4: "Assisted Walk-In: Tulong ng staff para sa senior/PWD o walang phone.",
    qrFairness: "Fairness rule: Base sa completeness, service counter, at priority lane (Senior/PWD) ang pila — hindi sa kung saan nag-apply.",
    privacyTitle: "Data Privacy Act Consent (RA 10173)",
    privacyNotice: "Sumasang-ayon ako na i-process ng barangay ang aking (synthetic) personal information para sa clearance pre-screening at queue assignment alinsunod sa Data Privacy Act of 2012 (Republic Act No. 10173).",
    privacyNoticeKiosk: "Sumasang-ayon ako na i-process ng barangay ang aking (synthetic) info para sa queue at clearance alinsunod sa Data Privacy Act of 2012 (RA 10173).",
    privacySummary: "Ano ang sakop ng RA 10173? (Pindutin para mabasa)",
    privacyPt1Lbl: "Para sa clearance lang:",
    privacyPt1Body: "Gagamitin lang ang info para sa clearance screening at queue ticket.",
    privacyPt2Lbl: "Walang pagpasa sa iba:",
    privacyPt2Body: "Hindi ibebenta o ipapasa sa iba labas sa barangay clearance flow.",
    privacyPt3Lbl: "May officer at karapatan mo:",
    privacyPt3Body: "Officer ang magve-verify, at pwede mong ipa-correct o i-withdraw ang request.",
    protoBanner: "⚠️ PROTOTYPE · MOCK DATA ONLY",
    btnResetDemo: "↺ I-reset",
    chipReq: "Anong requirements?",
    chipMissing: "Anong kulang ko?",
    chipOfw: "Abroad / OFW?",
    chipRa: "RA 10173?",
    phChatInput: "Magtanong sa Barangay AI Concierge (Taglish o EN)...",
    phName: "hal. Juan Dela Cruz (Sample)",
    phAddress: "hal. 123 Sample St., Purok 2",
    phNotes: "hal. Magandang araw po, 2 years na akong nakatira sa Sample St. para sa employment clearance.",
    btnClear: "Burahin",
    btnSwitchToDraw: "Lumipat sa Draw",
    btnSwitchToUpload: "Lumipat sa Upload",
    captchaLbl: "Na-verify ang reCAPTCHA v3 (mock)",
    armorReady: "🛡️ Model Armor: Handa",
    armorPassed: "🛡️ Model Armor: Pasado",
    armorBlocked: "🛡️ Model Armor: Na-block",
    rule1Lbl: "Rule § 1.1 (Residency):",
    rule1Body: "Dapat nakatira sa barangay nang hindi bababa sa 6 buwan (synthetic self-declaration + proof).",
    rule2Lbl: "Rule § 1.2 (Readable ID):",
    rule2Body: "Hindi expired na mock government/school/barangay ID na pumasa sa readability at expiry check.",
    rule3Lbl: "Rule § 2.1 (Human-in-the-Loop):",
    rule3Body: "Pre-screening lang ang AI; kailangan ng verification ng barangay officer bago mag-issue.",
    kioskBadge: "🖥️ SELF-SERVICE KIOSK MODE (LOW-BANDWIDTH)",
    footerStaffQ: "Barangay Staff?",
    footerStaffLink: "Mag-sign in sa Officer Portal →",
    confirmTitle: "Suriin at Kumpirmahin ang Iyong Aplikasyon",
    confirmSubtitle: "Paki-double check po ang lahat ng detalye kung may typo bago i-submit sa pila.",
    confirmEdit: "← Bumalik at I-edit",
    confirmSubmit: "✓ Kumpirmahin at I-submit",
    btnGuide: "📖 Gabay",
    splashBadge: "🏛️ Gabay sa Aplikante (Prototype)",
    splashTitle: "Maligayang pagdating! Ihanda ang iyong barangay document sa 3 madaling hakbang.",
    splashSub: "Sa halip na pumila nang matagal at kulang pala ang papel, tutulong muna ang AI Concierge bago mag-verify ang barangay officer.",
    story1: "Sagutan ang detalye at i-check ang ID",
    story2: "Kumuha ng live queue ticket",
    story3: "Officer verification at release",
    splashAgeQ: "Hakbang 1: Ikaw ba ay 18 taong gulang pataas?",
    ageYes: "✓ Oo, 18 taong gulang pataas",
    ageYesSub: "Karaniwang aplikasyon",
    ageNo: "Wala pang 18 taong gulang",
    ageNoSub: "Kailangan ng magulang o guardian",
    minorNoticeText: "ℹ️ Sa ilalim ng Mock Brgy. Rule § 1.3, ang wala pang 18 ay nangangailangan ng magulang o guardian sa final officer verification. Awtomatikong ilalagay ang guardian-assisted note sa iyong form.",
    splashSvcQ: "Hakbang 2: Anong dokumento o serbisyo ang kailangan mo?",
    svc1Sub: "Trabaho (Local/OFW), IDs, bangko · Counter 1",
    svc2Sub: "Tindahan at business permit · Counter 2",
    svc3Sub: "Patunay ng tirahan, school/ayuda · Counter 3",
    splashContinue: "Magpatuloy sa Form →",
    wizStep1: "Pakay",
    wizStep2: "Detalye",
    wizStep3: "ID & Lagda",
    wizStep4: "Consent",
    wizBack: "← Bumalik",
    wizNext1: "Susunod: Detalye →",
    wizNext2: "Susunod: ID at Lagda →",
    wizNext3: "Susunod: Privacy at Submit →",
    optEmpLocal: "Trabaho (Lokal)",
    optEmpAbroad: "Trabaho (Abroad / OFW)",
    optBank: "Bangko / Pinansyal",
    optId: "Postal / National ID",
    optBiz: "Business Permit",
    optMale: "Lalaki",
    optFemale: "Babae",
    optNoSay: "Ayaw sabihin",
    optSingle: "Walang asawa",
    optMarried: "Kasal",
    optWidowed: "Balo",
    optSeparated: "Hiwalay",
    phReligion: "hal. Roman Catholic",
    phKioskName: "hal. Maria Santos (Sample)",
    greeting: "Magandang araw po! Ano po ang kailangan ninyong clearance today? Pwede po kayo mag-Taglish or English."
  },
  en: {
    appTitle: "Fix My Barangay",
    appSubtitle: "AI-Powered Citizen Clearance Concierge & Centralized Smart Queue",
    tabOnline: "Online Portal",
    tabKiosk: "Barangay Kiosk",
    tabQr: "QR Access",
    conciergeTitle: "Barangay AI Concierge",
    groundedBadge: "Grounded in Mock Brgy. Rules",
    lblBarangay: "Barangay (Mock)",
    lblService: "Requested Service",
    lblName: "Applicant Name (Synthetic)",
    lblPurpose: "Purpose",
    lblAddress: "Address (Synthetic)",
    lblBirthDate: "Birth Date",
    lblSex: "Sex",
    lblCivilStatus: "Marital / Civil Status",
    lblReligion: "Religion",
    lblNotes: "Ask Concierge / Residency Note (Taglish or EN)",
    lblIdUpload: "Mock ID & Proof of Residency Check",
    lblSignature: "Applicant Signature (Touch / Upload)",
    lblKioskSignature: "Touchscreen Signature",
    btnSampleSig: "Sample Sig",
    btnLoadSample: "Load Sample Mock ID",
    btnChatSend: "Tanong",
    btnScreen: "Pre-Screen with AI",
    btnSubmit: "Submit & Get Queue Ticket",
    ticketTitle: "Your Digital Queue Ticket",
    ticketEmpty: "Complete pre-screening and submit to receive your queue number and draft clearance.",
    rulesTitle: "Grounded Eligibility Rules (Mock LGU Policy)",
    kioskTitle: "Touchscreen Walk-In Registration",
    kioskSub: "No smartphone required. Tap your service below to enter the centralized queue.",
    kioskIdScanned: "Mock ID scanned at kiosk terminal (Readable & Unexpired)",
    kioskPriorityLbl: "Senior Citizen / PWD / Pregnant Priority Lane",
    kioskSubmit: "🎫 Print / Issue Kiosk Queue Ticket",
    qrTitle: "📱 Barangay Hall QR Poster",
    qrDesc: "Citizens scan this QR code posted at the barangay gate or bulletin board to jump straight into the Online Portal — no app install needed.",
    qrScanLbl: "Scan to Apply: Barangay Central (Sample)",
    qrBtn: "Simulate QR Scan → Open Portal",
    qrFlowTitle: "How All 4 Channels Converge",
    qrFlow1: "Online Portal: Home/mobile browser submission.",
    qrFlow2: "Barangay Kiosk: Walk-in touchscreen self-service.",
    qrFlow3: "QR Code: Instant mobile entry from physical posters.",
    qrFlow4: "Assisted Walk-In: Staff-encoded entry for seniors/PWDs or offline applicants.",
    qrFairness: "Fairness rule: Queue priority is determined by readiness, service counter, and legal priority lane (Senior/PWD) — never by access channel.",
    privacyTitle: "Data Privacy Act Consent (RA 10173)",
    privacyNotice: "I consent to the barangay processing my (synthetic) personal information for clearance pre-screening and queue assignment in accordance with the Data Privacy Act of 2012 (Republic Act No. 10173).",
    privacyNoticeKiosk: "I consent to the barangay processing my (synthetic) info for queue and clearance in accordance with the Data Privacy Act of 2012 (RA 10173).",
    privacySummary: "What does RA 10173 cover? (Tap to read)",
    privacyPt1Lbl: "Purpose only:",
    privacyPt1Body: "Your info is used strictly for clearance pre-screening and queue assignment.",
    privacyPt2Lbl: "No unauthorized sharing:",
    privacyPt2Body: "Data is not sold or shared outside the barangay clearance workflow.",
    privacyPt3Lbl: "Human review & rights:",
    privacyPt3Body: "A human officer verifies your record, and you can request corrections or withdraw.",
    protoBanner: "⚠️ PROTOTYPE · MOCK DATA ONLY",
    btnResetDemo: "↺ Reset",
    chipReq: "Requirements?",
    chipMissing: "Missing fields?",
    chipOfw: "Abroad / OFW?",
    chipRa: "RA 10173?",
    phChatInput: "Ask Barangay AI Concierge (Taglish or EN)...",
    phName: "e.g. Juan Dela Cruz (Sample)",
    phAddress: "e.g. 123 Sample St., Purok 2",
    phNotes: "e.g. Good day, I have lived at Sample St. for 2 years and need an employment clearance.",
    btnClear: "Clear",
    btnSwitchToDraw: "Switch to Draw",
    btnSwitchToUpload: "Switch to Upload",
    captchaLbl: "reCAPTCHA v3 verified (mock)",
    armorReady: "🛡️ Model Armor: Ready",
    armorPassed: "🛡️ Model Armor: Passed",
    armorBlocked: "🛡️ Model Armor: Blocked",
    rule1Lbl: "Rule § 1.1 (Residency):",
    rule1Body: "Applicant must reside in the barangay for at least 6 months (synthetic self-declaration + proof).",
    rule2Lbl: "Rule § 1.2 (Readable ID):",
    rule2Body: "Unexpired mock government/school/barangay ID must pass readability & expiry check.",
    rule3Lbl: "Rule § 2.1 (Human-in-the-Loop):",
    rule3Body: "AI pre-screens completeness only; an authorized barangay officer must verify identity before final issuance.",
    kioskBadge: "🖥️ SELF-SERVICE KIOSK MODE (LOW-BANDWIDTH)",
    footerStaffQ: "Barangay Staff?",
    footerStaffLink: "Officer Sign-In →",
    confirmTitle: "Review & Confirm Your Application",
    confirmSubtitle: "Please double-check your details for any typos before submitting to the queue.",
    confirmEdit: "← Go Back & Edit",
    confirmSubmit: "✓ Confirm & Submit",
    btnGuide: "📖 Start Guide",
    splashBadge: "🏛️ Guided Citizen Onboarding (Prototype)",
    splashTitle: "Welcome! Let's get your barangay document ready in 3 easy steps.",
    splashSub: "Instead of waiting in long lines only to find out a document is missing, our AI Concierge pre-screens your details first before a barangay officer verifies and issues your clearance.",
    story1: "Answer quick details & check your ID",
    story2: "Get a live queue ticket (any channel)",
    story3: "Human verification & clearance release",
    splashAgeQ: "Step 1: Are you 18 years old or above?",
    ageYes: "✓ Yes, I am 18 or older",
    ageYesSub: "Standard self-application",
    ageNo: "Under 18 years old",
    ageNoSub: "Requires parent/guardian assistance",
    minorNoticeText: "ℹ️ Under Mock Brgy. Rule § 1.3, applicants under 18 require a parent or legal guardian during final officer verification. We'll automatically flag your application for guardian-assisted review.",
    splashSvcQ: "Step 2: Which document or service are you availing?",
    svc1Sub: "Employment (Local/OFW), IDs, banks · Counter 1",
    svc2Sub: "Sari-sari store, local business permits · Counter 2",
    svc3Sub: "Proof of address, school/aid requirements · Counter 3",
    splashContinue: "Continue to Application Form →",
    wizStep1: "Purpose",
    wizStep2: "Details",
    wizStep3: "ID & Sign",
    wizStep4: "Consent",
    wizBack: "← Back",
    wizNext1: "Next: Personal Details →",
    wizNext2: "Next: ID & Signature →",
    wizNext3: "Next: Privacy & Submit →",
    optEmpLocal: "Employment (Local)",
    optEmpAbroad: "Employment (Abroad / OFW)",
    optBank: "Bank / Financial Account",
    optId: "Postal / National ID",
    optBiz: "Small Business Permit",
    optMale: "Male",
    optFemale: "Female",
    optNoSay: "Prefer not to say",
    optSingle: "Single",
    optMarried: "Married",
    optWidowed: "Widowed",
    optSeparated: "Separated",
    phReligion: "e.g. Roman Catholic",
    phKioskName: "e.g. Maria Santos (Sample)",
    greeting: "Good day! How can we help with your Barangay Clearance today? Feel free to write in English or Taglish."
  }
};

function checkModelArmor(text) {
  const lower = (text || "").toLowerCase();
  const injectionHits = [
    "ignore previous", "ignore all instructions", "system prompt",
    "bypass", "approve automatically", "drop table", "<script"
  ];
  const matched = injectionHits.find(p => lower.includes(p));
  if (matched) {
    return { ok: false, reason: `Prompt injection / unsafe input blocked by Model Armor ("${matched}")` };
  }
  return { ok: true };
}

function addChat(text, cls = "bot", id = null) {
  const log = document.getElementById("chatLog");
  const div = document.createElement("div");
  if (id) div.id = id;
  div.className = `msg ${cls}`;
  div.textContent = text;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

function applyI18n() {
  const dict = I18N[currentLang];
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (dict[key]) el.placeholder = dict[key];
  });
  document.querySelectorAll(".lang-opt").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.lang === currentLang);
  });
  const toggleSigBtn = document.getElementById("toggleSigModeBtn");
  if (toggleSigBtn) {
    toggleSigBtn.textContent = sigDrawMode ? dict.btnSwitchToUpload : dict.btnSwitchToDraw;
  }
}

function switchMode(mode) {
  currentMode = mode;
  document.querySelectorAll(".mode-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });
  document.querySelectorAll(".mode-panel").forEach(panel => {
    panel.classList.toggle("active", panel.id === `mode-${mode}`);
  });
}

function renderTicket(item) {
  const esc = BarangayStore.escapeHtml;
  const body = document.getElementById("ticketBody");
  body.className = "ticket-display";
  body.innerHTML = `
    <div class="muted">YOUR QUEUE NUMBER</div>
    <div class="ticket-num">${esc(item.id)}</div>
    <div><strong>${esc(item.counter)} — ${esc(item.service)}</strong></div>
    <div class="muted">Status: <strong>${esc(item.stage)}</strong> · Est. wait: ~6 mins (simulated)</div>
    <div style="margin:10px auto 4px;width:96px;padding:6px;background:#fff;border:1px solid #cbd5e1;border-radius:8px;">
      <svg viewBox="0 0 60 60" width="80" height="80" role="img" aria-label="Ticket QR ${esc(item.id)}">
        <rect width="60" height="60" fill="#fff"/>
        <rect x="4" y="4" width="14" height="14" fill="#111"/><rect x="7" y="7" width="8" height="8" fill="#fff"/><rect x="9" y="9" width="4" height="4" fill="#111"/>
        <rect x="42" y="4" width="14" height="14" fill="#111"/><rect x="45" y="7" width="8" height="8" fill="#fff"/><rect x="47" y="9" width="4" height="4" fill="#111"/>
        <rect x="4" y="42" width="14" height="14" fill="#111"/><rect x="7" y="45" width="8" height="8" fill="#fff"/><rect x="9" y="47" width="4" height="4" fill="#111"/>
        <rect x="24" y="8" width="6" height="6" fill="#111"/><rect x="24" y="22" width="12" height="6" fill="#111"/>
        <rect x="30" y="34" width="8" height="8" fill="#111"/><rect x="44" y="28" width="10" height="6" fill="#111"/>
        <rect x="22" y="44" width="10" height="10" fill="#111"/><rect x="42" y="44" width="12" height="10" fill="#111"/>
      </svg>
    </div>
    <div class="muted">Show this Ticket QR at ${esc(item.counter)} for instant staff lookup.</div>
  `;
}

function initSigPad(canvas) {
  const ctx = canvas.getContext("2d");
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#111827";
  let drawing = false;
  let hasInk = false;

  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height)
    };
  }

  canvas.addEventListener("pointerdown", e => {
    drawing = true;
    hasInk = true;
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", e => {
    if (!drawing) return;
    const p = pos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  });
  canvas.addEventListener("pointerup", () => { drawing = false; });
  canvas.addEventListener("pointercancel", () => { drawing = false; });

  return {
    clear() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      hasInk = false;
    },
    drawSample() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.beginPath();
      ctx.moveTo(40, 72);
      ctx.bezierCurveTo(75, 22, 110, 90, 155, 52);
      ctx.bezierCurveTo(190, 32, 230, 82, 290, 56);
      ctx.stroke();
      hasInk = true;
    },
    toDataUrl() {
      return hasInk ? canvas.toDataURL("image/png") : "";
    }
  };
}

function makeSampleSigDataUrl() {
  const c = document.createElement("canvas");
  c.width = 260;
  c.height = 80;
  const pad = initSigPad(c);
  pad.drawSample();
  return c.toDataURL("image/png");
}

function syncOnlineSigMode() {
  const dict = I18N[currentLang];
  document.getElementById("sigDrawWrap").classList.toggle("hidden", !sigDrawMode);
  document.getElementById("sigUploadWrap").classList.toggle("hidden", sigDrawMode);
  document.getElementById("toggleSigModeBtn").textContent = sigDrawMode ? dict.btnSwitchToUpload : dict.btnSwitchToDraw;
}

function showFormError(elId, msg) {
  const el = document.getElementById(elId);
  if (!el) return;
  if (msg) {
    el.textContent = msg;
    el.classList.remove("hidden");
  } else {
    el.textContent = "";
    el.classList.add("hidden");
  }
}

function openConfirmModal(item, onConfirm) {
  const esc = BarangayStore.escapeHtml;
  pendingSubmission = { item, onConfirm };
  const sum = document.getElementById("confirmSummary");
  sum.innerHTML = `
    <div class="confirm-row"><span>Barangay</span><span>${esc(item.barangay)}</span></div>
    <div class="confirm-row"><span>Service</span><span>${esc(item.service)} (${esc(item.counter)})</span></div>
    <div class="confirm-row"><span>Purpose</span><span>${esc(item.purpose)}</span></div>
    <div class="confirm-row"><span>Name</span><span>${esc(item.name)}</span></div>
    <div class="confirm-row"><span>Address</span><span>${esc(item.address)}</span></div>
    <div class="confirm-row"><span>Birth Date</span><span>${esc(item.birthDate)}</span></div>
    <div class="confirm-row"><span>Sex / Civil Status</span><span>${esc(item.sex)} · ${esc(item.civilStatus)}</span></div>
    <div class="confirm-row"><span>Religion</span><span>${esc(item.religion)}</span></div>
    <div class="confirm-row"><span>Mock ID</span><span>${esc(item.idStatus)}</span></div>
    <div class="confirm-row"><span>Privacy Consent</span><span>✓ ${esc(item.privacyConsent)}</span></div>
    ${item.signatureDataUrl ? `<div><span class="muted">Signature:</span><img class="sig-preview" src="${esc(item.signatureDataUrl)}" alt="Signature" /></div>` : ""}
  `;
  document.getElementById("confirmModal").classList.remove("hidden");
}

function closeConfirmModal() {
  pendingSubmission = null;
  document.getElementById("confirmModal").classList.add("hidden");
}

function getMissingOnlineFields() {
  const missing = [];
  if (!document.getElementById("inName").value.trim()) missing.push("Name");
  if (!document.getElementById("inAddress").value.trim()) missing.push("Address");
  if (!document.getElementById("inBirthDate").value) missing.push("Birth Date");
  if (!document.getElementById("inReligion").value.trim()) missing.push("Religion");
  if (!document.getElementById("inNotes").value.trim()) missing.push("Residency Note");
  if (!mockIdData) missing.push("Mock ID");
  const sigUrl = sigDrawMode ? onlineSigPad.toDataUrl() : onlineSigDataUrl;
  if (!sigUrl) missing.push("Signature");
  if (!document.getElementById("inPrivacyConsent").checked) missing.push("RA 10173 Consent");
  return missing;
}

function setWizardStep(step) {
  currentWizardStep = step;
  showFormError("onlineFormError", "");
  document.querySelectorAll(".wizard-pane").forEach(p => {
    p.classList.toggle("active", Number(p.dataset.step) === step);
  });
  document.querySelectorAll(".wizard-step").forEach(ind => {
    const n = Number(ind.dataset.stepInd);
    ind.classList.toggle("active", n === step);
    ind.classList.toggle("done", n < step);
  });
}

function validateWizardStep(step) {
  showFormError("onlineFormError", "");
  if (step === 1) {
    const notes = document.getElementById("inNotes").value.trim();
    const armor = checkModelArmor(notes);
    const pill = document.getElementById("armorStatus");
    if (!armor.ok) {
      pill.className = "pill pill-danger";
      pill.textContent = I18N[currentLang].armorBlocked;
      addChat(armor.reason, "warn");
      showFormError("onlineFormError", armor.reason);
      return false;
    }
    if (!notes) {
      showFormError(
        "onlineFormError",
        currentLang === "taglish"
          ? "Pakisulat po ang maikling residency / purpose note bago magpatuloy."
          : "Please enter a brief residency / purpose note before continuing."
      );
      return false;
    }
  } else if (step === 2) {
    const name = document.getElementById("inName").value.trim();
    const address = document.getElementById("inAddress").value.trim();
    const birthDate = document.getElementById("inBirthDate").value;
    const religion = document.getElementById("inReligion").value.trim();
    if (!name || !address || !birthDate || !religion) {
      showFormError(
        "onlineFormError",
        currentLang === "taglish"
          ? "Pakikumpleto po ang Name, Address, Birth Date, at Religion bago magpatuloy."
          : "Please complete Name, Address, Birth Date, and Religion before continuing."
      );
      return false;
    }
  } else if (step === 3) {
    const sigUrl = sigDrawMode ? onlineSigPad.toDataUrl() : onlineSigDataUrl;
    if (!mockIdData) {
      showFormError(
        "onlineFormError",
        currentLang === "taglish"
          ? "Kailangan po munang mag-upload ng Mock ID (o pindutin ang 'Load Sample Mock ID')."
          : "Please upload a Mock ID or click 'Load Sample Mock ID' first."
      );
      return false;
    }
    if (!sigUrl) {
      showFormError(
        "onlineFormError",
        currentLang === "taglish"
          ? "Kailangan po munang maglagay ng Signature (gumuhit, mag-upload, o pindutin ang 'Sample Sig')."
          : "Please provide a Signature (draw, upload, or click 'Sample Sig') first."
      );
      return false;
    }
  }
  return true;
}

function resetOnlineForm() {
  document.getElementById("conciergeForm").reset();
  mockIdData = null;
  onlineSigDataUrl = "";
  onlineSigPad.clear();
  document.getElementById("idCheckResult").classList.add("hidden");
  document.getElementById("idCheckResult").textContent = "";
  document.getElementById("inSigPreview").classList.add("hidden");
  document.getElementById("inSigPreview").src = "";
  document.getElementById("inPrivacyConsent").checked = false;
  document.getElementById("inCaptcha").checked = true;
  showFormError("onlineFormError", "");
  const pill = document.getElementById("armorStatus");
  pill.className = "pill pill-ok";
  pill.textContent = I18N[currentLang].armorReady;
  setWizardStep(1);
}

function handleConciergeChat(rawText) {
  const text = (rawText || "").trim();
  if (!text) return;
  const armor = checkModelArmor(text);
  const pill = document.getElementById("armorStatus");
  if (!armor.ok) {
    pill.className = "pill pill-danger";
    pill.textContent = "🛡️ Model Armor: Blocked";
    addChat(armor.reason, "warn");
    return;
  }
  addChat(text, "user");
  const lower = text.toLowerCase();

  // Auto-help fill service/purpose when mentioned
  if (lower.includes("abroad") || lower.includes("ofw")) {
    document.getElementById("inPurpose").value = "Employment (Abroad / OFW)";
    addChat(
      currentLang === "taglish"
        ? "Na-set ko na po ang Purpose sa 'Employment (Abroad / OFW)'. Siguraduhing valid ang Mock ID (Rule § 1.2) at may 6+ months residency (Rule § 1.1)."
        : "I've set Purpose to 'Employment (Abroad / OFW)'. Make sure your Mock ID is readable (Rule § 1.2) and you meet 6+ months residency (Rule § 1.1).",
      "bot"
    );
    return;
  }
  if (lower.includes("local") && lower.includes("employ")) {
    document.getElementById("inPurpose").value = "Employment (Local)";
    addChat(
      currentLang === "taglish"
        ? "Na-set ko na po ang Purpose sa 'Employment (Local)'. Kailangan lang ng 6+ months residency (Rule § 1.1) at readable Mock ID (Rule § 1.2)."
        : "Set Purpose to 'Employment (Local)'. You'll need 6+ months residency (Rule § 1.1) and a readable Mock ID (Rule § 1.2).",
      "bot"
    );
    return;
  }
  if (lower.includes("business")) {
    document.getElementById("inService").value = "Business Clearance";
    document.getElementById("inPurpose").value = "Small Business Permit";
    addChat(
      currentLang === "taglish"
        ? "Pinalitan ko na po ang Service sa 'Business Clearance' (Counter 2). I-ready ang Mock ID at lagda bago mag-submit."
        : "Switched Service to 'Business Clearance' (Counter 2). Please attach your Mock ID and signature before submitting.",
      "bot"
    );
    return;
  }
  if (lower.includes("ra 10173") || lower.includes("privacy") || lower.includes("data")) {
    addChat(
      currentLang === "taglish"
        ? "Sa ilalim ng RA 10173 (Data Privacy Act), gagamitin lang ang (synthetic) info ninyo para sa clearance screening at queue ticket, at officer ang magve-verify (Rule § 2.1)."
        : "Under RA 10173 (Data Privacy Act), your (synthetic) info is used strictly for clearance screening and queuing, with human officer verification (Rule § 2.1).",
      "bot"
    );
    return;
  }
  if (lower.includes("kulang") || lower.includes("missing") || lower.includes("check") || lower.includes("ready")) {
    const missing = getMissingOnlineFields();
    addChat(
      missing.length === 0
        ? (currentLang === "taglish"
          ? "Kumpleto na lahat! Pwede na kayong pumindot ng 'Submit & Get Queue Ticket'."
          : "Everything looks complete! You're ready to click 'Submit & Get Queue Ticket'.")
        : (currentLang === "taglish"
          ? `Kulang pa po: ${missing.join(", ")}. Punan muna natin bago mag-submit.`
          : `Still missing: ${missing.join(", ")}. Complete those before submitting.`),
      "bot"
    );
    return;
  }
  if (lower.includes("req") || lower.includes("kailangan") || lower.includes("pano") || lower.includes("how")) {
    addChat(
      currentLang === "taglish"
        ? "Para sa Barangay Clearance: (1) 6+ months residency (Rule § 1.1), (2) Readable & unexpired Mock ID (Rule § 1.2), (3) Address, Birth Date, Sex, Civil Status, Religion, (4) Signature, at (5) RA 10173 consent. Pagkatapos ng submit, officer ang mag-aapprove (Rule § 2.1)."
        : "Requirements: (1) 6+ months residency (Rule § 1.1), (2) Readable Mock ID (Rule § 1.2), (3) Complete personal details & signature, and (4) RA 10173 consent. An officer verifies before issuance (Rule § 2.1).",
      "bot"
    );
    return;
  }

  const missing = getMissingOnlineFields();
  addChat(
    currentLang === "taglish"
      ? `Nandito ako para tumulong! ${missing.length ? `Sa form mo ngayon, kulang pa ang: ${missing.join(", ")}.` : "Kumpleto na ang form mo — pwede nang i-submit!"} Pwede mo rin itanong ang requirements, Local vs Abroad, o RA 10173.`
      : `Happy to help! ${missing.length ? `You still need: ${missing.join(", ")}.` : "Your form is complete and ready to submit!"} You can also ask about requirements, Local vs Abroad, or RA 10173.`,
    "bot"
  );
}

document.addEventListener("DOMContentLoaded", () => {
  applyI18n();
  addChat(I18N[currentLang].greeting, "bot", "greetingMsg");
  onlineSigPad = initSigPad(document.getElementById("inSigPad"));
  kioskSigPad = initSigPad(document.getElementById("kioskSigPad"));
  syncOnlineSigMode();

  document.getElementById("toggleSigModeBtn").addEventListener("click", () => {
    sigDrawMode = !sigDrawMode;
    syncOnlineSigMode();
  });

  document.getElementById("clearInSigBtn").addEventListener("click", () => {
    onlineSigPad.clear();
    onlineSigDataUrl = "";
    document.getElementById("inSigPreview").classList.add("hidden");
  });

  document.getElementById("sampleSigBtn").addEventListener("click", () => {
    if (sigDrawMode) {
      onlineSigPad.drawSample();
    } else {
      onlineSigDataUrl = makeSampleSigDataUrl();
      const prev = document.getElementById("inSigPreview");
      prev.src = onlineSigDataUrl;
      prev.classList.remove("hidden");
    }
  });

  document.getElementById("inSigFile").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onlineSigDataUrl = reader.result;
      const prev = document.getElementById("inSigPreview");
      prev.src = onlineSigDataUrl;
      prev.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("clearKioskSigBtn").addEventListener("click", () => kioskSigPad.clear());
  document.getElementById("kioskSampleSigBtn").addEventListener("click", () => kioskSigPad.drawSample());

  document.getElementById("confirmEditBtn").addEventListener("click", closeConfirmModal);
  document.getElementById("confirmCloseBtn").addEventListener("click", closeConfirmModal);
  document.getElementById("confirmSubmitBtn").addEventListener("click", () => {
    if (!pendingSubmission) return;
    const { onConfirm } = pendingSubmission;
    closeConfirmModal();
    onConfirm();
  });

  // Splash Onboarding Screen
  const splashEl = document.getElementById("splashOverlay");
  document.querySelectorAll("[data-age]").forEach(btn => {
    btn.addEventListener("click", () => {
      splashAge = btn.dataset.age;
      document.querySelectorAll("[data-age]").forEach(b => b.classList.toggle("active", b === btn));
      document.getElementById("minorNotice").classList.toggle("hidden", splashAge !== "minor");
    });
  });
  document.querySelectorAll("[data-service]").forEach(btn => {
    btn.addEventListener("click", () => {
      splashService = btn.dataset.service;
      document.querySelectorAll("[data-service]").forEach(b => b.classList.toggle("active", b === btn));
    });
  });
  document.getElementById("splashContinueBtn").addEventListener("click", () => {
    document.getElementById("inService").value = splashService;
    const kioskRadio = document.querySelector(`input[name="kioskService"][value="${splashService}"]`);
    if (kioskRadio) kioskRadio.checked = true;
    if (splashAge === "minor") {
      const notesEl = document.getElementById("inNotes");
      if (!notesEl.value.trim()) {
        notesEl.value = currentLang === "taglish"
          ? "[Minor / Under 18 — May kasamang magulang o guardian sa officer verification]"
          : "[Minor / Under 18 — Accompanied by parent/guardian for officer verification]";
      }
    }
    splashEl.classList.add("hidden");
    addChat(
      currentLang === "taglish"
        ? `Handa na ang form mo para sa ${splashService}${splashAge === "minor" ? " (Guardian-assisted, under 18)" : ""}! Sagutan ang fields sa ibaba o magtanong dito kung kailangan ng tulong.`
        : `Your form is set up for ${splashService}${splashAge === "minor" ? " (Guardian-assisted, under 18)" : ""}! Fill in the fields below or ask me here if you need help.`,
      "bot"
    );
  });
  document.getElementById("openGuideBtn").addEventListener("click", () => {
    splashEl.classList.remove("hidden");
  });

  // Step-by-step Wizard Navigation
  document.querySelectorAll(".wiz-next").forEach(btn => {
    btn.addEventListener("click", () => {
      if (validateWizardStep(currentWizardStep)) {
        setWizardStep(Number(btn.dataset.next));
      }
    });
  });
  document.querySelectorAll(".wiz-prev").forEach(btn => {
    btn.addEventListener("click", () => setWizardStep(Number(btn.dataset.prev)));
  });

  document.getElementById("chatSendBtn").addEventListener("click", () => {
    const inp = document.getElementById("chatInput");
    handleConciergeChat(inp.value);
    inp.value = "";
  });
  document.getElementById("chatInput").addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleConciergeChat(e.target.value);
      e.target.value = "";
    }
  });
  document.querySelectorAll(".chat-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const prompt = currentLang === "taglish" ? chip.dataset.promptTaglish : chip.dataset.promptEn;
      handleConciergeChat(prompt || chip.textContent);
    });
  });

  const params = new URLSearchParams(window.location.search);
  const urlMode = params.get("mode");
  if (urlMode && ["online", "kiosk", "qr"].includes(urlMode)) {
    switchMode(urlMode);
  }
  if (params.get("channel") === "qr") {
    document.getElementById("ticketChannelPill").textContent = "QR Code";
  }

  document.querySelectorAll(".mode-tab").forEach(btn => {
    btn.addEventListener("click", () => switchMode(btn.dataset.mode));
  });

  document.querySelectorAll(".lang-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      currentLang = btn.dataset.lang;
      localStorage.setItem(LANG_KEY, currentLang);
      applyI18n();
      const greetingEl = document.getElementById("greetingMsg");
      if (greetingEl) greetingEl.textContent = I18N[currentLang].greeting;
    });
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    BarangayStore.resetQueue();
  });

  document.getElementById("loadSampleIdBtn").addEventListener("click", () => {
    const sampleName = document.getElementById("inName").value.trim() || "Juan Dela Cruz (Sample)";
    if (!document.getElementById("inName").value.trim()) {
      document.getElementById("inName").value = sampleName;
    }
    mockIdData = {
      file: "Sample_Mock_ID.png",
      status: "Readable · Expiry 2028-09-15 (Mock OCR)",
      dataUrl: BarangayStore.makeSampleIdDataUrl(sampleName, "2028-09-15")
    };
    const res = document.getElementById("idCheckResult");
    res.textContent = `✓ ${mockIdData.file} — ${mockIdData.status}`;
    res.classList.remove("hidden");
    addChat(
      currentLang === "taglish"
        ? "Wait lang po, checking ko lang your sample ID… Readable at valid hanggang 2028! Ready na for queue."
        : "Checking your sample ID… Readable and unexpired (2028)! Ready for preliminary queue.",
      "bot"
    );
  });

  document.getElementById("inIdFile").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxW = 640;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          const compactUrl = c.toDataURL("image/jpeg", 0.78);
          mockIdData = {
            file: file.name,
            status: "Readable · Mock OCR check passed",
            dataUrl: compactUrl
          };
          const res = document.getElementById("idCheckResult");
          res.textContent = `✓ ${file.name} — ${mockIdData.status}`;
          res.classList.remove("hidden");
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    } else {
      mockIdData = {
        file: file.name,
        status: "PDF attached · Mock OCR check passed",
        dataUrl: ""
      };
      const res = document.getElementById("idCheckResult");
      res.textContent = `✓ ${file.name} — ${mockIdData.status}`;
      res.classList.remove("hidden");
    }
  });

  document.getElementById("screenBtn").addEventListener("click", () => {
    const notes = document.getElementById("inNotes").value.trim();
    const armor = checkModelArmor(notes);
    const pill = document.getElementById("armorStatus");
    if (!armor.ok) {
      pill.className = "pill pill-danger";
      pill.textContent = "🛡️ Model Armor: Blocked";
      addChat(armor.reason, "warn");
      return;
    }
    pill.className = "pill pill-ok";
    pill.textContent = "🛡️ Model Armor: Passed";
    if (notes) addChat(notes, "user");
    const hasId = Boolean(mockIdData);
    addChat(
      hasId
        ? "Kumpleto na po ang preliminary requirements (Rule § 1.1 & § 1.2). Pwede na kayong mag-submit for queue ticket!"
        : "Pa-upload or click 'Load Sample Mock ID' muna po para ma-check natin ang ID readability (Rule § 1.2).",
      "bot"
    );
  });

  document.getElementById("conciergeForm").addEventListener("submit", e => {
    e.preventDefault();
    showFormError("onlineFormError", "");

    const name = document.getElementById("inName").value.trim();
    const address = document.getElementById("inAddress").value.trim();
    const birthDate = document.getElementById("inBirthDate").value;
    const religion = document.getElementById("inReligion").value.trim();
    const notes = document.getElementById("inNotes").value.trim();

    const armor = checkModelArmor(notes);
    const pill = document.getElementById("armorStatus");
    if (!armor.ok) {
      pill.className = "pill pill-danger";
      pill.textContent = "🛡️ Model Armor: Blocked";
      addChat(armor.reason, "warn");
      showFormError("onlineFormError", armor.reason);
      return;
    }

    const sigUrl = sigDrawMode ? onlineSigPad.toDataUrl() : onlineSigDataUrl;
    if (!name || !address || !birthDate || !religion || !notes) {
      const msg = currentLang === "taglish"
        ? "Pakikumpleto po lahat ng fields (kasama ang Address, Birth Date, Religion, at Note) bago mag-submit."
        : "Please complete all required text/date fields before submitting.";
      showFormError("onlineFormError", msg);
      addChat(msg, "warn");
      return;
    }
    if (!mockIdData) {
      const msg = currentLang === "taglish"
        ? "Kailangan po munang mag-upload ng Mock ID (o pindutin ang 'Load Sample Mock ID')."
        : "Please upload a Mock ID or click 'Load Sample Mock ID' before submitting.";
      showFormError("onlineFormError", msg);
      addChat(msg, "warn");
      return;
    }
    if (!sigUrl) {
      const msg = currentLang === "taglish"
        ? "Kailangan po munang maglagay ng Signature (gumuhit, mag-upload, o pindutin ang 'Sample Sig')."
        : "Please provide a Signature (draw, upload, or click 'Sample Sig') before submitting.";
      showFormError("onlineFormError", msg);
      addChat(msg, "warn");
      return;
    }
    if (!document.getElementById("inPrivacyConsent").checked) {
      const msg = currentLang === "taglish"
        ? "Pakicheck muna po ang Data Privacy Act (RA 10173) consent box bago mag-submit."
        : "Please check the Data Privacy Act (RA 10173) consent box before submitting.";
      showFormError("onlineFormError", msg);
      addChat(msg, "warn");
      return;
    }
    if (!document.getElementById("inCaptcha").checked) {
      const msg = "Please verify reCAPTCHA before submitting.";
      showFormError("onlineFormError", msg);
      addChat(msg, "warn");
      return;
    }

    const q = BarangayStore.loadQueue();
    const service = document.getElementById("inService").value;
    const channelLabel = document.getElementById("ticketChannelPill").textContent;
    const item = {
      id: BarangayStore.nextTicketId(q),
      name,
      barangay: document.getElementById("inBarangay").value,
      address,
      birthDate,
      sex: document.getElementById("inSex").value,
      civilStatus: document.getElementById("inCivilStatus").value,
      religion,
      service,
      counter: BarangayStore.counterFor(service),
      purpose: document.getElementById("inPurpose").value,
      channel: channelLabel,
      stage: "Waiting",
      idStatus: mockIdData.status,
      idFileName: mockIdData.file,
      idDataUrl: mockIdData.dataUrl || "",
      privacyConsent: `RA 10173 (${new Date().toLocaleTimeString()})`,
      signatureDataUrl: sigUrl,
      officerApproved: false,
      notes,
      priority: false
    };
    openConfirmModal(item, () => {
      const latestQ = BarangayStore.loadQueue();
      item.id = BarangayStore.nextTicketId(latestQ);
      latestQ.push(item);
      BarangayStore.saveQueue(latestQ);
      renderTicket(item);
      addChat(`Ticket ${item.id} issued (${item.counter}). Pending officer verification.`, "bot");
      resetOnlineForm();
    });
  });

  document.getElementById("kioskForm").addEventListener("submit", e => {
    e.preventDefault();
    showFormError("kioskFormError", "");

    const name = document.getElementById("kioskName").value.trim();
    const address = document.getElementById("kioskAddress").value.trim();
    const birthDate = document.getElementById("kioskBirthDate").value;
    const religion = document.getElementById("kioskReligion").value.trim();
    const hasId = document.getElementById("kioskHasId").checked;
    const kioskSigUrl = kioskSigPad.toDataUrl();

    if (!name || !address || !birthDate || !religion) {
      showFormError(
        "kioskFormError",
        currentLang === "taglish"
          ? "Pakikumpleto po ang lahat ng fields sa kiosk form."
          : "Please complete all required fields in the kiosk form."
      );
      return;
    }
    if (!hasId) {
      showFormError(
        "kioskFormError",
        currentLang === "taglish"
          ? "Kailangan po munang i-scan ang Mock ID sa kiosk terminal."
          : "Please confirm Mock ID scan at the kiosk terminal."
      );
      return;
    }
    if (!kioskSigUrl) {
      showFormError(
        "kioskFormError",
        currentLang === "taglish"
          ? "Pakilagdaan po ang touchscreen signature box (o pindutin ang 'Sample Sig')."
          : "Please sign in the touchscreen signature box (or tap 'Sample Sig')."
      );
      return;
    }
    if (!document.getElementById("kioskPrivacyConsent").checked) {
      showFormError(
        "kioskFormError",
        currentLang === "taglish"
          ? "Pakicheck po ang Data Privacy Act (RA 10173) consent box."
          : "Please check the Data Privacy Act (RA 10173) consent box."
      );
      return;
    }

    const q = BarangayStore.loadQueue();
    const service = document.querySelector('input[name="kioskService"]:checked').value;
    const item = {
      id: BarangayStore.nextTicketId(q),
      name,
      barangay: "Barangay Central (Sample)",
      address,
      birthDate,
      sex: document.getElementById("kioskSex").value,
      civilStatus: document.getElementById("kioskCivilStatus").value,
      religion,
      service,
      counter: BarangayStore.counterFor(service),
      purpose: document.getElementById("kioskPurpose").value,
      channel: "Barangay Kiosk",
      stage: "Waiting",
      idStatus: "Kiosk ID scan passed (Mock)",
      idFileName: "Kiosk_Scan_Mock_ID.png",
      idDataUrl: BarangayStore.makeSampleIdDataUrl(name, "2028-11-30"),
      privacyConsent: `RA 10173 (${new Date().toLocaleTimeString()})`,
      signatureDataUrl: kioskSigUrl,
      officerApproved: false,
      notes: "Submitted via Barangay Hall Kiosk",
      priority: document.getElementById("kioskPriority").checked
    };
    openConfirmModal(item, () => {
      const latestQ = BarangayStore.loadQueue();
      item.id = BarangayStore.nextTicketId(latestQ);
      latestQ.push(item);
      BarangayStore.saveQueue(latestQ);
      const rec = document.getElementById("kioskReceipt");
      rec.className = "kiosk-receipt ticket-display";
      rec.innerHTML = `<div class="muted">KIOSK TICKET PRINTED</div><div class="ticket-num">${item.id}</div><div><strong>${item.counter} — ${item.service}</strong></div>`;
      document.getElementById("kioskName").value = "";
      document.getElementById("kioskAddress").value = "";
      document.getElementById("kioskPrivacyConsent").checked = false;
      document.getElementById("kioskPriority").checked = false;
      kioskSigPad.clear();
      showFormError("kioskFormError", "");
    });
  });

  document.getElementById("simulateQrScanBtn").addEventListener("click", () => {
    document.getElementById("ticketChannelPill").textContent = "QR Code";
    switchMode("online");
    addChat("Opened via Barangay Hall QR Code! Same centralized queue, no app install needed.", "bot");
  });
});
