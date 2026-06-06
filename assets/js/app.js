const iconMap = {
  "layout-dashboard": "DB",
  receipt: "TR",
  "plus-circle": "+",
  tags: "KG",
  "credit-card": "MB",
  "bar-chart": "LP",
  settings: "PG"
};

const state = {
  transactions: structuredClone(transactions),
  categories: structuredClone(categories),
  paymentMethods: structuredClone(paymentMethods),
  businessSettings: { ...businessSettings },
  filters: {
    transactionType: "all",
    transactionSearch: "",
    categoryType: "all",
    reportStart: "",
    reportEnd: ""
  },
  routeParams: {}
};

const pageRenderers = {
  dashboard: renderDashboardPage,
  transactions: renderTransactionsPage,
  "transaction-form": renderTransactionFormPage,
  categories: renderCategoriesPage,
  "payment-methods": renderPaymentMethodsPage,
  reports: renderReportsPage,
  settings: renderSettingsPage
};

const getPageMeta = (page) => menus.find((item) => item.page === page) || menus[0];

const byId = (id) => document.getElementById(id);

const getNextId = (items) => items.reduce((max, item) => Math.max(max, item.id), 0) + 1;

const formatCurrency = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: state.businessSettings.currency || "IDR",
    maximumFractionDigits: 0
  }).format(Number(amount || 0));

const formatDate = (date) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(date));

const getTypeLabel = (type) => (type === "income" ? "Pemasukan" : "Pengeluaran");

const getTypeBadge = (type) =>
  type === "income"
    ? "rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700"
    : "rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700";

const pageHeading = (title, description, actionHtml = "") => `
  <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">${title}</h1>
      <p class="mt-2 text-sm leading-6 text-slate-600">${description}</p>
    </div>
    ${actionHtml}
  </div>
`;

const showToast = (message, type = "success") => {
  const root = byId("toast-root");
  if (!root) return;
  const styles = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    error: "border-rose-200 bg-rose-50 text-rose-800",
    info: "border-sky-200 bg-sky-50 text-sky-800"
  };
  const toast = document.createElement("div");
  toast.className = `rounded-2xl border px-4 py-3 text-sm font-semibold shadow-sm ${styles[type] || styles.success}`;
  toast.setAttribute("role", "status");
  toast.textContent = message;
  root.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
};

const closeModal = () => {
  const root = byId("modal-root");
  if (root) root.innerHTML = "";
};

const showConfirmModal = (message, onConfirm, title = "Konfirmasi Hapus") => {
  const root = byId("modal-root");
  if (!root) return;
  root.innerHTML = `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="confirm-title" class="text-lg font-semibold text-slate-900">${title}</h2>
        <p class="mt-3 text-sm leading-6 text-slate-600">${message}</p>
        <div class="mt-6 flex justify-end gap-3">
          <button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" data-modal-cancel>Batal</button>
          <button type="button" class="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700" data-modal-confirm>Hapus</button>
        </div>
      </div>
    </div>
  `;
  root.querySelector("[data-modal-cancel]").addEventListener("click", closeModal);
  root.querySelector("[data-modal-confirm]").addEventListener("click", () => {
    onConfirm();
    closeModal();
  });
};

const showFormModal = (title, bodyHtml, onSubmit) => {
  const root = byId("modal-root");
  if (!root) return;
  root.innerHTML = `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-labelledby="form-modal-title">
      <form id="modal-form" class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="form-modal-title" class="text-lg font-semibold text-slate-900">${title}</h2>
        <div class="mt-5 space-y-4">${bodyHtml}</div>
        <div class="mt-6 flex justify-end gap-3">
          <button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" data-modal-cancel>Batal</button>
          <button type="submit" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">Simpan</button>
        </div>
      </form>
    </div>
  `;
  root.querySelector("[data-modal-cancel]").addEventListener("click", closeModal);
  root.querySelector("#modal-form").addEventListener("submit", (event) => {
    event.preventDefault();
    onSubmit(new FormData(event.currentTarget));
    closeModal();
  });
};

const setActiveMenu = (page) => {
  document.querySelectorAll("[data-menu-page]").forEach((item) => {
    const active = item.dataset.menuPage === page;
    item.classList.toggle("bg-emerald-50", active);
    item.classList.toggle("text-emerald-700", active);
    item.classList.toggle("border-emerald-100", active);
    item.classList.toggle("font-semibold", active);
    item.setAttribute("aria-current", active ? "page" : "false");
  });
};

const renderTopbar = (page) => {
  const topbar = byId("topbar");
  const meta = getPageMeta(page);
  topbar.innerHTML = `
    <div class="flex items-center justify-between gap-4">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Cashflow Harian</p>
        <p class="mt-1 text-base font-semibold text-slate-900">${meta.label}</p>
      </div>
      <button type="button" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700" data-action="navigate-add">
        Tambah
      </button>
    </div>
  `;
  topbar.querySelector("[data-action='navigate-add']").addEventListener("click", () => navigateTo("transaction-form", { mode: "add" }));
};

const renderMenuItems = () => {
  const sidebar = byId("sidebar");
  const mobileNav = byId("mobile-nav");
  if (!sidebar || !mobileNav) return;

  sidebar.innerHTML = `
    <div class="mb-8">
      <div class="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-sm font-bold text-white">CH</div>
      <h2 class="mt-4 text-xl font-bold text-slate-900">Cashflow Harian</h2>
      <p class="mt-1 text-sm text-slate-500">Kontrol kas harian yang ringkas.</p>
    </div>
    <div class="space-y-2">
      ${menus
        .map(
          (item) => `
            <button type="button" data-menu-page="${item.page}" data-page-url="${item.url}" class="flex w-full items-center gap-3 rounded-2xl border border-transparent px-4 py-3 text-left text-sm text-slate-600 transition hover:bg-slate-50">
              <span class="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-600">${iconMap[item.icon] || item.label.charAt(0)}</span>
              <span>${item.label}</span>
            </button>
          `
        )
        .join("")}
    </div>
  `;

  mobileNav.innerHTML = `
    <div class="flex gap-1 overflow-x-auto">
      ${menus
        .map(
          (item) => `
            <button type="button" data-menu-page="${item.page}" data-page-url="${item.url}" class="flex min-h-16 min-w-[4.75rem] flex-col items-center justify-center rounded-2xl border border-transparent px-1 py-2 text-center text-[11px] font-medium text-slate-500 transition hover:bg-slate-50">
              <span class="mb-1 inline-flex h-7 w-7 items-center justify-center rounded-xl bg-slate-100 text-[10px] font-bold">${iconMap[item.icon] || item.label.charAt(0)}</span>
              <span class="max-w-full truncate">${item.label}</span>
            </button>
          `
        )
        .join("")}
    </div>
  `;

  document.querySelectorAll("[data-menu-page]").forEach((button) => {
    button.addEventListener("click", () => navigateTo(button.dataset.menuPage));
  });
};

const loadPage = async (pageUrl) => {
  const appContent = byId("app-content");
  if (!appContent) return;

  appContent.innerHTML = `<div class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">Memuat halaman...</div>`;
  try {
    const response = await fetch(pageUrl);
    if (!response.ok) throw new Error(`Halaman tidak ditemukan: ${pageUrl}`);
    appContent.innerHTML = await response.text();
  } catch (error) {
    appContent.innerHTML = `
      <div class="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
        <h1 class="text-lg font-semibold">Halaman gagal dimuat</h1>
        <p class="mt-2 text-sm">${error.message}</p>
      </div>
    `;
    console.error(error);
  }
};

const navigateTo = async (page, params = {}) => {
  const meta = getPageMeta(page);
  state.routeParams = params;
  window.location.hash = page;
  setActiveMenu(page);
  renderTopbar(page);
  await loadPage(meta.url);
  if (pageRenderers[page]) pageRenderers[page]();
};

const totals = (items = state.transactions) => {
  const income = items.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const expense = items.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
  return { income, expense, balance: income - expense };
};

const getFilteredTransactions = () => {
  const search = state.filters.transactionSearch.toLowerCase();
  return state.transactions.filter((item) => {
    const typeMatch = state.filters.transactionType === "all" || item.type === state.filters.transactionType;
    const text = `${item.category} ${item.paymentMethod} ${item.note}`.toLowerCase();
    return typeMatch && text.includes(search);
  });
};

const transactionRows = (items) =>
  items
    .map(
      (item) => `
        <tr class="divide-x divide-slate-100">
          <td class="whitespace-nowrap px-4 py-3 text-sm text-slate-600">${formatDate(item.date)}</td>
          <td class="px-4 py-3 text-sm font-medium text-slate-900">${item.category}</td>
          <td class="px-4 py-3"><span class="${getTypeBadge(item.type)}">${getTypeLabel(item.type)}</span></td>
          <td class="px-4 py-3 text-sm text-slate-600">${item.paymentMethod}</td>
          <td class="px-4 py-3 text-right text-sm font-semibold ${item.type === "income" ? "text-emerald-700" : "text-rose-700"}">${formatCurrency(item.amount)}</td>
          <td class="px-4 py-3 text-sm text-slate-500">${item.note}</td>
          <td class="px-4 py-3">
            <div class="flex justify-end gap-2">
              <button type="button" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50" data-action="detail-transaction" data-id="${item.id}">Detail</button>
              <button type="button" class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100" data-action="edit-transaction" data-id="${item.id}">Edit</button>
              <button type="button" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100" data-action="delete-transaction" data-id="${item.id}">Hapus</button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");

const transactionCards = (items) =>
  items
    .map(
      (item) => `
        <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-sm font-semibold text-slate-900">${item.category}</p>
              <p class="mt-1 text-xs text-slate-500">${formatDate(item.date)} - ${item.paymentMethod}</p>
            </div>
            <span class="${getTypeBadge(item.type)}">${getTypeLabel(item.type)}</span>
          </div>
          <p class="mt-4 text-xl font-bold ${item.type === "income" ? "text-emerald-700" : "text-rose-700"}">${formatCurrency(item.amount)}</p>
          <p class="mt-2 text-sm text-slate-500">${item.note}</p>
          <div class="mt-4 flex flex-wrap gap-2">
            <button type="button" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600" data-action="detail-transaction" data-id="${item.id}">Detail</button>
            <button type="button" class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700" data-action="edit-transaction" data-id="${item.id}">Edit</button>
            <button type="button" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700" data-action="delete-transaction" data-id="${item.id}">Hapus</button>
          </div>
        </article>
      `
    )
    .join("");

function bindGlobalActions(root = document) {
  root.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.id);
      const action = button.dataset.action;
      if (action === "navigate-add") navigateTo("transaction-form", { mode: "add" });
      if (action === "navigate-reports") navigateTo("reports");
      if (action === "edit-transaction") navigateTo("transaction-form", { mode: "edit", id });
      if (action === "detail-transaction") showTransactionDetail(id);
      if (action === "delete-transaction") deleteTransaction(id);
    });
  });
}

function renderDashboardPage() {
  const root = byId("dashboard-page");
  if (!root) return;
  const today = "2026-06-06";
  const todayItems = state.transactions.filter((item) => item.date === today);
  const todayTotals = totals(todayItems);
  const allTotals = totals();
  const recent = state.transactions.slice(0, 4);
  root.innerHTML = `
    <section class="space-y-6">
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p class="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">Selamat datang</p>
            <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">${state.businessSettings.businessName}</h1>
            <p class="mt-2 text-sm leading-6 text-slate-600">Pantau saldo, pemasukan, dan pengeluaran harian dari satu layar.</p>
          </div>
          <button type="button" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700" data-action="navigate-add">Tambah Transaksi</button>
        </div>
      </div>
      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        ${summaryCard("Total Saldo", formatCurrency(allTotals.balance), "text-slate-900")}
        ${summaryCard("Pemasukan Hari Ini", formatCurrency(todayTotals.income), "text-emerald-700")}
        ${summaryCard("Pengeluaran Hari Ini", formatCurrency(todayTotals.expense), "text-rose-700")}
        ${summaryCard("Laba/Rugi Harian", formatCurrency(todayTotals.balance), todayTotals.balance >= 0 ? "text-emerald-700" : "text-rose-700")}
      </div>
      <div class="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-slate-900">Grafik Cashflow</h2>
            <button type="button" class="text-sm font-semibold text-emerald-700 hover:text-emerald-800" data-action="navigate-reports">Lihat laporan</button>
          </div>
          <div class="mt-6 flex h-64 items-end gap-3 rounded-2xl bg-slate-50 p-4">
            ${[42, 70, 48, 82, 55, 90, 63]
              .map((height, index) => `<div class="flex flex-1 flex-col items-center gap-2"><div class="w-full rounded-t-xl bg-emerald-500" style="height:${height}%"></div><span class="text-xs text-slate-400">${index + 1}</span></div>`)
              .join("")}
          </div>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 class="text-lg font-semibold text-slate-900">Transaksi Terbaru</h2>
          <div class="mt-4 space-y-3">
            ${recent.length ? recent.map(compactTransaction).join("") : emptyState("Belum ada transaksi", "Tambahkan transaksi pertama untuk mulai melihat cashflow.")}
          </div>
        </div>
      </div>
    </section>
  `;
  bindGlobalActions(root);
}

function summaryCard(label, value, colorClass) {
  return `
    <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p class="text-sm text-slate-500">${label}</p>
      <p class="mt-3 text-2xl font-bold ${colorClass}">${value}</p>
    </article>
  `;
}

function compactTransaction(item) {
  return `
    <button type="button" class="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-100 p-3 text-left hover:bg-slate-50" data-action="detail-transaction" data-id="${item.id}">
      <span>
        <span class="block text-sm font-semibold text-slate-900">${item.category}</span>
        <span class="block text-xs text-slate-500">${formatDate(item.date)} - ${item.paymentMethod}</span>
      </span>
      <span class="text-sm font-bold ${item.type === "income" ? "text-emerald-700" : "text-rose-700"}">${formatCurrency(item.amount)}</span>
    </button>
  `;
}

function emptyState(title, description) {
  return `
    <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <h3 class="text-base font-semibold text-slate-900">${title}</h3>
      <p class="mt-2 text-sm text-slate-500">${description}</p>
    </div>
  `;
}

function renderTransactionsPage() {
  const root = byId("transactions-page");
  if (!root) return;
  const items = getFilteredTransactions();
  root.innerHTML = `
    <section class="space-y-6">
      ${pageHeading("Transaksi", "Kelola pemasukan dan pengeluaran harian.", `<button type="button" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700" data-action="navigate-add">Tambah Transaksi</button>`)}
      <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div class="grid gap-3 md:grid-cols-[1fr_220px]">
          <label class="block">
            <span class="sr-only">Cari transaksi</span>
            <input id="transaction-search" value="${state.filters.transactionSearch}" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50" placeholder="Cari kategori, metode, atau catatan" />
          </label>
          <label class="block">
            <span class="sr-only">Filter tipe</span>
            <select id="transaction-type" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50">
              <option value="all">Semua tipe</option>
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
            </select>
          </label>
        </div>
      </div>
      <div class="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <table class="min-w-full divide-y divide-slate-200">
          <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr><th class="px-4 py-3 text-left">Tanggal</th><th class="px-4 py-3 text-left">Kategori</th><th class="px-4 py-3 text-left">Tipe</th><th class="px-4 py-3 text-left">Metode</th><th class="px-4 py-3 text-right">Nominal</th><th class="px-4 py-3 text-left">Catatan</th><th class="px-4 py-3 text-right">Aksi</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">${items.length ? transactionRows(items) : `<tr><td colspan="7" class="p-6">${emptyState("Belum ada transaksi", "Ubah filter atau tambahkan transaksi baru.")}</td></tr>`}</tbody>
        </table>
      </div>
      <div class="space-y-4 md:hidden">${items.length ? transactionCards(items) : emptyState("Belum ada transaksi", "Ubah filter atau tambahkan transaksi baru.")}</div>
    </section>
  `;
  byId("transaction-type").value = state.filters.transactionType;
  byId("transaction-search").addEventListener("input", (event) => {
    state.filters.transactionSearch = event.target.value;
    renderTransactionsPage();
  });
  byId("transaction-type").addEventListener("change", (event) => {
    state.filters.transactionType = event.target.value;
    renderTransactionsPage();
  });
  bindGlobalActions(root);
}

function renderTransactionFormPage() {
  const root = byId("transaction-form-page");
  if (!root) return;
  const editId = state.routeParams.id;
  const editing = state.routeParams.mode === "edit" && editId;
  const item = editing ? state.transactions.find((transaction) => transaction.id === editId) : null;
  const data = item || { type: "income", amount: "", category: "", paymentMethod: "", date: "2026-06-06", note: "" };
  root.innerHTML = `
    <section class="mx-auto max-w-3xl space-y-6">
      ${pageHeading(editing ? "Edit Transaksi" : "Tambah Transaksi", editing ? "Perbarui detail transaksi yang dipilih." : "Catat pemasukan atau pengeluaran baru.")}
      <form id="transaction-form" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div class="grid gap-4 md:grid-cols-2">
          ${selectField("type", "Tipe transaksi", [["income", "Pemasukan"], ["expense", "Pengeluaran"]], data.type)}
          ${inputField("amount", "Nominal", "number", data.amount, "Masukkan nominal")}
          ${selectField("category", "Kategori", state.categories.map((cat) => [cat.name, `${cat.name} (${getTypeLabel(cat.type)})`]), data.category)}
          ${selectField("paymentMethod", "Metode pembayaran", state.paymentMethods.filter((method) => method.isActive).map((method) => [method.name, method.name]), data.paymentMethod)}
          ${inputField("date", "Tanggal", "date", data.date)}
          <label class="block md:col-span-2">
            <span class="mb-2 block text-sm font-semibold text-slate-700">Catatan</span>
            <textarea name="note" rows="4" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50" placeholder="Catatan transaksi">${data.note}</textarea>
          </label>
        </div>
        <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" data-form-back>Kembali</button>
          <button type="reset" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Reset</button>
          <button type="submit" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">Simpan</button>
        </div>
      </form>
    </section>
  `;
  byId("transaction-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      date: form.get("date"),
      type: form.get("type"),
      category: form.get("category"),
      paymentMethod: form.get("paymentMethod"),
      amount: Number(form.get("amount")),
      note: form.get("note"),
      status: "completed"
    };
    if (editing && item) {
      Object.assign(item, payload);
      showToast("Transaksi berhasil diperbarui.");
    } else {
      state.transactions.unshift({ id: getNextId(state.transactions), ...payload });
      showToast("Transaksi berhasil ditambahkan.");
    }
    navigateTo("transactions");
  });
  root.querySelector("[data-form-back]").addEventListener("click", () => navigateTo("transactions"));
}

function inputField(name, label, type, value = "", placeholder = "") {
  return `
    <label class="block">
      <span class="mb-2 block text-sm font-semibold text-slate-700">${label}</span>
      <input required name="${name}" type="${type}" value="${value}" placeholder="${placeholder}" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50" />
    </label>
  `;
}

function selectField(name, label, options, selected = "") {
  return `
    <label class="block">
      <span class="mb-2 block text-sm font-semibold text-slate-700">${label}</span>
      <select required name="${name}" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50">
        <option value="">Pilih ${label.toLowerCase()}</option>
        ${options.map(([value, text]) => `<option value="${value}" ${value === selected ? "selected" : ""}>${text}</option>`).join("")}
      </select>
    </label>
  `;
}

function renderCategoriesPage() {
  const root = byId("categories-page");
  if (!root) return;
  const items = state.categories.filter((cat) => state.filters.categoryType === "all" || cat.type === state.filters.categoryType);
  root.innerHTML = `
    <section class="space-y-6">
      ${pageHeading("Kategori", "Atur kategori pemasukan dan pengeluaran.", `<button type="button" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700" data-category-add>Tambah Kategori</button>`)}
      <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <select id="category-type" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50 md:max-w-xs">
          <option value="all">Semua kategori</option>
          <option value="income">Pemasukan</option>
          <option value="expense">Pengeluaran</option>
        </select>
      </div>
      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        ${items.length ? items.map(categoryCard).join("") : emptyState("Belum ada kategori", "Tambahkan kategori untuk mulai mengelompokkan transaksi.")}
      </div>
    </section>
  `;
  byId("category-type").value = state.filters.categoryType;
  byId("category-type").addEventListener("change", (event) => {
    state.filters.categoryType = event.target.value;
    renderCategoriesPage();
  });
  root.querySelector("[data-category-add]").addEventListener("click", () => openCategoryModal());
  root.querySelectorAll("[data-category-edit]").forEach((button) => button.addEventListener("click", () => openCategoryModal(Number(button.dataset.id))));
  root.querySelectorAll("[data-category-delete]").forEach((button) => button.addEventListener("click", () => deleteCategory(Number(button.dataset.id))));
}

function categoryCard(item) {
  return `
    <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md">
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 class="text-lg font-semibold text-slate-900">${item.name}</h2>
          <div class="mt-3 flex flex-wrap gap-2">
            <span class="${getTypeBadge(item.type)}">${getTypeLabel(item.type)}</span>
            ${item.isDefault ? `<span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">Default</span>` : `<span class="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">Custom</span>`}
          </div>
        </div>
      </div>
      <div class="mt-5 flex gap-2">
        <button type="button" class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100" data-category-edit data-id="${item.id}">Edit</button>
        <button type="button" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100" data-category-delete data-id="${item.id}">Hapus</button>
      </div>
    </article>
  `;
}

function openCategoryModal(id) {
  const item = state.categories.find((cat) => cat.id === id);
  showFormModal(
    item ? "Edit Kategori" : "Tambah Kategori",
    `
      ${inputField("name", "Nama kategori", "text", item?.name || "", "Contoh: Penjualan")}
      ${selectField("type", "Tipe kategori", [["income", "Pemasukan"], ["expense", "Pengeluaran"]], item?.type || "income")}
    `,
    (form) => {
      if (item) {
        item.name = form.get("name");
        item.type = form.get("type");
        showToast("Kategori berhasil diperbarui.");
      } else {
        state.categories.push({ id: getNextId(state.categories), name: form.get("name"), type: form.get("type"), isDefault: false });
        showToast("Kategori berhasil ditambahkan.");
      }
      renderCategoriesPage();
    }
  );
}

function deleteCategory(id) {
  const item = state.categories.find((cat) => cat.id === id);
  if (!item) return;
  showConfirmModal(`Apakah Anda yakin ingin menghapus kategori "${item.name}"?`, () => {
    if (item.isDefault) {
      showToast("Kategori default tidak dapat dihapus.", "error");
      return;
    }
    state.categories = state.categories.filter((cat) => cat.id !== id);
    showToast("Kategori berhasil dihapus.");
    renderCategoriesPage();
  });
}

function renderPaymentMethodsPage() {
  const root = byId("payment-methods-page");
  if (!root) return;
  root.innerHTML = `
    <section class="space-y-6">
      ${pageHeading("Metode Pembayaran", "Kelola kanal pembayaran yang digunakan transaksi.", `<button type="button" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700" data-method-add>Tambah Metode</button>`)}
      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        ${state.paymentMethods.map(paymentMethodCard).join("")}
      </div>
    </section>
  `;
  root.querySelector("[data-method-add]").addEventListener("click", () => openPaymentMethodModal());
  root.querySelectorAll("[data-method-edit]").forEach((button) => button.addEventListener("click", () => openPaymentMethodModal(Number(button.dataset.id))));
  root.querySelectorAll("[data-method-delete]").forEach((button) => button.addEventListener("click", () => deletePaymentMethod(Number(button.dataset.id))));
  root.querySelectorAll("[data-method-toggle]").forEach((button) => button.addEventListener("click", () => togglePaymentMethod(Number(button.dataset.id))));
}

function paymentMethodCard(item) {
  return `
    <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md">
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 class="text-lg font-semibold text-slate-900">${item.name}</h2>
          <div class="mt-3 flex flex-wrap gap-2">
            <span class="${item.isActive ? "rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700" : "rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500"}">${item.isActive ? "Aktif" : "Nonaktif"}</span>
            ${item.isDefault ? `<span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">Default</span>` : `<span class="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">Custom</span>`}
          </div>
        </div>
      </div>
      <div class="mt-5 flex flex-wrap gap-2">
        <button type="button" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50" data-method-toggle data-id="${item.id}">${item.isActive ? "Nonaktifkan" : "Aktifkan"}</button>
        <button type="button" class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100" data-method-edit data-id="${item.id}">Edit</button>
        <button type="button" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100" data-method-delete data-id="${item.id}">Hapus</button>
      </div>
    </article>
  `;
}

function openPaymentMethodModal(id) {
  const item = state.paymentMethods.find((method) => method.id === id);
  showFormModal(
    item ? "Edit Metode Pembayaran" : "Tambah Metode Pembayaran",
    `${inputField("name", "Nama metode", "text", item?.name || "", "Contoh: QRIS")}`,
    (form) => {
      if (item) {
        item.name = form.get("name");
        showToast("Metode pembayaran berhasil diperbarui.");
      } else {
        state.paymentMethods.push({ id: getNextId(state.paymentMethods), name: form.get("name"), isDefault: false, isActive: true });
        showToast("Metode pembayaran berhasil ditambahkan.");
      }
      renderPaymentMethodsPage();
    }
  );
}

function deletePaymentMethod(id) {
  const item = state.paymentMethods.find((method) => method.id === id);
  if (!item) return;
  showConfirmModal(`Apakah Anda yakin ingin menghapus metode pembayaran "${item.name}"?`, () => {
    if (item.isDefault) {
      showToast("Metode pembayaran default tidak dapat dihapus.", "error");
      return;
    }
    state.paymentMethods = state.paymentMethods.filter((method) => method.id !== id);
    showToast("Metode pembayaran berhasil dihapus.");
    renderPaymentMethodsPage();
  });
}

function togglePaymentMethod(id) {
  const item = state.paymentMethods.find((method) => method.id === id);
  if (!item) return;
  item.isActive = !item.isActive;
  showToast(`Metode pembayaran ${item.isActive ? "diaktifkan" : "dinonaktifkan"}.`, "info");
  renderPaymentMethodsPage();
}

function renderReportsPage() {
  const root = byId("reports-page");
  if (!root) return;
  const items = state.transactions.filter((item) => {
    const afterStart = !state.filters.reportStart || item.date >= state.filters.reportStart;
    const beforeEnd = !state.filters.reportEnd || item.date <= state.filters.reportEnd;
    return afterStart && beforeEnd;
  });
  const reportTotals = totals(items);
  root.innerHTML = `
    <section class="space-y-6">
      ${pageHeading("Laporan", "Analisis cashflow berdasarkan rentang tanggal.", `<button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" data-export-report>Export</button>`)}
      <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div class="grid gap-3 md:grid-cols-[1fr_1fr_auto_auto]">
          ${inputField("reportStart", "Tanggal mulai", "date", state.filters.reportStart)}
          ${inputField("reportEnd", "Tanggal akhir", "date", state.filters.reportEnd)}
          <button type="button" class="self-end rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700" data-filter-report>Filter</button>
          <button type="button" class="self-end rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" data-reset-report>Reset</button>
        </div>
      </div>
      <div class="grid gap-4 md:grid-cols-3">
        ${summaryCard("Total Pemasukan", formatCurrency(reportTotals.income), "text-emerald-700")}
        ${summaryCard("Total Pengeluaran", formatCurrency(reportTotals.expense), "text-rose-700")}
        ${summaryCard("Selisih", formatCurrency(reportTotals.balance), reportTotals.balance >= 0 ? "text-emerald-700" : "text-rose-700")}
      </div>
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 class="text-lg font-semibold text-slate-900">Grafik Ringkas</h2>
        <div class="mt-5 grid h-44 grid-cols-2 items-end gap-4 rounded-2xl bg-slate-50 p-5">
          <div class="rounded-t-2xl bg-emerald-500" style="height:${Math.max(20, Math.min(100, reportTotals.income / 8000))}%"></div>
          <div class="rounded-t-2xl bg-rose-500" style="height:${Math.max(20, Math.min(100, reportTotals.expense / 8000))}%"></div>
        </div>
      </div>
      <div class="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <table class="min-w-full divide-y divide-slate-200">
          <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr><th class="px-4 py-3 text-left">Tanggal</th><th class="px-4 py-3 text-left">Kategori</th><th class="px-4 py-3 text-left">Tipe</th><th class="px-4 py-3 text-left">Metode</th><th class="px-4 py-3 text-right">Nominal</th><th class="px-4 py-3 text-left">Catatan</th><th class="px-4 py-3 text-right">Aksi</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">${items.length ? transactionRows(items) : `<tr><td colspan="7" class="p-6">${emptyState("Belum ada laporan", "Tidak ada transaksi pada rentang ini.")}</td></tr>`}</tbody>
        </table>
      </div>
      <div class="space-y-4 md:hidden">${items.length ? transactionCards(items) : emptyState("Belum ada laporan", "Tidak ada transaksi pada rentang ini.")}</div>
    </section>
  `;
  root.querySelector("[data-filter-report]").addEventListener("click", () => {
    state.filters.reportStart = root.querySelector("[name='reportStart']").value;
    state.filters.reportEnd = root.querySelector("[name='reportEnd']").value;
    renderReportsPage();
  });
  root.querySelector("[data-reset-report]").addEventListener("click", () => {
    state.filters.reportStart = "";
    state.filters.reportEnd = "";
    renderReportsPage();
  });
  root.querySelector("[data-export-report]").addEventListener("click", () => showToast("Export laporan disimulasikan.", "info"));
  bindGlobalActions(root);
}

function renderSettingsPage() {
  const root = byId("settings-page");
  if (!root) return;
  const data = state.businessSettings;
  root.innerHTML = `
    <section class="mx-auto max-w-3xl space-y-6">
      ${pageHeading("Pengaturan", "Ubah profil bisnis dan preferensi tampilan.")}
      <form id="settings-form" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div class="grid gap-4 md:grid-cols-2">
          ${inputField("businessName", "Nama bisnis", "text", data.businessName)}
          ${selectField("currency", "Mata uang", [["IDR", "IDR"], ["USD", "USD"], ["SGD", "SGD"]], data.currency)}
          ${selectField("dateFormat", "Format tanggal", [["DD/MM/YYYY", "DD/MM/YYYY"], ["YYYY-MM-DD", "YYYY-MM-DD"], ["DD MMM YYYY", "DD MMM YYYY"]], data.dateFormat)}
          ${inputField("monthlyTarget", "Target saldo bulanan", "number", data.monthlyTarget)}
          ${selectField("theme", "Tema", [["light", "Light"], ["compact", "Compact"]], data.theme)}
        </div>
        <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" data-reset-settings>Reset</button>
          <button type="submit" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">Simpan Pengaturan</button>
        </div>
      </form>
    </section>
  `;
  byId("settings-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    state.businessSettings = {
      businessName: form.get("businessName"),
      currency: form.get("currency"),
      dateFormat: form.get("dateFormat"),
      monthlyTarget: Number(form.get("monthlyTarget")),
      theme: form.get("theme")
    };
    showToast("Pengaturan berhasil disimpan.");
    renderSettingsPage();
  });
  root.querySelector("[data-reset-settings]").addEventListener("click", () => {
    state.businessSettings = { ...businessSettings };
    showToast("Pengaturan dikembalikan ke data awal.", "info");
    renderSettingsPage();
  });
}

function showTransactionDetail(id) {
  const item = state.transactions.find((transaction) => transaction.id === id);
  if (!item) return;
  const root = byId("modal-root");
  root.innerHTML = `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 class="text-lg font-semibold text-slate-900">Detail Transaksi</h2>
        <div class="mt-5 space-y-3 text-sm text-slate-600">
          <p><span class="font-semibold text-slate-900">Tanggal:</span> ${formatDate(item.date)}</p>
          <p><span class="font-semibold text-slate-900">Kategori:</span> ${item.category}</p>
          <p><span class="font-semibold text-slate-900">Tipe:</span> ${getTypeLabel(item.type)}</p>
          <p><span class="font-semibold text-slate-900">Metode:</span> ${item.paymentMethod}</p>
          <p><span class="font-semibold text-slate-900">Nominal:</span> ${formatCurrency(item.amount)}</p>
          <p><span class="font-semibold text-slate-900">Catatan:</span> ${item.note}</p>
        </div>
        <div class="mt-6 flex justify-end">
          <button type="button" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700" data-modal-cancel>Tutup</button>
        </div>
      </div>
    </div>
  `;
  root.querySelector("[data-modal-cancel]").addEventListener("click", closeModal);
}

function deleteTransaction(id) {
  const item = state.transactions.find((transaction) => transaction.id === id);
  if (!item) return;
  showConfirmModal(`Apakah Anda yakin ingin menghapus transaksi "${item.category}" senilai ${formatCurrency(item.amount)}?`, () => {
    state.transactions = state.transactions.filter((transaction) => transaction.id !== id);
    showToast("Transaksi berhasil dihapus.");
    const page = window.location.hash.replace("#", "") || "dashboard";
    if (pageRenderers[page]) pageRenderers[page]();
  });
}

const initApp = () => {
  renderMenuItems();
  const initialPage = window.location.hash.replace("#", "") || "dashboard";
  navigateTo(menus.some((item) => item.page === initialPage) ? initialPage : "dashboard");
};

window.addEventListener("DOMContentLoaded", initApp);
