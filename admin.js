const ADMIN_PIN = "1234";
const SESSION_KEY = "fixmybarangay_admin_unlocked";
const LANG_KEY = "fixmybarangay_lang";

let currentLang = localStorage.getItem(LANG_KEY) || "taglish";
let selectedTicketId = null;

const I18N_ADMIN = {
  taglish: {
    protoBannerAdmin: "⚠️ PROTOTYPE · MOCK DATA",
    linkCitizen: "← Citizen Portal",
    btnResetDemo: "↺ I-reset",
    btnLock: "I-lock",
    adminTitle: "Fix My Barangay — Staff & Officer Portal",
    adminSubtitle: "Centralized Smart Queue, Assisted Walk-In at Human-in-the-Loop Verification",
    gateTitle: "Barangay Officer Sign-In (Prototype)",
    gateDesc: "I-enter ang demo Officer PIN (1234) para ma-access ang centralized queue at ma-approve ang draft clearances.",
    gatePinLbl: "Officer PIN",
    gateErr: "Maling PIN (demo PIN: 1234)",
    gateBtn: "Buksan ang Staff Dashboard",
    staffQueueTitle: "Centralized Smart Queue",
    staffSyncPill: "Live Sync (Lahat ng 4 Channels)",
    thTicket: "Ticket",
    thApplicant: "Aplikante (Mock)",
    thChannel: "Channel",
    thStage: "Status",
    thAction: "Aksyon",
    walkinTitle: "Assisted Walk-In Entry (Staff Mode)",
    privacyTitle: "Data Privacy Act Consent (RA 10173)",
    privacyNoticeStaff: "Nakuha ang Data Privacy Act (RA 10173) consent ng aplikante.",
    walkinCompleteLbl: "Kumpleto ang Requirements (Service Queue)",
    walkinBtn: "+ Idagdag sa Assisted Walk-In",
    officerTitle: "Officer Verification & Draft Clearance",
    officerBadge: "Human-in-the-Loop",
    officerHint: "Pumili ng aplikante sa pila para i-check ang mock ID, i-verify ang residency, at i-approve o ibalik ang draft clearance.",
    statWaiting: "Naghihintay",
    statServing: "Sineserbisyuhan",
    statCompleted: "Tapos na",
    statReturned: "Ibinalik (Kulang)",
    btnInspect: "Suriin",
    historyTitle: "Application History (Mga Nakaraang Aplikante)",
    btnExportCsv: "⬇ I-export ang CSV",
    thService: "Serbisyo",
    thProcessed: "Petsa",
    qrAdminTitle: "📱 Staff QR Tools (Ticket Scan & Poster)",
    qrAdminPill: "Mabilisang Lookup",
    btnQrLookup: "📷 I-scan / Hanapin ang Ticket",
    btnQrSimLatest: "I-simulate ang Scan (Latest)",
    qrPosterHint: "Kailangan ng Barangay Hall QR poster? Ibahagi ang index.html?mode=online&channel=qr",
    btnOpenQrPoster: "🖨️ Buksan ang QR Poster",
    phWalkinName: "Pangalan ng Aplikante (Synthetic)",
    phWalkinAddress: "Tirahan (hal. 123 Sample St.)",
    phWalkinReligion: "Relihiyon (hal. Roman Catholic)",
    phArchiveSearch: "Maghanap ng pangalan, ticket, o address...",
    phQrTicket: "I-scan / ilagay ang ticket code (hal. BC-021)",
    optAllServices: "Lahat ng Serbisyo",
    optMale: "Lalaki",
    optFemale: "Babae",
    optNoSay: "Ayaw sabihin",
    optSingle: "Walang asawa",
    optMarried: "Kasal",
    optWidowed: "Balo",
    optSeparated: "Hiwalay",
    offConfirmLbl: "Nasuri ko nang personal ang ID at kumpirmadong tugma sa aplikante",
    offConfirmErr: "Paki-check muna ang ID visual confirmation bago i-approve.",
    btnCallCounter: "Tawagin sa Counter",
    btnApproveDraft: "✓ I-verify at I-issue ang Draft",
    btnReturnInc: "↩ Ibalik (Kulang)",
    btnPrintPdf: "🖨️ I-print / I-save ang Draft PDF",
    lockedPill: "🔒 Naka-lock",
    unlockedPill: "🔓 Na-verify ang Officer"
  },
  en: {
    protoBannerAdmin: "⚠️ PROTOTYPE · MOCK DATA",
    linkCitizen: "← Citizen Portal",
    btnResetDemo: "↺ Reset",
    btnLock: "Lock",
    adminTitle: "Fix My Barangay — Staff & Officer Portal",
    adminSubtitle: "Centralized Smart Queue, Assisted Walk-In & Human-in-the-Loop Verification",
    gateTitle: "Barangay Officer Sign-In (Prototype)",
    gateDesc: "Enter the demo Officer PIN (1234) to access the centralized queue and approve draft clearances.",
    gatePinLbl: "Officer PIN",
    gateErr: "Invalid PIN (demo PIN: 1234)",
    gateBtn: "Unlock Staff Dashboard",
    staffQueueTitle: "Centralized Smart Queue",
    staffSyncPill: "Live Sync (All 4 Channels)",
    thTicket: "Ticket",
    thApplicant: "Applicant (Mock)",
    thChannel: "Channel",
    thStage: "Stage",
    thAction: "Action",
    walkinTitle: "Assisted Walk-In Entry (Staff Mode)",
    privacyTitle: "Data Privacy Act Consent (RA 10173)",
    privacyNoticeStaff: "Applicant Data Privacy Act (RA 10173) consent obtained.",
    walkinCompleteLbl: "Requirements Complete (Service Queue)",
    walkinBtn: "+ Add Assisted Walk-In",
    officerTitle: "Officer Verification & Draft Clearance",
    officerBadge: "Human-in-the-Loop",
    officerHint: "Select an applicant from the queue to inspect extracted mock ID fields, verify residency, and approve/return the draft clearance.",
    statWaiting: "Waiting",
    statServing: "Serving",
    statCompleted: "Completed",
    statReturned: "Returned (Incomplete)",
    btnInspect: "Inspect",
    historyTitle: "Application History (Past Applicants)",
    btnExportCsv: "⬇ Export CSV",
    thService: "Service",
    thProcessed: "Processed",
    qrAdminTitle: "📱 Staff QR Tools (Ticket Scan & Poster)",
    qrAdminPill: "Counter Fast-Lookup",
    btnQrLookup: "📷 Scan / Lookup Ticket",
    btnQrSimLatest: "Simulate Scan (Latest)",
    qrPosterHint: "Need a Barangay Hall poster? Share index.html?mode=online&channel=qr",
    btnOpenQrPoster: "🖨️ Open Printable QR Poster",
    phWalkinName: "Applicant Name (Synthetic)",
    phWalkinAddress: "Address (e.g. 123 Sample St.)",
    phWalkinReligion: "Religion (e.g. Roman Catholic)",
    phArchiveSearch: "Search name, ticket, or address...",
    phQrTicket: "Scan / enter ticket code (e.g. BC-021)",
    optAllServices: "All Services",
    optMale: "Male",
    optFemale: "Female",
    optNoSay: "Prefer not to say",
    optSingle: "Single",
    optMarried: "Married",
    optWidowed: "Widowed",
    optSeparated: "Separated",
    offConfirmLbl: "I visually inspected the ID and confirm it matches the applicant",
    offConfirmErr: "Please confirm you visually inspected the ID before approving.",
    btnCallCounter: "Call to Counter",
    btnApproveDraft: "✓ Human Verify & Issue Draft",
    btnReturnInc: "↩ Return (Incomplete)",
    btnPrintPdf: "🖨️ Print / Save Draft PDF",
    lockedPill: "🔒 Locked",
    unlockedPill: "🔓 Officer Verified"
  }
};

function applyI18n() {
  const dict = I18N_ADMIN[currentLang];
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
  const unlocked = sessionStorage.getItem(SESSION_KEY) === "1";
  const pill = document.getElementById("adminStatusPill");
  if (pill) pill.textContent = unlocked ? dict.unlockedPill : dict.lockedPill;
}

function setUnlocked(unlocked) {
  document.getElementById("pinGate").classList.toggle("hidden", unlocked);
  document.getElementById("adminDashboard").classList.toggle("hidden", !unlocked);
  document.getElementById("lockAdminBtn").classList.toggle("hidden", !unlocked);
  const pill = document.getElementById("adminStatusPill");
  pill.className = unlocked ? "pill pill-ok" : "pill pill-warn";
  pill.textContent = unlocked ? "🔓 Officer Verified" : "🔒 Locked";
  if (unlocked) renderStaffQueue();
}

function renderStaffQueue() {
  const q = BarangayStore.loadQueue();
  const waiting = q.filter(i => i.stage === "Waiting").length;
  const serving = q.filter(i => i.stage === "Serving").length;
  const completed = q.filter(i => i.stage === "Completed").length;
  const returned = q.filter(i => i.stage === "Returned").length;

  const dict = I18N_ADMIN[currentLang];
  document.getElementById("queueStats").innerHTML = `
    <div class="stat-card"><div class="stat-val">${waiting}</div><div class="stat-lbl">${dict.statWaiting}</div></div>
    <div class="stat-card"><div class="stat-val">${serving}</div><div class="stat-lbl">${dict.statServing}</div></div>
    <div class="stat-card"><div class="stat-val">${completed}</div><div class="stat-lbl">${dict.statCompleted}</div></div>
    <div class="stat-card"><div class="stat-val">${returned}</div><div class="stat-lbl">${dict.statReturned}</div></div>
  `;

  const esc = BarangayStore.escapeHtml;
  const tbody = document.getElementById("queueTableBody");
  tbody.innerHTML = q.map(item => {
    const pillCls = item.stage === "Completed" ? "pill-ok"
      : item.stage === "Serving" ? "pill-info"
      : item.stage === "Returned" ? "pill-danger"
      : "pill-warn";
    return `
      <tr>
        <td><strong>${esc(item.id)}</strong>${item.priority ? " ⭐" : ""}</td>
        <td>${esc(item.name)}<br><small class="muted">${esc(item.counter)}</small></td>
        <td>${esc(item.channel)}</td>
        <td><span class="pill ${pillCls}">${esc(item.stage)}</span></td>
        <td><button class="btn-secondary btn-sm review-btn" data-id="${esc(item.id)}" type="button">${esc(dict.btnInspect)}</button></td>
      </tr>
    `;
  }).join("");

  tbody.querySelectorAll(".review-btn").forEach(btn => {
    btn.addEventListener("click", () => renderOfficerReview(btn.dataset.id));
  });

  if (selectedTicketId) renderOfficerReview(selectedTicketId);
  renderArchiveTable();
}

function renderArchiveTable() {
  const tbody = document.getElementById("archiveTableBody");
  if (!tbody) return;
  const dict = I18N_ADMIN[currentLang];
  const search = (document.getElementById("archiveSearch")?.value || "").trim().toLowerCase();
  const svc = document.getElementById("archiveServiceFilter")?.value || "";
  const list = BarangayStore.loadArchive().filter(item => {
    const matchSvc = !svc || item.service === svc;
    const hay = `${item.id} ${item.name} ${item.address || ""} ${item.purpose || ""}`.toLowerCase();
    return matchSvc && (!search || hay.includes(search));
  });

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="muted" style="text-align:center;">No matching past applications.</td></tr>`;
    return;
  }

  const esc = BarangayStore.escapeHtml;
  tbody.innerHTML = list.map(item => `
    <tr>
      <td><strong>${esc(item.id)}</strong></td>
      <td>${esc(item.name)}<br><small class="muted">${esc(item.address || "")}</small></td>
      <td>${esc(item.service)}<br><small class="muted">${esc(item.purpose || "")}</small></td>
      <td><small class="muted">${esc(item.processedAt || "—")}</small></td>
      <td><button class="btn-secondary btn-sm arch-inspect-btn" data-id="${esc(item.id)}" type="button">${esc(dict.btnInspect)}</button></td>
    </tr>
  `).join("");

  tbody.querySelectorAll(".arch-inspect-btn").forEach(btn => {
    btn.addEventListener("click", () => renderOfficerReview(btn.dataset.id, true));
  });
}

function exportArchiveCsv() {
  const list = BarangayStore.loadArchive();
  const headers = ["Ticket", "Name", "Barangay", "Address", "BirthDate", "Sex", "CivilStatus", "Religion", "Service", "Purpose", "Channel", "PrivacyConsent", "ProcessedAt"];
  const rows = list.map(i => [
    i.id, i.name, i.barangay, i.address || "", i.birthDate || "", i.sex || "", i.civilStatus || "",
    i.religion || "", i.service, i.purpose || "", i.channel, i.privacyConsent || "RA 10173", i.processedAt || ""
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "application_history_synthetic.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function renderOfficerReview(ticketId, fromArchive = false) {
  selectedTicketId = ticketId;
  const q = BarangayStore.loadQueue();
  const arch = BarangayStore.loadArchive();
  const item = (fromArchive ? arch.find(i => i.id === ticketId) : q.find(i => i.id === ticketId)) || arch.find(i => i.id === ticketId);
  const box = document.getElementById("officerReviewBox");
  if (!item) return;

  const esc = BarangayStore.escapeHtml;
  const previewIdUrl = item.idDataUrl || BarangayStore.makeSampleIdDataUrl(item.name, "2028-05-12");

  box.innerHTML = `
    <div>
      <p><strong>${esc(item.id)}</strong> — ${esc(item.name)} (${esc(item.channel)})</p>
      <p class="muted">Service: ${esc(item.service)} (${esc(item.counter)}) · Purpose: ${esc(item.purpose)}</p>
      <p class="muted">Address: ${esc(item.address || "N/A")} · Birth Date: ${esc(item.birthDate || "N/A")}</p>
      <p class="muted">Sex: ${esc(item.sex || "N/A")} · Civil Status: ${esc(item.civilStatus || "N/A")} · Religion: ${esc(item.religion || "N/A")}</p>
      <p class="muted">ID Check: <strong>${esc(item.idStatus)}</strong></p>
      <p class="muted">Privacy Consent: <strong>✓ ${esc(item.privacyConsent || "RA 10173 (Recorded)")}</strong></p>
      <p class="muted">Applicant Note: "${esc(item.notes || "None")}"</p>
      <div class="id-inspect-box">
        <strong>Uploaded / Scanned Mock ID (${esc(item.idFileName || "Sample_Mock_ID.png")}):</strong>
        ${item.idFileName && item.idFileName.toLowerCase().endsWith(".pdf") && !item.idDataUrl
          ? `<p class="muted">📄 PDF uploaded: ${esc(item.idFileName)} (mock preview)</p>`
          : `<a href="${esc(previewIdUrl)}" target="_blank" rel="noopener" title="Open full size"><img class="id-preview" src="${esc(previewIdUrl)}" alt="Uploaded Mock ID" /></a>`
        }
      </div>
      ${item.signatureDataUrl ? `<p class="muted">Applicant Signature:<img class="sig-preview" src="${esc(item.signatureDataUrl)}" alt="Applicant signature" /></p>` : ""}
    </div>
    <label class="checkbox-inline" style="margin:8px 0;">
      <input id="offIdConfirmed" type="checkbox" ${item.officerApproved ? "checked" : ""} />
      <span>${esc(I18N_ADMIN[currentLang].offConfirmLbl)}</span>
    </label>
    <div id="offConfirmErr" class="form-error hidden"></div>
    <div class="actions-row" style="margin:10px 0;">
      <button id="offServeBtn" class="btn-secondary btn-sm" type="button">${esc(I18N_ADMIN[currentLang].btnCallCounter)}</button>
      <button id="offApproveBtn" class="btn-primary btn-sm" type="button">${esc(I18N_ADMIN[currentLang].btnApproveDraft)}</button>
      <button id="offReturnBtn" class="btn-danger btn-sm" type="button">${esc(I18N_ADMIN[currentLang].btnReturnInc)}</button>
    </div>
    <div id="clearancePreview"></div>
  `;

  document.getElementById("offServeBtn").onclick = () => updateStage(ticketId, "Serving", item.officerApproved);
  document.getElementById("offApproveBtn").onclick = () => {
    const err = document.getElementById("offConfirmErr");
    if (!document.getElementById("offIdConfirmed").checked) {
      err.textContent = I18N_ADMIN[currentLang].offConfirmErr;
      err.classList.remove("hidden");
      return;
    }
    err.classList.add("hidden");
    updateStage(ticketId, "Completed", true);
  };
  document.getElementById("offReturnBtn").onclick = () => updateStage(ticketId, "Returned", false);

  if (item.officerApproved) {
    document.getElementById("clearancePreview").innerHTML = `
      <div class="clearance-doc">
        <h4>Republic of the Philippines · ${esc(item.barangay)}</h4>
        <p style="text-align:center;"><strong>BARANGAY CLEARANCE (DRAFT)</strong></p>
        <p>TO WHOM IT MAY CONCERN:</p>
        <p>This is to certify that <strong>${esc(item.name)}</strong>, born <strong>${esc(item.birthDate || "N/A")}</strong> (${esc(item.sex || "N/A")}, ${esc(item.civilStatus || "N/A")}, ${esc(item.religion || "N/A")}), is a bona fide resident of <strong>${esc(item.address || item.barangay)}</strong>, ${esc(item.barangay)}, per synthetic record check (${esc(item.idStatus)}).</p>
        <p>Issued upon request for <strong>${esc(item.purpose)}</strong> purposes. (Grounded in Mock Brgy. Rules § 1.1–2.1)</p>
        ${item.signatureDataUrl ? `<img class="clearance-sig" src="${esc(item.signatureDataUrl)}" alt="Applicant signature" /><div class="muted">Applicant Signature</div>` : ""}
        <p class="muted" style="margin-top:14px;">Verified by: Officer (Human-in-the-Loop) · Ticket ${esc(item.id)}</p>
      </div>
      <div class="actions-row" style="margin-top:10px;">
        <button class="btn-secondary btn-sm" type="button" onclick="window.print()">${esc(I18N_ADMIN[currentLang].btnPrintPdf)}</button>
      </div>
    `;
  }
}

function updateStage(ticketId, stage, approved) {
  const q = BarangayStore.loadQueue();
  const idx = q.findIndex(i => i.id === ticketId);
  if (idx === -1) return;
  q[idx].stage = stage;
  q[idx].officerApproved = approved;
  BarangayStore.saveQueue(q);
  if (stage === "Completed" && approved) {
    BarangayStore.upsertArchive({ ...q[idx], processedAt: new Date().toLocaleString() });
  }
  renderStaffQueue();
}

document.addEventListener("DOMContentLoaded", () => {
  applyI18n();
  setUnlocked(sessionStorage.getItem(SESSION_KEY) === "1");

  document.getElementById("pinForm").addEventListener("submit", e => {
    e.preventDefault();
    const val = document.getElementById("pinInput").value.trim();
    if (val === ADMIN_PIN) {
      sessionStorage.setItem(SESSION_KEY, "1");
      document.getElementById("pinError").classList.add("hidden");
      setUnlocked(true);
    } else {
      document.getElementById("pinError").classList.remove("hidden");
    }
  });

  document.getElementById("lockAdminBtn").addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    setUnlocked(false);
  });

  document.querySelectorAll(".lang-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      currentLang = btn.dataset.lang;
      localStorage.setItem(LANG_KEY, currentLang);
      applyI18n();
      if (sessionStorage.getItem(SESSION_KEY) === "1") renderStaffQueue();
    });
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    BarangayStore.resetQueue();
    renderStaffQueue();
  });

  document.getElementById("archiveSearch")?.addEventListener("input", renderArchiveTable);
  document.getElementById("archiveServiceFilter")?.addEventListener("change", renderArchiveTable);
  document.getElementById("exportArchiveBtn")?.addEventListener("click", exportArchiveCsv);

  function lookupTicketCode(rawCode) {
    const code = (rawCode || "").trim().toUpperCase();
    const msg = document.getElementById("qrLookupMsg");
    if (!code) return;
    const q = BarangayStore.loadQueue();
    const arch = BarangayStore.loadArchive();
    const foundQ = q.find(i => i.id.toUpperCase() === code);
    const foundA = arch.find(i => i.id.toUpperCase() === code);
    if (foundQ) {
      renderOfficerReview(foundQ.id, false);
      msg.textContent = `✓ Loaded active ticket ${foundQ.id} (${foundQ.name}) for Officer Verification.`;
    } else if (foundA) {
      renderOfficerReview(foundA.id, true);
      msg.textContent = `✓ Loaded archived ticket ${foundA.id} (${foundA.name}) from Application History.`;
    } else {
      msg.textContent = `✗ Ticket "${code}" not found in active queue or history.`;
    }
  }

  document.getElementById("qrLookupForm")?.addEventListener("submit", e => {
    e.preventDefault();
    lookupTicketCode(document.getElementById("qrTicketInput").value);
  });

  document.getElementById("qrSimLatestBtn")?.addEventListener("click", () => {
    const q = BarangayStore.loadQueue();
    const target = [...q].reverse().find(i => i.stage !== "Completed") || q[q.length - 1];
    if (target) {
      document.getElementById("qrTicketInput").value = target.id;
      lookupTicketCode(target.id);
    }
  });

  document.getElementById("walkinForm").addEventListener("submit", e => {
    e.preventDefault();
    const errEl = document.getElementById("walkinFormError");
    errEl.textContent = "";
    errEl.classList.add("hidden");

    const name = document.getElementById("walkinName").value.trim();
    const address = document.getElementById("walkinAddress").value.trim();
    const birthDate = document.getElementById("walkinBirthDate").value;
    const religion = document.getElementById("walkinReligion").value.trim();

    if (!name || !address || !birthDate || !religion || !document.getElementById("walkinPrivacyConsent").checked) {
      errEl.textContent = currentLang === "taglish"
        ? "Pakikumpleto po lahat ng fields at RA 10173 consent bago i-add."
        : "Please complete all fields and RA 10173 consent before adding.";
      errEl.classList.remove("hidden");
      return;
    }

    const q = BarangayStore.loadQueue();
    const service = document.getElementById("walkinService").value;
    const complete = document.getElementById("walkinComplete").checked;
    const item = {
      id: BarangayStore.nextTicketId(q),
      name,
      barangay: "Barangay Central (Sample)",
      address,
      birthDate,
      sex: document.getElementById("walkinSex").value,
      civilStatus: document.getElementById("walkinCivilStatus").value,
      religion,
      service,
      counter: BarangayStore.counterFor(service),
      purpose: "Walk-in Request",
      channel: "Assisted Walk-in",
      stage: complete ? "Waiting" : "Returned",
      idStatus: complete ? "Staff-assisted mock ID check" : "Incomplete docs",
      privacyConsent: `RA 10173 (${new Date().toLocaleTimeString()})`,
      signatureDataUrl: "",
      officerApproved: false,
      notes: "Encoded by Barangay Staff",
      priority: true
    };
    q.push(item);
    BarangayStore.saveQueue(q);
    document.getElementById("walkinName").value = "";
    document.getElementById("walkinAddress").value = "";
    document.getElementById("walkinPrivacyConsent").checked = false;
    errEl.classList.add("hidden");
    renderStaffQueue();
  });

  BarangayStore.onQueueSync(() => {
    if (sessionStorage.getItem(SESSION_KEY) === "1") {
      renderStaffQueue();
    }
  });
});
