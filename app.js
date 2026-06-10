const storageKey = "scalar-wave-prospecting-leads";
const todayIso = () => new Date().toISOString().slice(0, 10);
const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const sampleLeads = [
  {
    business: "Culture OC",
    contact: "",
    phone: "949-751-1027",
    city: "Newport Beach",
    priority: "A+ (Today)",
    status: "New Lead",
    nextAction: "Visit Tomorrow",
    followUp: todayIso(),
    demo: false,
    notes: "Door-to-door prospect. High priority from current route.",
  },
  {
    business: "Body Center Day Spa",
    contact: "",
    phone: "714-668-9925",
    city: "Costa Mesa",
    priority: "A+ (Today)",
    status: "Contacted",
    nextAction: "Send Information",
    followUp: todayIso(),
    demo: false,
    notes: "Spa prospect. Follow up while visit is fresh.",
  },
  {
    business: "Newport Body Works",
    contact: "",
    phone: "949-629-3934",
    city: "Costa Mesa",
    priority: "A+ (Today)",
    status: "Demo Scheduled",
    nextAction: "Schedule Demo",
    followUp: daysFromNow(1),
    demo: true,
    notes: "Demo interest. Confirm time and decision maker.",
  },
  {
    business: "OC Vitality",
    contact: "",
    phone: "714-941-9870",
    city: "Anaheim",
    priority: "A+ (Today)",
    status: "New Lead",
    nextAction: "Call Tomorrow",
    followUp: daysFromNow(1),
    demo: false,
    notes: "Wellness prospect from daily lead list.",
  },
  {
    business: "Earthshine Wellness",
    contact: "",
    phone: "909-919-0989",
    city: "Fullerton",
    priority: "A (3 Days)",
    status: "Follow-Up Set",
    nextAction: "Request Referral",
    followUp: daysFromNow(3),
    demo: false,
    notes: "Warm follow-up. Ask about business use and referrals.",
  },
  {
    business: "Precision Health MD",
    contact: "",
    phone: "714-272-3477",
    city: "Fullerton",
    priority: "A (3 Days)",
    status: "New Lead",
    nextAction: "Send Information",
    followUp: daysFromNow(3),
    demo: false,
    notes: "Medical wellness fit. Keep messaging professional and concise.",
  },
];

const state = {
  leads: [],
  activeTab: "dashboard",
  search: "",
  filter: "all",
  deferredInstallPrompt: null,
};

const elements = {
  screens: document.querySelectorAll(".screen"),
  navItems: document.querySelectorAll(".nav-item"),
  tabButtons: document.querySelectorAll("[data-tab]"),
  leadForm: document.getElementById("leadForm"),
  leadId: document.getElementById("leadId"),
  business: document.getElementById("business"),
  contact: document.getElementById("contact"),
  phone: document.getElementById("phone"),
  city: document.getElementById("city"),
  priority: document.getElementById("priority"),
  status: document.getElementById("status"),
  nextAction: document.getElementById("nextAction"),
  followUp: document.getElementById("followUp"),
  demo: document.getElementById("demo"),
  notes: document.getElementById("notes"),
  clearFormButton: document.getElementById("clearFormButton"),
  seedButton: document.getElementById("seedButton"),
  resetButton: document.getElementById("resetButton"),
  exportButton: document.getElementById("exportButton"),
  installButton: document.getElementById("installButton"),
  searchInput: document.getElementById("searchInput"),
  filterSelect: document.getElementById("filterSelect"),
  leadList: document.getElementById("leadList"),
  followUpList: document.getElementById("followUpList"),
  nextUpList: document.getElementById("nextUpList"),
  pipelineBars: document.getElementById("pipelineBars"),
  pipelineCount: document.getElementById("pipelineCount"),
  dueBadge: document.getElementById("dueBadge"),
  heroScore: document.getElementById("heroScore"),
  metricTotal: document.getElementById("metricTotal"),
  metricWarm: document.getElementById("metricWarm"),
  metricDemos: document.getElementById("metricDemos"),
  metricWins: document.getElementById("metricWins"),
  leadCardTemplate: document.getElementById("leadCardTemplate"),
};

function loadLeads() {
  const saved = localStorage.getItem(storageKey);
  state.leads = saved ? JSON.parse(saved) : sampleLeads.map(normalizeLead);
  saveLeads();
}

function saveLeads() {
  localStorage.setItem(storageKey, JSON.stringify(state.leads));
}

function normalizeLead(lead) {
  return {
    id: lead.id || crypto.randomUUID(),
    createdAt: lead.createdAt || new Date().toISOString(),
    business: lead.business?.trim() || "Untitled Lead",
    contact: lead.contact?.trim() || "",
    phone: lead.phone?.trim() || "",
    city: lead.city?.trim() || "",
    priority: lead.priority || "A+ (Today)",
    status: lead.status || "New Lead",
    nextAction: lead.nextAction || "Call Tomorrow",
    followUp: lead.followUp || todayIso(),
    demo: Boolean(lead.demo),
    notes: lead.notes?.trim() || "",
  };
}

function isWarmLead(lead) {
  return lead.priority.includes("A+") || lead.priority.includes("A (") || lead.status === "Demo Scheduled" || lead.demo;
}

function isDue(lead) {
  return lead.followUp && lead.followUp <= todayIso() && lead.status !== "Won" && lead.status !== "Not Now";
}

function setTab(tab) {
  state.activeTab = tab;
  elements.screens.forEach((screen) => screen.classList.toggle("is-active", screen.id === `screen-${tab}`));
  elements.navItems.forEach((item) => item.classList.toggle("is-active", item.dataset.tab === tab));
  window.scrollTo({ top: 0, behavior: "auto" });
}

function resetForm() {
  elements.leadForm.reset();
  elements.leadId.value = "";
  elements.priority.value = "A+ (Today)";
  elements.status.value = "New Lead";
  elements.nextAction.value = "Call Tomorrow";
  elements.followUp.value = todayIso();
  elements.demo.checked = false;
  elements.business.focus();
}

function collectFormLead() {
  return normalizeLead({
    id: elements.leadId.value || undefined,
    business: elements.business.value,
    contact: elements.contact.value,
    phone: elements.phone.value,
    city: elements.city.value,
    priority: elements.priority.value,
    status: elements.status.value,
    nextAction: elements.nextAction.value,
    followUp: elements.followUp.value,
    demo: elements.demo.checked,
    notes: elements.notes.value,
    createdAt: elements.leadId.value ? state.leads.find((lead) => lead.id === elements.leadId.value)?.createdAt : undefined,
  });
}

function fillForm(lead) {
  elements.leadId.value = lead.id;
  elements.business.value = lead.business;
  elements.contact.value = lead.contact;
  elements.phone.value = lead.phone;
  elements.city.value = lead.city;
  elements.priority.value = lead.priority;
  elements.status.value = lead.status;
  elements.nextAction.value = lead.nextAction;
  elements.followUp.value = lead.followUp;
  elements.demo.checked = lead.demo;
  elements.notes.value = lead.notes;
  setTab("capture");
}

function saveForm(event) {
  event.preventDefault();
  const lead = collectFormLead();
  const index = state.leads.findIndex((item) => item.id === lead.id);
  if (index >= 0) {
    state.leads[index] = lead;
  } else {
    state.leads.unshift(lead);
  }
  saveLeads();
  render();
  resetForm();
  setTab("leads");
}

function setWon(id) {
  state.leads = state.leads.map((lead) => (lead.id === id ? { ...lead, status: "Won" } : lead));
  saveLeads();
  render();
}

function callLead(lead) {
  if (!lead.phone) return;
  window.location.href = `tel:${lead.phone.replace(/[^\d+]/g, "")}`;
}

function getVisibleLeads() {
  const term = state.search.trim().toLowerCase();
  return state.leads
    .filter((lead) => {
      if (state.filter === "hot" && !isWarmLead(lead)) return false;
      if (state.filter === "due" && !isDue(lead)) return false;
      if (state.filter === "demo" && !lead.demo && lead.status !== "Demo Scheduled") return false;
      if (state.filter === "won" && lead.status !== "Won") return false;
      if (!term) return true;
      return [lead.business, lead.contact, lead.phone, lead.city, lead.priority, lead.status, lead.notes]
        .join(" ")
        .toLowerCase()
        .includes(term);
    })
    .sort(sortLeads);
}

function sortLeads(a, b) {
  const priorityRank = { "A+ (Today)": 1, "A (3 Days)": 2, "B (7 Days)": 3, "C (30 Days)": 4 };
  const due = Number(isDue(b)) - Number(isDue(a));
  if (due) return due;
  const dateCompare = (a.followUp || "9999").localeCompare(b.followUp || "9999");
  if (dateCompare) return dateCompare;
  return (priorityRank[a.priority] || 9) - (priorityRank[b.priority] || 9);
}

function makeLeadCard(lead) {
  const node = elements.leadCardTemplate.content.firstElementChild.cloneNode(true);
  const meta = [lead.city, lead.phone, lead.followUp ? `Follow ${formatDate(lead.followUp)}` : ""].filter(Boolean).join(" · ");
  const pill = node.querySelector(".status-pill");
  node.querySelector(".lead-business").textContent = lead.business;
  node.querySelector(".lead-meta").textContent = meta || "No contact details yet";
  node.querySelector(".lead-notes").textContent = lead.notes || `${lead.priority} · ${lead.nextAction}`;
  pill.textContent = lead.status;
  pill.classList.toggle("hot", isWarmLead(lead));
  pill.classList.toggle("won", lead.status === "Won");
  pill.classList.toggle("demo", lead.demo || lead.status === "Demo Scheduled");
  node.querySelector(".edit-lead").addEventListener("click", () => fillForm(lead));
  node.querySelector(".call-lead").disabled = !lead.phone;
  node.querySelector(".call-lead").addEventListener("click", () => callLead(lead));
  node.querySelector(".win-lead").addEventListener("click", () => setWon(lead.id));
  return node;
}

function renderLeadList(target, leads, emptyText) {
  target.replaceChildren();
  if (!leads.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = emptyText;
    target.append(empty);
    return;
  }
  leads.forEach((lead) => target.append(makeLeadCard(lead)));
}

function renderMetrics() {
  const total = state.leads.length;
  const due = state.leads.filter(isDue).length;
  const warm = state.leads.filter(isWarmLead).length;
  const demos = state.leads.filter((lead) => lead.demo || lead.status === "Demo Scheduled").length;
  const wins = state.leads.filter((lead) => lead.status === "Won").length;
  elements.heroScore.textContent = due;
  elements.metricTotal.textContent = total;
  elements.metricWarm.textContent = warm;
  elements.metricDemos.textContent = demos;
  elements.metricWins.textContent = wins;
  elements.dueBadge.textContent = `${due} due`;
  elements.pipelineCount.textContent = `${total} ${total === 1 ? "lead" : "leads"}`;
}

function renderPipeline() {
  const rows = [
    ["New Lead", "#00a6a6"],
    ["Contacted", "#4dabf7"],
    ["Follow-Up Set", "#ffd166"],
    ["Demo Scheduled", "#a78bfa"],
    ["Won", "#2ec4b6"],
    ["Not Now", "#94a3ad"],
  ].map(([status, color]) => {
    const count = state.leads.filter((lead) => lead.status === status).length;
    return { status, count, color };
  });
  const max = Math.max(1, ...rows.map((row) => row.count));
  elements.pipelineBars.replaceChildren();
  rows.forEach((row) => {
    const wrap = document.createElement("div");
    wrap.className = "bar-row";
    wrap.innerHTML = `
      <span class="bar-label">${row.status}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${(row.count / max) * 100}%; background:${row.color}"></span></span>
      <strong>${row.count}</strong>
    `;
    elements.pipelineBars.append(wrap);
  });
}

function render() {
  renderMetrics();
  renderPipeline();
  renderLeadList(elements.leadList, getVisibleLeads(), "No leads match that view.");
  renderLeadList(elements.followUpList, state.leads.filter(isDue).sort(sortLeads), "No follow-ups are due right now.");
  renderLeadList(elements.nextUpList, state.leads.filter((lead) => lead.status !== "Won").sort(sortLeads).slice(0, 3), "Add a lead to see your next move.");
}

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function exportCsv() {
  const headers = ["Business", "Contact", "Phone", "City", "Priority", "Status", "Next Action", "Follow-Up", "Demo", "Notes"];
  const rows = state.leads.map((lead) => [
    lead.business,
    lead.contact,
    lead.phone,
    lead.city,
    lead.priority,
    lead.status,
    lead.nextAction,
    lead.followUp,
    lead.demo ? "Yes" : "No",
    lead.notes,
  ]);
  const csv = [headers, ...rows].map((row) => row.map(csvValue).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `scalar-wave-leads-${todayIso()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function csvValue(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}

function wireEvents() {
  elements.tabButtons.forEach((button) => button.addEventListener("click", () => setTab(button.dataset.tab)));
  elements.leadForm.addEventListener("submit", saveForm);
  elements.clearFormButton.addEventListener("click", resetForm);
  elements.searchInput.addEventListener("input", (event) => {
    state.search = event.target.value;
    render();
  });
  elements.filterSelect.addEventListener("change", (event) => {
    state.filter = event.target.value;
    render();
  });
  elements.seedButton.addEventListener("click", () => {
    state.leads = sampleLeads.map(normalizeLead);
    saveLeads();
    render();
  });
  elements.resetButton.addEventListener("click", () => {
    if (!confirm("Clear all saved leads on this device?")) return;
    state.leads = [];
    saveLeads();
    render();
  });
  elements.exportButton.addEventListener("click", exportCsv);
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    state.deferredInstallPrompt = event;
    elements.installButton.hidden = false;
  });
  elements.installButton.addEventListener("click", async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
  });
}

loadLeads();
wireEvents();
resetForm();
render();
registerServiceWorker();
