// ===== Initialize Lucide Icons =====
lucide.createIcons();

// ===== Require Onboarding Before Dashboard Access =====
const dashboardParams = new URLSearchParams(window.location.search);
if (dashboardParams.get("owner") === "1") {
  localStorage.setItem("ingweOwnerAccess", "true");
}

const onboardingState = JSON.parse(localStorage.getItem("ingweOnboarding") || "null");
const hasOwnerAccess = localStorage.getItem("ingweOwnerAccess") === "true";

if ((!onboardingState || !onboardingState.complete) && !hasOwnerAccess) {
  window.location.href = "signup.html";
}

// ===== DOM Elements =====
const openModalBtn = document.getElementById("openModalBtn");
const openModalBtnContracts = document.getElementById("openModalBtnContracts");
const closeModalBtn = document.getElementById("closeModalBtn");
const contractModal = document.getElementById("contractModal");
const contractForm = document.getElementById("contractForm");
const contractTableBody = document.getElementById("contractTableBody");
const contractsFullTableBody = document.getElementById("contractsFullTableBody");
const meetingsTableBody = document.getElementById("meetingsTableBody");
const departmentCards = document.getElementById("departmentCards");
const searchInput = document.getElementById("searchInput");
const contractsSearchInput = document.getElementById("contractsSearchInput");
const modalTitle = contractModal.querySelector(".modal-header h2");
const detailModal = document.getElementById("detailModal");
const detailBody = document.getElementById("detailBody");
const closeDetailBtn = document.getElementById("closeDetailBtn");
const exportPdfBtn = document.getElementById("exportPdfBtn");
const toastContainer = document.getElementById("toastContainer");

let contracts = JSON.parse(localStorage.getItem("contracts")) || [];
let editingId = null;

// Migrate old contracts that don't have an id
contracts.forEach(c => {
  if (!c.id) c.id = generateId();
});
saveContracts();

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ===== Toast Notification System =====
function createSvgIcon(type) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "20");
  svg.setAttribute("height", "20");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");

  const colors = { success: "#10b981", error: "#ef4444", info: "#3b82f6", warning: "#f59e0b" };
  svg.setAttribute("stroke", colors[type] || colors.info);

  if (type === "success") {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M22 11.08V12a10 10 0 1 1-5.93-9.14");
    const poly = document.createElementNS(ns, "polyline");
    poly.setAttribute("points", "22 4 12 14.01 9 11.01");
    svg.appendChild(path);
    svg.appendChild(poly);
  } else if (type === "error") {
    const circle = document.createElementNS(ns, "circle");
    circle.setAttribute("cx", "12"); circle.setAttribute("cy", "12"); circle.setAttribute("r", "10");
    const l1 = document.createElementNS(ns, "line");
    l1.setAttribute("x1", "15"); l1.setAttribute("y1", "9"); l1.setAttribute("x2", "9"); l1.setAttribute("y2", "15");
    const l2 = document.createElementNS(ns, "line");
    l2.setAttribute("x1", "9"); l2.setAttribute("y1", "9"); l2.setAttribute("x2", "15"); l2.setAttribute("y2", "15");
    svg.appendChild(circle); svg.appendChild(l1); svg.appendChild(l2);
  } else if (type === "warning") {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z");
    const l1 = document.createElementNS(ns, "line");
    l1.setAttribute("x1", "12"); l1.setAttribute("y1", "9"); l1.setAttribute("x2", "12"); l1.setAttribute("y2", "13");
    const l2 = document.createElementNS(ns, "line");
    l2.setAttribute("x1", "12"); l2.setAttribute("y1", "17"); l2.setAttribute("x2", "12.01"); l2.setAttribute("y2", "17");
    svg.appendChild(path); svg.appendChild(l1); svg.appendChild(l2);
  } else {
    const circle = document.createElementNS(ns, "circle");
    circle.setAttribute("cx", "12"); circle.setAttribute("cy", "12"); circle.setAttribute("r", "10");
    const l1 = document.createElementNS(ns, "line");
    l1.setAttribute("x1", "12"); l1.setAttribute("y1", "16"); l1.setAttribute("x2", "12"); l1.setAttribute("y2", "12");
    const l2 = document.createElementNS(ns, "line");
    l2.setAttribute("x1", "12"); l2.setAttribute("y1", "8"); l2.setAttribute("x2", "12.01"); l2.setAttribute("y2", "8");
    svg.appendChild(circle); svg.appendChild(l1); svg.appendChild(l2);
  }
  return svg;
}

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  const iconSpan = document.createElement("span");
  iconSpan.className = "toast-icon";
  iconSpan.appendChild(createSvgIcon(type));

  const textSpan = document.createElement("span");
  textSpan.textContent = message;

  toast.appendChild(iconSpan);
  toast.appendChild(textSpan);
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("removing");
    toast.addEventListener("animationend", () => toast.remove());
  }, 3500);
}

// ===== Animated Counter =====
function animateCounter(element, target, prefix = "", duration = 800) {
  const start = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + (target - start) * eased);
    element.textContent = prefix + current.toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// ===== Sync Navbar Avatar =====
function syncNavbarAvatar() {
  const profile = JSON.parse(localStorage.getItem("profile")) || {};
  const avatar = document.getElementById("navbarAvatar");
  if (avatar && profile.name) {
    avatar.textContent = profile.name.charAt(0).toUpperCase();
  }
}
syncNavbarAvatar();

// ===== Dark Mode Toggle =====
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
}

const savedTheme = localStorage.getItem("theme") || "light";
applyTheme(savedTheme);

document.getElementById("themeToggle").addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

// ===== Personalized Greeting =====
function updateGreeting() {
  const el = document.getElementById("dashboardGreeting");
  if (!el) return;
  const hour = new Date().getHours();
  const profile = JSON.parse(localStorage.getItem("profile")) || {};
  const name = profile.name ? `, ${profile.name.split(" ")[0]}` : "";
  let greeting;
  if (hour < 12) greeting = "Good Morning";
  else if (hour < 17) greeting = "Good Afternoon";
  else greeting = "Good Evening";
  el.textContent = `${greeting}${name}`;
}
updateGreeting();

// ===== Dashboard Active Filter =====
let activeStatusFilter = "all";

function saveContracts() {
  localStorage.setItem("contracts", JSON.stringify(contracts));
}

// ===== Navigation =====
const navLinks = document.querySelectorAll(".nav-links a");
const pages = document.querySelectorAll(".page");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const navContainer = document.querySelector(".nav-links");

// Mobile menu toggle
mobileMenuBtn.addEventListener("click", () => {
  navContainer.classList.toggle("mobile-open");
});

// Navbar avatar -> profile
document.getElementById("navbarAvatar").addEventListener("click", () => {
  document.querySelector('.nav-links a[data-page="profile"]').click();
});

// Notification bell -> navigate to meetings
document.getElementById("notificationBell").addEventListener("click", () => {
  document.querySelector('.nav-links a[data-page="meetings"]').click();
});

navLinks.forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const targetPage = link.dataset.page;

    navLinks.forEach(l => l.classList.remove("active"));
    link.classList.add("active");

    pages.forEach(page => {
      page.classList.toggle("active-page", page.id === `page-${targetPage}`);
    });

    // Close mobile menu on nav
    navContainer.classList.remove("mobile-open");

    // Refresh content when navigating
    if (targetPage === "dashboard") {
      renderContracts(contracts);
      updateStats();
      updateGreeting();
    } else if (targetPage === "contracts") {
      renderFullContracts(contracts);
    } else if (targetPage === "discover") {
      renderDiscover(contracts);
    } else if (targetPage === "meetings") {
      renderMeetings();
    } else if (targetPage === "departments") {
      renderDepartments();
    } else if (targetPage === "todos") {
      renderTodos();
    } else if (targetPage === "profile") {
      loadProfile();
    }
  });
});

// ===== Modal =====
function openModal(id) {
  if (id) {
    editingId = id;
    const c = contracts.find(x => x.id === id);
    if (!c) return;
    modalTitle.textContent = "Edit Contract";
    document.getElementById("title").value = c.title;
    document.getElementById("number").value = c.number;
    document.getElementById("department").value = c.department;
    document.getElementById("province").value = c.province;
    document.getElementById("municipality").value = c.municipality;
    document.getElementById("type").value = c.type;
    document.getElementById("description").value = c.description || "";
    document.getElementById("startDate").value = c.startDate;
    document.getElementById("endDate").value = c.endDate;
    document.getElementById("renewalDate").value = c.renewalDate || "";
    document.getElementById("value").value = c.value;
    document.getElementById("paymentTerms").value = c.paymentTerms || "";
    document.getElementById("status").value = c.status;
    document.getElementById("assignedPerson").value = c.assignedPerson || "";
    document.getElementById("documents").value = c.documents || "";
    document.getElementById("notes").value = c.notes || "";
    document.getElementById("meetingDate").value = c.meetingDate || "";
  } else {
    editingId = null;
    modalTitle.textContent = "Add New Contract";
    contractForm.reset();
  }
  contractModal.classList.remove("hidden");
}

openModalBtn.addEventListener("click", () => openModal(null));
openModalBtnContracts.addEventListener("click", () => openModal(null));

closeModalBtn.addEventListener("click", () => {
  contractModal.classList.add("hidden");
  editingId = null;
});

window.addEventListener("click", (e) => {
  if (e.target === contractModal) {
    contractModal.classList.add("hidden");
    editingId = null;
  }
});

// ===== Form Submit =====
contractForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const contract = {
    id: editingId || generateId(),
    title: document.getElementById("title").value.trim(),
    number: document.getElementById("number").value.trim(),
    department: document.getElementById("department").value.trim(),
    province: document.getElementById("province").value.trim(),
    municipality: document.getElementById("municipality").value.trim(),
    type: document.getElementById("type").value.trim(),
    description: document.getElementById("description").value.trim(),
    startDate: document.getElementById("startDate").value,
    endDate: document.getElementById("endDate").value,
    renewalDate: document.getElementById("renewalDate").value,
    value: document.getElementById("value").value,
    paymentTerms: document.getElementById("paymentTerms").value.trim(),
    status: document.getElementById("status").value,
    assignedPerson: document.getElementById("assignedPerson").value.trim(),
    documents: document.getElementById("documents").value.trim(),
    notes: document.getElementById("notes").value.trim(),
    meetingDate: document.getElementById("meetingDate").value.trim()
  };

  if (editingId) {
    const idx = contracts.findIndex(c => c.id === editingId);
    if (idx !== -1) contracts[idx] = contract;
  } else {
    contracts.push(contract);
  }

  saveContracts();
  renderContracts(contracts);
  renderFullContracts(contracts);
  updateStats();

  contractForm.reset();
  contractModal.classList.add("hidden");

  showToast(editingId ? "Contract updated successfully" : "Contract added successfully", "success");
  editingId = null;
});

// ===== Delete Contract =====
function deleteContract(id) {
  if (!confirm("Are you sure you want to delete this contract?")) return;
  contracts = contracts.filter(c => c.id !== id);
  saveContracts();
  renderContracts(contracts);
  renderFullContracts(contracts);
  updateStats();
  showToast("Contract deleted", "error");
}

// ===== View Contract Detail =====
let currentDetailContract = null;

function viewContract(id) {
  const c = contracts.find(x => x.id === id);
  if (!c) return;
  currentDetailContract = c;

  const fields = [
    { label: "Contract Title", value: c.title },
    { label: "Contract Number", value: c.number },
    { label: "Department", value: c.department },
    { label: "Province", value: c.province },
    { label: "Municipality", value: c.municipality },
    { label: "Contract Type", value: c.type },
    { label: "Start Date", value: c.startDate },
    { label: "End Date", value: c.endDate },
    { label: "Renewal Date", value: c.renewalDate || "—" },
    { label: "Contract Value", value: `R ${Number(c.value).toLocaleString()}` },
    { label: "Payment Terms", value: c.paymentTerms || "—" },
    { label: "Status", value: c.status },
    { label: "Assigned Person", value: c.assignedPerson || "—" },
    { label: "Meeting Date", value: c.meetingDate || "—" },
    { label: "Documents", value: c.documents || "—" },
    { label: "Description", value: c.description || "—", full: true },
    { label: "Notes", value: c.notes || "—", full: true },
  ];

  detailBody.replaceChildren();

  fields.forEach(f => {
    const div = document.createElement("div");
    div.className = "detail-field" + (f.full ? " full-width" : "");

    const lbl = document.createElement("span");
    lbl.className = "detail-label";
    lbl.textContent = f.label;

    const val = document.createElement("span");
    val.className = "detail-value";
    if (f.label === "Status") {
      const badge = document.createElement("span");
      badge.className = `status-badge ${getStatusClass(f.value)}`;
      badge.textContent = f.value;
      val.appendChild(badge);
    } else {
      val.textContent = f.value;
    }

    div.appendChild(lbl);
    div.appendChild(val);
    detailBody.appendChild(div);
  });

  detailModal.classList.remove("hidden");
}

closeDetailBtn.addEventListener("click", () => {
  detailModal.classList.add("hidden");
  currentDetailContract = null;
});

window.addEventListener("click", (e) => {
  if (e.target === detailModal) {
    detailModal.classList.add("hidden");
    currentDetailContract = null;
  }
});

// ===== Export to PDF =====
exportPdfBtn.addEventListener("click", () => {
  if (!currentDetailContract) return;
  const c = currentDetailContract;

  const pdfLines = [
    { label: "Contract Title", value: c.title },
    { label: "Contract Number", value: c.number },
    { label: "Department", value: c.department },
    { label: "Province", value: c.province },
    { label: "Municipality", value: c.municipality },
    { label: "Contract Type", value: c.type },
    { label: "Start Date", value: c.startDate },
    { label: "End Date", value: c.endDate },
    { label: "Renewal Date", value: c.renewalDate || "N/A" },
    { label: "Contract Value", value: `R ${Number(c.value).toLocaleString()}` },
    { label: "Payment Terms", value: c.paymentTerms || "N/A" },
    { label: "Status", value: c.status },
    { label: "Assigned Person", value: c.assignedPerson || "N/A" },
    { label: "Meeting Date", value: c.meetingDate || "N/A" },
    { label: "Documents", value: c.documents || "N/A" },
    { label: "Description", value: c.description || "N/A" },
    { label: "Notes", value: c.notes || "N/A" },
  ];

  const printWindow = window.open("", "_blank");
  const safeTitle = document.createElement("span");
  safeTitle.textContent = c.title;
  const safeNumber = document.createElement("span");
  safeNumber.textContent = c.number;

  let tableRows = "";
  pdfLines.forEach(line => {
    const safeLabel = document.createElement("span");
    safeLabel.textContent = line.label;
    const safeValue = document.createElement("span");
    safeValue.textContent = line.value;
    tableRows += `<tr><td style="padding:10px 14px;font-weight:600;color:#334155;background:#f8fafc;width:200px;border:1px solid #e2e8f0;">${safeLabel.innerHTML}</td><td style="padding:10px 14px;border:1px solid #e2e8f0;">${safeValue.innerHTML}</td></tr>`;
  });

  printWindow.document.write(`<!DOCTYPE html><html><head><title>Contract - ${safeTitle.innerHTML}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Inter', 'Segoe UI', sans-serif; padding: 40px; color: #111827; }
  .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #1d4ed8; }
  .header h1 { font-size: 1.6rem; color: #1d4ed8; }
  .header p { color: #64748b; margin-top: 6px; }
  table { width: 100%; border-collapse: collapse; margin-top: 20px; }
  .footer { margin-top: 40px; text-align: center; font-size: 0.8rem; color: #94a3b8; }
  @media print { body { padding: 20px; } }
</style></head><body>
<div class="header">
  <h1>Ingwe</h1>
  <p>Contract Report — ${safeNumber.innerHTML}</p>
</div>
<table>${tableRows}</table>
<div class="footer">Generated on ${new Date().toLocaleDateString("en-ZA")} — Ingwe Management Suite</div>
<script>window.onload = function() { window.print(); }<\/script>
</body></html>`);
  printWindow.document.close();
});

// ===== Status Badge =====
function getStatusClass(status) {
  switch (status.toLowerCase()) {
    case "active": return "status-active";
    case "pending": return "status-pending";
    case "completed": return "status-completed";
    case "on hold": return "status-onhold";
    case "cancelled": return "status-cancelled";
    default: return "";
  }
}

// ===== Render Dashboard Table =====
function renderContracts(contractList) {
  contractTableBody.replaceChildren();

  contractList.forEach((contract) => {
    const row = document.createElement("tr");
    row.style.cursor = "pointer";
    row.addEventListener("click", () => viewContract(contract.id));

    const fields = [
      contract.title,
      contract.number,
      contract.department,
      contract.province,
      contract.municipality,
      contract.type,
      contract.endDate,
    ];

    fields.forEach(text => {
      const td = document.createElement("td");
      td.textContent = text;
      row.appendChild(td);
    });

    const statusTd = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `status-badge ${getStatusClass(contract.status)}`;
    badge.textContent = contract.status;
    statusTd.appendChild(badge);
    row.appendChild(statusTd);

    const valueTd = document.createElement("td");
    valueTd.textContent = `R ${Number(contract.value).toLocaleString()}`;
    row.appendChild(valueTd);

    // Progress bar
    const progressTd = document.createElement("td");
    progressTd.className = "progress-cell";
    const pct = calcProgress(contract);
    const wrap = document.createElement("div");
    wrap.className = "progress-wrap";
    const track = document.createElement("div");
    track.className = "progress-track";
    const fill = document.createElement("div");
    fill.className = "progress-fill";
    if (contract.status === "Completed") fill.classList.add("progress-done");
    else if (pct > 80) fill.classList.add("progress-high");
    else if (pct > 50) fill.classList.add("progress-mid");
    else fill.classList.add("progress-low");
    fill.style.width = pct + "%";
    track.appendChild(fill);
    const label = document.createElement("span");
    label.className = "progress-text";
    label.textContent = contract.status === "Completed" ? "Complete" : pct + "% elapsed";
    wrap.appendChild(track);
    wrap.appendChild(label);
    progressTd.appendChild(wrap);
    row.appendChild(progressTd);

    contractTableBody.appendChild(row);
  });
}

// Calculate time-based progress
function calcProgress(contract) {
  if (contract.status === "Completed") return 100;
  if (contract.status === "Cancelled") return 0;
  const start = new Date(contract.startDate);
  const end = new Date(contract.endDate);
  const now = new Date();
  if (isNaN(start) || isNaN(end) || end <= start) return 0;
  const total = end - start;
  const elapsed = now - start;
  return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
}

// ===== Render Full Contracts Table (with Edit/Delete) =====
function renderFullContracts(contractList) {
  contractsFullTableBody.replaceChildren();

  contractList.forEach((contract) => {
    const row = document.createElement("tr");

    const fields = [
      contract.title,
      contract.number,
      contract.department,
      contract.province,
      contract.municipality,
      contract.type,
      contract.startDate,
      contract.endDate,
    ];

    fields.forEach(text => {
      const td = document.createElement("td");
      td.textContent = text;
      row.appendChild(td);
    });

    const statusTd = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `status-badge ${getStatusClass(contract.status)}`;
    badge.textContent = contract.status;
    statusTd.appendChild(badge);
    row.appendChild(statusTd);

    const valueTd = document.createElement("td");
    valueTd.textContent = `R ${Number(contract.value).toLocaleString()}`;
    row.appendChild(valueTd);

    const actionsTd = document.createElement("td");
    actionsTd.className = "actions-cell";

    const viewBtn = document.createElement("button");
    viewBtn.className = "action-btn view-btn";
    viewBtn.textContent = "View";
    viewBtn.addEventListener("click", () => viewContract(contract.id));

    const editBtn = document.createElement("button");
    editBtn.className = "action-btn edit-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => openModal(contract.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "action-btn delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteContract(contract.id));

    actionsTd.appendChild(viewBtn);
    actionsTd.appendChild(editBtn);
    actionsTd.appendChild(deleteBtn);
    row.appendChild(actionsTd);

    contractsFullTableBody.appendChild(row);
  });
}

// ===== Update Dashboard Stats =====
function updateStats() {
  const totalContracts = contracts.length;
  const activeContracts = contracts.filter(c => c.status === "Active").length;

  const today = new Date();
  const next30Days = new Date();
  next30Days.setDate(today.getDate() + 30);

  const upcomingDeadlines = contracts.filter(c => {
    const endDate = new Date(c.endDate);
    return endDate >= today && endDate <= next30Days;
  }).length;

  // Fix: count meetings actually happening this week
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);

  const meetingsThisWeek = contracts.filter(c => {
    if (!c.meetingDate || !c.meetingDate.trim()) return false;
    const mDate = new Date(c.meetingDate);
    return !isNaN(mDate) && mDate >= startOfWeek && mDate < endOfWeek;
  }).length;

  document.getElementById("totalContracts").textContent = totalContracts;
  animateCounter(document.getElementById("activeContracts"), activeContracts);
  animateCounter(document.getElementById("upcomingDeadlines"), upcomingDeadlines);
  animateCounter(document.getElementById("meetingsThisWeek"), meetingsThisWeek);

  // Update notification dot
  const notifDot = document.getElementById("notificationDot");
  if (notifDot) notifDot.style.display = meetingsThisWeek > 0 ? "block" : "none";

  // Render status chart
  renderStatusChart();
}

// ===== Status Bar Chart =====
function renderStatusChart() {
  const chart = document.getElementById("statusChart");
  if (!chart) return;
  chart.replaceChildren();

  const statuses = ["Active", "Pending", "Completed", "On Hold", "Cancelled"];
  const barClasses = ["bar-active", "bar-pending", "bar-completed", "bar-onhold", "bar-cancelled"];
  const max = Math.max(1, ...statuses.map(s => contracts.filter(c => c.status === s).length));

  statuses.forEach((status, i) => {
    const count = contracts.filter(c => c.status === status).length;
    const pct = (count / max) * 100;

    const row = document.createElement("div");
    row.className = "chart-bar-row";

    const label = document.createElement("span");
    label.className = "chart-bar-label";
    label.textContent = status;

    const track = document.createElement("div");
    track.className = "chart-bar-track";

    const fill = document.createElement("div");
    fill.className = `chart-bar-fill ${barClasses[i]}`;
    fill.style.width = "0%";
    // Animate on next frame
    requestAnimationFrame(() => {
      fill.style.width = pct + "%";
    });

    track.appendChild(fill);

    const value = document.createElement("span");
    value.className = "chart-bar-value";
    value.textContent = count;

    row.appendChild(label);
    row.appendChild(track);
    row.appendChild(value);
    chart.appendChild(row);
  });
}

// ===== Quick Status Filters =====
document.getElementById("statusFilters").addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-badge");
  if (!btn) return;
  const filter = btn.dataset.filter;
  activeStatusFilter = filter;

  document.querySelectorAll("#statusFilters .filter-badge").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");

  const filtered = filter === "all" ? contracts : contracts.filter(c => c.status === filter);
  renderContracts(filtered);
});

// ===== Sortable Columns =====
let sortField = null;
let sortDir = "asc";

document.querySelectorAll("#page-dashboard .sortable").forEach(th => {
  th.addEventListener("click", () => {
    const field = th.dataset.sort;
    if (sortField === field) {
      sortDir = sortDir === "asc" ? "desc" : "asc";
    } else {
      sortField = field;
      sortDir = "asc";
    }

    document.querySelectorAll("#page-dashboard .sortable").forEach(h => {
      h.classList.remove("sort-asc", "sort-desc");
    });
    th.classList.add(sortDir === "asc" ? "sort-asc" : "sort-desc");

    // Get currently displayed contracts (respecting filter)
    let list = activeStatusFilter === "all" ? [...contracts] : contracts.filter(c => c.status === activeStatusFilter);

    list.sort((a, b) => {
      let valA = a[field];
      let valB = b[field];
      if (field === "value") {
        valA = Number(valA) || 0;
        valB = Number(valB) || 0;
      } else if (field === "endDate") {
        valA = new Date(valA);
        valB = new Date(valB);
      } else {
        valA = (valA || "").toLowerCase();
        valB = (valB || "").toLowerCase();
      }
      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    renderContracts(list);
  });
});

// ===== Render Meetings Page =====
function renderMeetings() {
  const today = new Date();
  const withMeetings = contracts
    .filter(c => c.meetingDate && c.meetingDate.trim())
    .sort((a, b) => new Date(a.meetingDate) - new Date(b.meetingDate));

  const upcoming = withMeetings.filter(c => new Date(c.meetingDate) >= today);
  const past = withMeetings.filter(c => new Date(c.meetingDate) < today);

  document.getElementById("meetingsTotal").textContent = withMeetings.length;
  document.getElementById("meetingsUpcoming").textContent = upcoming.length;
  document.getElementById("meetingsPast").textContent = past.length;

  meetingsTableBody.replaceChildren();

  withMeetings.forEach(contract => {
    const row = document.createElement("tr");
    const mDate = new Date(contract.meetingDate);
    const isPast = mDate < today;

    if (isPast) row.classList.add("row-past");

    const fields = [
      contract.meetingDate,
      contract.title,
      contract.number,
      contract.department,
    ];

    fields.forEach(text => {
      const td = document.createElement("td");
      td.textContent = text;
      row.appendChild(td);
    });

    const statusTd = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `status-badge ${isPast ? "status-cancelled" : "status-active"}`;
    badge.textContent = isPast ? "Past" : "Upcoming";
    statusTd.appendChild(badge);
    row.appendChild(statusTd);

    const assignedTd = document.createElement("td");
    assignedTd.textContent = contract.assignedPerson || "—";
    row.appendChild(assignedTd);

    meetingsTableBody.appendChild(row);
  });
}

// ===== Render Departments Page =====
function renderDepartments() {
  departmentCards.replaceChildren();

  const deptMap = {};
  contracts.forEach(c => {
    const dept = c.department || "Unknown";
    if (!deptMap[dept]) deptMap[dept] = [];
    deptMap[dept].push(c);
  });

  const departments = Object.keys(deptMap).sort();

  // Update department stats
  document.getElementById("deptCount").textContent = departments.length;
  const combinedValue = contracts.reduce((sum, c) => sum + Number(c.value || 0), 0);
  document.getElementById("deptTotalValue").textContent = `R ${combinedValue.toLocaleString()}`;

  if (departments.length > 0) {
    const topDept = departments.reduce((top, dept) =>
      deptMap[dept].length > (deptMap[top] ? deptMap[top].length : 0) ? dept : top, departments[0]);
    document.getElementById("deptTopDept").textContent = topDept;
  } else {
    document.getElementById("deptTopDept").textContent = "—";
  }

  if (departments.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No departments found. Add contracts to see departments here.";
    departmentCards.appendChild(empty);
    return;
  }

  departments.forEach(dept => {
    const deptContracts = deptMap[dept];
    const active = deptContracts.filter(c => c.status === "Active").length;
    const pending = deptContracts.filter(c => c.status === "Pending").length;
    const completed = deptContracts.filter(c => c.status === "Completed").length;
    const totalValue = deptContracts.reduce((sum, c) => sum + Number(c.value || 0), 0);

    const card = document.createElement("div");
    card.className = "dept-card";

    const h3 = document.createElement("h3");
    h3.textContent = dept;
    card.appendChild(h3);

    const stats = [
      `${deptContracts.length} contract${deptContracts.length !== 1 ? "s" : ""}`,
      `${active} active · ${pending} pending · ${completed} completed`,
      `Total Value: R ${totalValue.toLocaleString()}`,
    ];

    stats.forEach(text => {
      const p = document.createElement("p");
      p.textContent = text;
      card.appendChild(p);
    });

    // Provinces involved
    const provinces = [...new Set(deptContracts.map(c => c.province).filter(Boolean))];
    if (provinces.length > 0) {
      const provP = document.createElement("p");
      provP.className = "dept-provinces";
      provP.textContent = `Provinces: ${provinces.join(", ")}`;
      card.appendChild(provP);
    }

    // Status badges
    const statusSummary = document.createElement("div");
    statusSummary.className = "dept-statuses";
    const statusCounts = {};
    deptContracts.forEach(c => {
      statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
    });
    Object.entries(statusCounts).forEach(([status, count]) => {
      const badge = document.createElement("span");
      badge.className = `status-badge ${getStatusClass(status)}`;
      badge.textContent = `${status}: ${count}`;
      statusSummary.appendChild(badge);
    });
    card.appendChild(statusSummary);

    departmentCards.appendChild(card);
  });
}

// ===== Render Discover Page =====
function renderDiscover(contractList) {
  const discoverTableBody = document.getElementById("discoverTableBody");
  const provinceBreakdown = document.getElementById("provinceBreakdown");
  const typeBreakdown = document.getElementById("typeBreakdown");

  // Stats
  const pendingContracts = contractList.filter(c => c.status === "Pending");
  const totalPipelineValue = contractList.filter(c => c.status === "Active" || c.status === "Pending")
    .reduce((sum, c) => sum + Number(c.value || 0), 0);
  const uniqueProvinces = [...new Set(contractList.map(c => c.province).filter(Boolean))];

  // Count contracts added in last 30 days (by start date as proxy)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentContracts = contractList.filter(c => {
    const d = new Date(c.startDate);
    return !isNaN(d) && d >= thirtyDaysAgo;
  });

  document.getElementById("discoverNew").textContent = recentContracts.length;
  document.getElementById("discoverPending").textContent = pendingContracts.length;
  document.getElementById("discoverTotalValue").textContent = `R ${totalPipelineValue.toLocaleString()}`;
  document.getElementById("discoverProvinces").textContent = uniqueProvinces.length;

  // Table — sorted newest first (by start date)
  const sorted = [...contractList].sort((a, b) => new Date(b.startDate) - new Date(a.startDate));

  discoverTableBody.replaceChildren();
  sorted.forEach(contract => {
    const row = document.createElement("tr");
    row.style.cursor = "pointer";
    row.addEventListener("click", () => viewContract(contract.id));

    const fields = [
      contract.title,
      contract.number,
      contract.department,
      contract.province,
      contract.type,
    ];

    fields.forEach(text => {
      const td = document.createElement("td");
      td.textContent = text;
      row.appendChild(td);
    });

    const valueTd = document.createElement("td");
    valueTd.textContent = `R ${Number(contract.value).toLocaleString()}`;
    row.appendChild(valueTd);

    const statusTd = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `status-badge ${getStatusClass(contract.status)}`;
    badge.textContent = contract.status;
    statusTd.appendChild(badge);
    row.appendChild(statusTd);

    const endTd = document.createElement("td");
    endTd.textContent = contract.endDate;
    row.appendChild(endTd);

    discoverTableBody.appendChild(row);
  });

  // Province breakdown
  provinceBreakdown.replaceChildren();
  const provMap = {};
  contractList.forEach(c => {
    const prov = c.province || "Unknown";
    provMap[prov] = (provMap[prov] || 0) + 1;
  });
  Object.entries(provMap).sort((a, b) => b[1] - a[1]).forEach(([prov, count]) => {
    const item = document.createElement("div");
    item.className = "breakdown-item";
    const label = document.createElement("span");
    label.className = "breakdown-label";
    label.textContent = prov;
    const countSpan = document.createElement("span");
    countSpan.className = "breakdown-count";
    countSpan.textContent = `${count} contract${count !== 1 ? "s" : ""}`;
    item.appendChild(label);
    item.appendChild(countSpan);
    provinceBreakdown.appendChild(item);
  });

  // Type breakdown
  typeBreakdown.replaceChildren();
  const typeMap = {};
  contractList.forEach(c => {
    const t = c.type || "Unknown";
    typeMap[t] = (typeMap[t] || 0) + 1;
  });
  Object.entries(typeMap).sort((a, b) => b[1] - a[1]).forEach(([type, count]) => {
    const item = document.createElement("div");
    item.className = "breakdown-item";
    const label = document.createElement("span");
    label.className = "breakdown-label";
    label.textContent = type;
    const countSpan = document.createElement("span");
    countSpan.className = "breakdown-count";
    countSpan.textContent = `${count} contract${count !== 1 ? "s" : ""}`;
    item.appendChild(label);
    item.appendChild(countSpan);
    typeBreakdown.appendChild(item);
  });
}

// ===== Profile =====
function loadProfile() {
  const profile = JSON.parse(localStorage.getItem("profile")) || {};
  document.getElementById("profileName").value = profile.name || "";
  document.getElementById("profileEmail").value = profile.email || "";
  document.getElementById("profileRole").value = profile.role || "";
  document.getElementById("profileDepartment").value = profile.department || "";

  const avatar = document.querySelector(".avatar-circle");
  if (avatar && profile.name) {
    avatar.textContent = profile.name.charAt(0).toUpperCase();
  }
}

document.getElementById("profileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const profile = {
    name: document.getElementById("profileName").value.trim(),
    email: document.getElementById("profileEmail").value.trim(),
    role: document.getElementById("profileRole").value.trim(),
    department: document.getElementById("profileDepartment").value.trim(),
  };
  localStorage.setItem("profile", JSON.stringify(profile));
  const avatar = document.querySelector(".avatar-circle");
  if (avatar && profile.name) {
    avatar.textContent = profile.name.charAt(0).toUpperCase();
  }
  showToast("Profile saved successfully", "success");
  syncNavbarAvatar();
  updateGreeting();
});

// ===== Data Export/Import =====
document.getElementById("exportDataBtn").addEventListener("click", () => {
  const data = {
    contracts,
    profile: JSON.parse(localStorage.getItem("profile")) || {},
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ingwe-backup.json";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("importDataInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      if (data.contracts && Array.isArray(data.contracts)) {
        contracts = data.contracts;
        contracts.forEach(c => { if (!c.id) c.id = generateId(); });
        saveContracts();
      }
      if (data.profile) {
        localStorage.setItem("profile", JSON.stringify(data.profile));
      }
      renderContracts(contracts);
      renderFullContracts(contracts);
      updateStats();
      showToast("Data imported successfully", "success");
    } catch {
      showToast("Invalid file. Please select a valid JSON backup.", "error");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

document.getElementById("clearDataBtn").addEventListener("click", () => {
  if (!confirm("This will delete ALL contracts and profile data. Are you sure?")) return;
  contracts = [];
  saveContracts();
  localStorage.removeItem("profile");
  renderContracts(contracts);
  renderFullContracts(contracts);
  updateStats();
  loadProfile();
  showToast("All data cleared", "warning");
});

// ===== Search =====
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();
  const filtered = contracts.filter(contract =>
    contract.title.toLowerCase().includes(query) ||
    contract.number.toLowerCase().includes(query) ||
    contract.department.toLowerCase().includes(query) ||
    contract.type.toLowerCase().includes(query) ||
    contract.province.toLowerCase().includes(query) ||
    contract.municipality.toLowerCase().includes(query)
  );
  renderContracts(filtered);
});

contractsSearchInput.addEventListener("input", () => {
  const query = contractsSearchInput.value.toLowerCase();
  const filtered = contracts.filter(contract =>
    contract.title.toLowerCase().includes(query) ||
    contract.number.toLowerCase().includes(query) ||
    contract.department.toLowerCase().includes(query) ||
    contract.type.toLowerCase().includes(query) ||
    contract.province.toLowerCase().includes(query) ||
    contract.municipality.toLowerCase().includes(query)
  );
  renderFullContracts(filtered);
});

document.getElementById("discoverSearchInput").addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase();
  const filtered = contracts.filter(contract =>
    contract.title.toLowerCase().includes(query) ||
    contract.number.toLowerCase().includes(query) ||
    contract.department.toLowerCase().includes(query) ||
    contract.type.toLowerCase().includes(query) ||
    contract.province.toLowerCase().includes(query) ||
    contract.municipality.toLowerCase().includes(query)
  );
  renderDiscover(filtered);
});

// ===== Initial Render =====
renderContracts(contracts);
renderFullContracts(contracts);
updateStats();
syncNavbarAvatar();

// ===== TO-DO LIST =====
let todos = JSON.parse(localStorage.getItem("todos")) || [];
let todoFilter = "all";

function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function renderTodos() {
  const list = document.getElementById("todoList");
  if (!list) return;
  list.replaceChildren();

  // Populate linked contracts dropdown
  const linkedSelect = document.getElementById("todoLinkedContract");
  if (linkedSelect) {
    const currentVal = linkedSelect.value;
    linkedSelect.replaceChildren();
    const defOpt = document.createElement("option");
    defOpt.value = "";
    defOpt.textContent = "Link to Contract (optional)";
    linkedSelect.appendChild(defOpt);
    contracts.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = `${c.number} — ${c.title}`;
      linkedSelect.appendChild(opt);
    });
    linkedSelect.value = currentVal;
  }

  // Filter
  let filtered = todos;
  if (todoFilter === "pending") filtered = todos.filter(t => !t.done);
  else if (todoFilter === "completed") filtered = todos.filter(t => t.done);

  // Sort: pending first, then by due date
  filtered.sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return 0;
  });

  // Stats
  const totalEl = document.getElementById("todoTotal");
  const pendingEl = document.getElementById("todoPending");
  const completedEl = document.getElementById("todoCompleted");
  if (totalEl) totalEl.textContent = todos.length;
  if (pendingEl) pendingEl.textContent = todos.filter(t => !t.done).length;
  if (completedEl) completedEl.textContent = todos.filter(t => t.done).length;

  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = todoFilter === "completed" ? "No completed tasks yet." : todoFilter === "pending" ? "All caught up! No pending tasks." : "No tasks yet. Add one above.";
    list.appendChild(empty);
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  filtered.forEach(todo => {
    const item = document.createElement("div");
    item.className = "todo-item" + (todo.done ? " todo-done" : "");

    // Checkbox
    const checkbox = document.createElement("div");
    checkbox.className = "todo-checkbox" + (todo.done ? " checked" : "");
    checkbox.textContent = todo.done ? "✓" : "";
    checkbox.addEventListener("click", () => {
      todo.done = !todo.done;
      saveTodos();
      renderTodos();
      showToast(todo.done ? "Task completed" : "Task reopened", todo.done ? "success" : "info");
    });

    // Body
    const body = document.createElement("div");
    body.className = "todo-body";

    const text = document.createElement("div");
    text.className = "todo-text";
    text.textContent = todo.text;

    const meta = document.createElement("div");
    meta.className = "todo-meta";

    // Priority
    const prioSpan = document.createElement("span");
    prioSpan.className = `priority-${todo.priority.toLowerCase()}`;
    prioSpan.textContent = todo.priority === "Normal" ? "" : todo.priority;
    if (prioSpan.textContent) meta.appendChild(prioSpan);

    // Due date
    if (todo.dueDate) {
      const dueSpan = document.createElement("span");
      const dueDate = new Date(todo.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      const isOverdue = !todo.done && dueDate < today;
      dueSpan.textContent = "Due: " + todo.dueDate;
      if (isOverdue) dueSpan.className = "todo-due-overdue";
      meta.appendChild(dueSpan);
    }

    // Linked contract
    if (todo.contractId) {
      const linked = contracts.find(c => c.id === todo.contractId);
      if (linked) {
        const linkSpan = document.createElement("span");
        linkSpan.textContent = "📎 " + linked.number;
        linkSpan.style.cursor = "pointer";
        linkSpan.addEventListener("click", () => viewContract(todo.contractId));
        meta.appendChild(linkSpan);
      }
    }

    body.appendChild(text);
    body.appendChild(meta);

    // Actions
    const actions = document.createElement("div");
    actions.className = "todo-actions";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "action-btn delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => {
      todos = todos.filter(t => t.id !== todo.id);
      saveTodos();
      renderTodos();
      showToast("Task deleted", "error");
    });

    actions.appendChild(deleteBtn);

    item.appendChild(checkbox);
    item.appendChild(body);
    item.appendChild(actions);
    list.appendChild(item);
  });
}

// To-Do form submit
document.getElementById("todoForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = document.getElementById("todoText").value.trim();
  if (!text) return;

  const todo = {
    id: generateId(),
    text,
    priority: document.getElementById("todoPriority").value,
    dueDate: document.getElementById("todoDueDate").value,
    contractId: document.getElementById("todoLinkedContract").value,
    done: false,
  };

  todos.push(todo);
  saveTodos();
  renderTodos();
  document.getElementById("todoForm").reset();
  showToast("Task added", "success");
});

// To-Do filter buttons
document.getElementById("todoFilters").addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-badge");
  if (!btn) return;
  todoFilter = btn.dataset.filter;
  document.querySelectorAll("#todoFilters .filter-badge").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderTodos();
});

renderTodos();

// Re-initialize Lucide after dynamic content
lucide.createIcons();

// ===== Keyboard Shortcuts =====
document.addEventListener("keydown", (e) => {
  // Escape to close modals
  if (e.key === "Escape") {
    if (!contractModal.classList.contains("hidden")) {
      contractModal.classList.add("hidden");
      editingId = null;
    }
    if (!detailModal.classList.contains("hidden")) {
      detailModal.classList.add("hidden");
      currentDetailContract = null;
    }
  }
  // Ctrl+N to open new contract modal (only when no modal is open)
  if ((e.ctrlKey || e.metaKey) && e.key === "n" && contractModal.classList.contains("hidden") && detailModal.classList.contains("hidden")) {
    e.preventDefault();
    openModal(null);
  }
});