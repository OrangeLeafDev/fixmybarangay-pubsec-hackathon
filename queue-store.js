(function (global) {
  const STORAGE_KEY = "fixmybarangay_queue_v1";
  const ARCHIVE_KEY = "fixmybarangay_archive_v1";
  const channelSync = "BroadcastChannel" in global ? new BroadcastChannel("fixmybarangay_sync") : null;

  const SEED_ARCHIVE = [
    {
      id: "BC-018",
      name: "Carlo Mendoza (Sample)",
      barangay: "Barangay Central (Sample)",
      address: "12 Narra St., Purok 1",
      birthDate: "1993-07-18",
      sex: "Male",
      civilStatus: "Single",
      religion: "Roman Catholic",
      service: "Barangay Clearance",
      counter: "Counter 1",
      purpose: "Employment (Local)",
      channel: "Online Portal",
      stage: "Completed",
      idStatus: "Readable · Expiry 2028-02-10",
      privacyConsent: "RA 10173 (Recorded)",
      signatureDataUrl: "",
      officerApproved: true,
      processedAt: "2026-12-08 09:42",
      notes: "Verified at Counter 1."
    },
    {
      id: "BC-019",
      name: "Marites Villanueva (Sample)",
      barangay: "Barangay Central (Sample)",
      address: "45 Sampaguita Ave., Purok 4",
      birthDate: "1984-11-05",
      sex: "Female",
      civilStatus: "Married",
      religion: "Roman Catholic",
      service: "Business Clearance",
      counter: "Counter 2",
      purpose: "Small Business Permit",
      channel: "Barangay Kiosk",
      stage: "Completed",
      idStatus: "Kiosk ID scan passed (Mock)",
      privacyConsent: "RA 10173 (Recorded)",
      signatureDataUrl: "",
      officerApproved: true,
      processedAt: "2026-12-08 14:15",
      notes: "Sari-sari store renewal (mock)."
    },
    {
      id: "BC-020",
      name: "Ramon Bautista (Sample)",
      barangay: "Barangay Central (Sample)",
      address: "88 Acacia Rd., Purok 2",
      birthDate: "1991-03-27",
      sex: "Male",
      civilStatus: "Married",
      religion: "Protestant / Christian",
      service: "Barangay Clearance",
      counter: "Counter 1",
      purpose: "Employment (Abroad / OFW)",
      channel: "QR Code",
      stage: "Completed",
      idStatus: "Readable · Expiry 2029-01-20",
      privacyConsent: "RA 10173 (Recorded)",
      signatureDataUrl: "",
      officerApproved: true,
      processedAt: "2026-12-09 08:50",
      notes: "OFW documentation clearance."
    }
  ];

  const SEED_QUEUE = [
    {
      id: "BC-021",
      name: "Elena Reyes (Sample)",
      barangay: "Barangay Central (Sample)",
      address: "104 Sample St., Purok 1",
      birthDate: "1996-04-12",
      sex: "Female",
      civilStatus: "Single",
      religion: "Roman Catholic",
      service: "Barangay Clearance",
      counter: "Counter 1",
      purpose: "Employment (Local)",
      channel: "Online Portal",
      stage: "Serving",
      idStatus: "Readable · Expiry 2028-05-12",
      privacyConsent: "RA 10173 (Recorded)",
      signatureDataUrl: "",
      officerApproved: true,
      notes: "2 years residency at Sample Ave.",
      priority: false
    },
    {
      id: "BC-022",
      name: "Roberto Cruz (Sample)",
      barangay: "Barangay Central (Sample)",
      address: "28 Demo Rd., Purok 3",
      birthDate: "1989-09-21",
      sex: "Male",
      civilStatus: "Married",
      religion: "Roman Catholic",
      service: "Business Clearance",
      counter: "Counter 2",
      purpose: "Small Business Permit",
      channel: "Barangay Kiosk",
      stage: "Waiting",
      idStatus: "Readable · Expiry 2027-11-01",
      privacyConsent: "RA 10173 (Recorded)",
      signatureDataUrl: "",
      officerApproved: false,
      notes: "Kiosk scan completed.",
      priority: false
    },
    {
      id: "BC-023",
      name: "Lola Nena (Sample)",
      barangay: "Barangay Central (Sample)",
      address: "7 Mabuhay Alley, Purok 2",
      birthDate: "1955-02-03",
      sex: "Female",
      civilStatus: "Widowed",
      religion: "Iglesia ni Cristo",
      service: "Certificate of Residency",
      counter: "Counter 3",
      purpose: "Postal / National ID",
      channel: "Assisted Walk-in",
      stage: "Waiting",
      idStatus: "Staff-verified mock ID",
      privacyConsent: "RA 10173 (Recorded)",
      signatureDataUrl: "",
      officerApproved: false,
      notes: "Senior Citizen priority lane.",
      priority: true
    }
  ];

  function loadQueue() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_QUEUE));
    return [...SEED_QUEUE];
  }

  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function saveQueue(q) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(q));
    } catch (err) {
      console.warn("Queue storage limit reached:", err);
    }
    if (channelSync) channelSync.postMessage({ type: "queue_updated" });
  }

  function loadArchive() {
    try {
      const raw = localStorage.getItem(ARCHIVE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    localStorage.setItem(ARCHIVE_KEY, JSON.stringify(SEED_ARCHIVE));
    return [...SEED_ARCHIVE];
  }

  function saveArchive(list) {
    localStorage.setItem(ARCHIVE_KEY, JSON.stringify(list));
    if (channelSync) channelSync.postMessage({ type: "queue_updated" });
  }

  function upsertArchive(item) {
    const list = loadArchive();
    const record = {
      ...item,
      processedAt: item.processedAt || new Date().toLocaleString()
    };
    const idx = list.findIndex(x => x.id === item.id);
    if (idx >= 0) list[idx] = record;
    else list.unshift(record);
    saveArchive(list);
    return list;
  }

  function resetQueue() {
    saveQueue([...SEED_QUEUE]);
    saveArchive([...SEED_ARCHIVE]);
    return [...SEED_QUEUE];
  }

  function nextTicketId(q) {
    const nums = q.map(item => parseInt(String(item.id).replace(/\D+/g, ""), 10) || 20);
    const next = Math.max(23, ...nums) + 1;
    return `BC-${String(next).padStart(3, "0")}`;
  }

  function counterFor(service) {
    if (service.includes("Business")) return "Counter 2";
    if (service.includes("Residency")) return "Counter 3";
    return "Counter 1";
  }

  function onQueueSync(handler) {
    if (channelSync) {
      channelSync.onmessage = () => handler();
    }
    global.addEventListener("storage", e => {
      if (e.key === STORAGE_KEY) handler();
    });
  }

  function makeSampleIdDataUrl(name = "Juan Dela Cruz (Sample)", expiry = "2028-09-15") {
    if (typeof document === "undefined") return "";
    const c = document.createElement("canvas");
    c.width = 360;
    c.height = 200;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f0f7ff";
    ctx.fillRect(0, 0, 360, 200);
    ctx.strokeStyle = "#1a56db";
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 352, 192);
    ctx.fillStyle = "#1a56db";
    ctx.fillRect(4, 4, 352, 34);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText("SAMPLE MOCK BARANGAY ID (NOT VALID)", 14, 25);
    ctx.fillStyle = "#dbeafe";
    ctx.fillRect(16, 52, 78, 96);
    ctx.fillStyle = "#1e3a8a";
    ctx.font = "12px sans-serif";
    ctx.fillText("PHOTO", 34, 104);
    ctx.fillStyle = "#111827";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(String(name).slice(0, 26), 108, 72);
    ctx.font = "12px sans-serif";
    ctx.fillText("ID No: SAMPLE-2026-001", 108, 98);
    ctx.fillText("Barangay Central (Mock)", 108, 120);
    ctx.fillText(`Valid Until: ${expiry}`, 108, 142);
    ctx.fillStyle = "rgba(220, 38, 38, 0.25)";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("SYNTHETIC MOCK ID", 75, 182);
    return c.toDataURL("image/png");
  }

  global.BarangayStore = {
    loadQueue,
    saveQueue,
    loadArchive,
    saveArchive,
    upsertArchive,
    resetQueue,
    nextTicketId,
    counterFor,
    onQueueSync,
    makeSampleIdDataUrl,
    escapeHtml
  };
})(window);
