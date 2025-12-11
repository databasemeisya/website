// app.js
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// =========================
//  Supabase Init
// =========================
const SUPABASE_URL = "https://ezgdiavutixitqbfgrsb.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6Z2RpYXZ1dGl4aXRxYmZncnNiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzNzgxNzgsImV4cCI6MjA4MDk1NDE3OH0.EQ3awupuwF0N22FuGMRrBdNsbS9t2v6HsL6FPJX5Ysk";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// =========================
//  Helpers
// =========================
const Utils = {
  formatRupiah(value) {
    const num = Number(value || 0);
    return num.toLocaleString("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    });
  },

  showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2600);
  },

  todayDateStr() {
    const now = new Date();
    return now.toISOString().slice(0, 10);
  },

  parseDateInputOrToday(el) {
    if (!el) return this.todayDateStr();
    return el.value || this.todayDateStr();
  },

  startOfWeek(dateStr) {
    const d = new Date(dateStr);
    const day = d.getDay() || 7; // Monday as start
    d.setDate(d.getDate() - (day - 1));
    return d.toISOString().slice(0, 10);
  },

  addDays(dateStr, days) {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  },

  toDate(d) {
    return typeof d === "string" ? new Date(d) : d;
  },

  groupBy(array, keyFn) {
    return array.reduce((acc, item) => {
      const key = keyFn(item);
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});
  },
};

// =========================
//  Parallax + Tabs
// =========================
const UI = (() => {
  function initParallax() {
    const bgLayers = document.querySelectorAll(".parallax-layer");
    const sections = document.querySelectorAll(".parallax-section");

    window.addEventListener("scroll", () => {
      const scrollY = window.scrollY;

      bgLayers.forEach((el) => {
        const speed = Number(el.dataset.speed || 0.25);
        el.style.transform = `translateY(${scrollY * speed * -0.2}px)`;
      });

      sections.forEach((sec) => {
        const speed = Number(sec.dataset.speed || 0.3);
        const rect = sec.getBoundingClientRect();
        const offset = rect.top - window.innerHeight / 2;
        sec.style.transform = `translateY(${offset * -0.03 * speed}px)`;
      });
    });
  }

  function initTabs() {
    const navLinks = document.querySelectorAll(".nav-link");
    const tabViews = document.querySelectorAll(".tab-view");
    const heroButtons = document.querySelectorAll("[data-target]");

    function activateTab(id) {
      tabViews.forEach((view) => {
        if (view.id === id) {
          view.classList.remove("hidden");
          requestAnimationFrame(() => {
            view.classList.remove("opacity-0", "translate-y-4");
          });
        } else {
          view.classList.add("opacity-0", "translate-y-4");
          setTimeout(() => {
            if (view.id !== id) view.classList.add("hidden");
          }, 250);
        }
      });

      navLinks.forEach((link) => {
        link.classList.toggle("active", link.dataset.target === id);
      });
    }

    navLinks.forEach((link) => {
      link.addEventListener("click", () => activateTab(link.dataset.target));
    });

    heroButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.target;
        if (!target) return;
        activateTab(target);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    activateTab("stok-view");
  }

  return {
    init() {
      initParallax();
      initTabs();
    },
  };
})();

// =========================
//  Charts (Hero + Report)
// =========================
const Charts = (() => {
  let heroChart;
  let reportChart;

  function initHeroSparkline() {
    const ctx = document.getElementById("hero-sparkline");
    if (!ctx) return;
    const dummyData = [0, 12, 25, 18, 30, 42, 38, 50];

    heroChart = new Chart(ctx, {
      type: "line",
      data: {
        labels: dummyData.map((_, i) => i + 1),
        datasets: [
          {
            data: dummyData,
            fill: true,
            tension: 0.4,
            borderWidth: 1.8,
            pointRadius: 0,
            borderColor: "rgba(15,23,42,0.9)",
            backgroundColor: "rgba(15,23,42,0.1)",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { display: false },
          y: { display: false },
        },
      },
    });
  }

  function initReportChart() {
    const ctx = document.getElementById("report-area-chart");
    if (!ctx) return;
    reportChart = new Chart(ctx, {
      type: "line",
      data: {
        labels: [],
        datasets: [
          {
            label: "Pendapatan",
            data: [],
            fill: true,
            tension: 0.35,
            borderWidth: 2,
            pointRadius: 2,
            pointHoverRadius: 3,
            borderColor: "rgba(56,189,248,0.9)",
            backgroundColor: "rgba(56,189,248,0.18)",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => Utils.formatRupiah(ctx.parsed.y),
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: "rgba(148,163,184,0.9)",
              font: { size: 10 },
            },
          },
          y: {
            grid: { color: "rgba(51,65,85,0.6)" },
            ticks: {
              color: "rgba(148,163,184,0.9)",
              font: { size: 10 },
              callback: (v) => (v >= 1000000 ? `${v / 1000000}jt` : v),
            },
          },
        },
      },
    });
  }

  function updateHeroFromTodaySummary({ revenue, items, topProduct }) {
    document.getElementById("hero-today-revenue").textContent =
      Utils.formatRupiah(revenue);
    document.getElementById("hero-items-sold").textContent = items;
    document.getElementById("hero-top-product").textContent =
      topProduct || "–";
  }

  function updateReportChart(labels, data) {
    if (!reportChart) return;
    reportChart.data.labels = labels;
    reportChart.data.datasets[0].data = data;
    reportChart.update();
  }

  return {
    init() {
      initHeroSparkline();
      initReportChart();
    },
    updateHeroFromTodaySummary,
    updateReportChart,
  };
})();

// =========================
//  Master Penjual & Menu
// =========================
const MasterModule = (() => {
  const form = document.getElementById("master-form");
  const sellerInput = document.getElementById("master-seller");
  const productInput = document.getElementById("master-product");
  const searchInput = document.getElementById("master-search");
  const tbody = document.getElementById("master-table-body");
  const emptyState = document.getElementById("master-empty-state");
  const sellerDatalist = document.getElementById("seller-datalist");
  const productDatalist = document.getElementById("product-datalist");

  let masterData = [];

  async function fetchMaster() {
    const { data, error } = await supabase
      .from("seller_menu_master")
      .select("*")
      .order("seller_name", { ascending: true })
      .order("product_name", { ascending: true });

    if (error) {
      console.error(error);
      return [];
    }
    return data || [];
  }

  function renderDatalists(data) {
    if (!sellerDatalist || !productDatalist) return;

    const sellerSet = new Set();
    const productSet = new Set();

    data.forEach((row) => {
      if (row.seller_name) sellerSet.add(row.seller_name);
      if (row.product_name) productSet.add(row.product_name);
    });

    sellerDatalist.innerHTML = "";
    productDatalist.innerHTML = "";

    sellerSet.forEach((name) => {
      const opt = document.createElement("option");
      opt.value = name;
      sellerDatalist.appendChild(opt);
    });

    productSet.forEach((name) => {
      const opt = document.createElement("option");
      opt.value = name;
      productDatalist.appendChild(opt);
    });
  }

  function renderTable() {
    if (!tbody) return;
    tbody.innerHTML = "";

    const term = (searchInput?.value || "").toLowerCase().trim();
    const filtered = masterData.filter((row) => {
      if (!term) return true;
      return (
        row.seller_name.toLowerCase().includes(term) ||
        row.product_name.toLowerCase().includes(term)
      );
    });

    if (!filtered.length) {
      emptyState?.classList.remove("hidden");
      return;
    }
    emptyState?.classList.add("hidden");

    filtered.forEach((row) => {
      const tr = document.createElement("tr");
      tr.className = "hover:bg-white/5 transition-colors";
      tr.innerHTML = `
        <td class="px-3 py-2">${row.seller_name}</td>
        <td class="px-3 py-2">${row.product_name}</td>
        <td class="px-3 py-2 text-right">${Utils.formatRupiah(
          row.price || 10000
        )}</td>
        <td class="px-3 py-2 text-right">
          <button data-master-delete-id="${row.id}"
            class="text-[11px] text-red-300 hover:text-red-200 underline-offset-2 hover:underline">
            Hapus
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll("button[data-master-delete-id]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.masterDeleteId;
        const { error } = await supabase
          .from("seller_menu_master")
          .delete()
          .eq("id", id);
        if (error) {
          console.error(error);
          Utils.showToast("Gagal menghapus master penjual/menu.");
        } else {
          Utils.showToast("Master penjual/menu dihapus.");
          await reload();
        }
      });
    });
  }

  async function reload() {
    masterData = await fetchMaster();
    renderDatalists(masterData);
    renderTable();
  }

  function bindEvents() {
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const seller = sellerInput.value.trim();
        const product = productInput.value.trim();
        if (!seller || !product) return;

        const { error } = await supabase.from("seller_menu_master").upsert(
          {
            seller_name: seller,
            product_name: product,
            price: 10000,
          },
          { onConflict: "seller_name,product_name" }
        );

        if (error) {
          console.error(error);
          Utils.showToast("Gagal menyimpan master penjual/menu.");
        } else {
          Utils.showToast("Master penjual/menu disimpan.");
          form.reset();
          await reload();
        }
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => renderTable());
    }
  }

  return {
    async init() {
      bindEvents();
      await reload();
    },
  };
})();

// =========================
//  Stock Module
// =========================
const StockModule = (() => {
  const form = document.getElementById("stock-form");
  const dateInput = document.getElementById("stock-date");
  const searchInput = document.getElementById("stock-search");
  const tbody = document.getElementById("stock-table-body");
  const emptyState = document.getElementById("stock-empty-state");

  function bindEvents() {
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const seller = document.getElementById("stock-seller").value.trim();
      const product = document.getElementById("stock-product").value.trim();
      const qty = Number(document.getElementById("stock-qty").value || 0);
      const dateStr = Utils.parseDateInputOrToday(dateInput);

      if (!seller || !product || qty < 0) return;

      const price = 10000;
      const { error } = await supabase
        .from("stocks")
        .upsert(
          {
            seller_name: seller,
            product_name: product,
            opening_stock: qty,
            remaining_stock: qty,
            price,
            stock_date: dateStr,
          },
          { onConflict: "seller_name,product_name,stock_date" }
        );

      if (error) {
        console.error(error);
        Utils.showToast("Gagal menyimpan stok.");
      } else {
        Utils.showToast("Stok harian berhasil disimpan / diupdate.");
        form.reset();
        dateInput.value = dateStr;
        await refreshStockTable();
        await SalesModule.refreshTodayFromStockChange();
      }
    });

    if (dateInput) {
      dateInput.value = Utils.todayDateStr();
      dateInput.addEventListener("change", refreshStockTable);
    }

    if (searchInput) {
      searchInput.addEventListener("input", refreshStockTable);
    }
  }

  async function fetchStocks(dateStr) {
    const { data, error } = await supabase
      .from("stocks")
      .select("*")
      .eq("stock_date", dateStr)
      .order("seller_name", { ascending: true })
      .order("product_name", { ascending: true });

    if (error) {
      console.error(error);
      return [];
    }
    return data || [];
  }

  async function refreshStockTable() {
    if (!tbody) return;
    const dateStr = Utils.parseDateInputOrToday(dateInput);
    const term = (searchInput?.value || "").toLowerCase();

    const stocks = await fetchStocks(dateStr);
    tbody.innerHTML = "";

    const filtered = stocks.filter((row) => {
      if (!term) return true;
      return (
        row.seller_name.toLowerCase().includes(term) ||
        row.product_name.toLowerCase().includes(term)
      );
    });

    if (filtered.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }
    emptyState.classList.add("hidden");

    filtered.forEach((row) => {
      const tr = document.createElement("tr");
      tr.className = "hover:bg-white/5 transition-colors";

      tr.innerHTML = `
        <td class="px-3 py-2">${row.seller_name}</td>
        <td class="px-3 py-2">${row.product_name}</td>
        <td class="px-3 py-2 text-right">
          <input data-stock-id="${row.id}" type="number" min="0"
            class="w-20 text-right bg-transparent border border-white/10 rounded-full px-2 py-0.5 text-xs"
            value="${row.opening_stock}" />
        </td>
        <td class="px-3 py-2 text-right">${Utils.formatRupiah(row.price)}</td>
        <td class="px-3 py-2 text-right">
          <button data-delete-id="${row.id}"
            class="text-[11px] text-red-300 hover:text-red-200 underline-offset-2 hover:underline">
            Hapus
          </button>
        </td>
      `;

      tbody.appendChild(tr);
    });

    // edit stok awal
    tbody.querySelectorAll("input[data-stock-id]").forEach((input) => {
      input.addEventListener("change", async (e) => {
        const id = e.target.dataset.stockId;
        const newQty = Number(e.target.value || 0);
        const { error } = await supabase
          .from("stocks")
          .update({
            opening_stock: newQty,
            remaining_stock: newQty,
          })
          .eq("id", id);

        if (error) {
          console.error(error);
          Utils.showToast("Gagal update stok.");
        } else {
          Utils.showToast("Stok diupdate.");
          await SalesModule.refreshTodayFromStockChange();
        }
      });
    });

    // delete
    tbody.querySelectorAll("button[data-delete-id]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.deleteId;
        const { error } = await supabase.from("stocks").delete().eq("id", id);
        if (error) {
          console.error(error);
          Utils.showToast("Gagal menghapus stok.");
        } else {
          Utils.showToast("Stok dihapus.");
          await refreshStockTable();
          await SalesModule.refreshTodayFromStockChange();
        }
      });
    });
  }

  return {
    async init() {
      bindEvents();
      await refreshStockTable();
    },
    refreshStockTable,
  };
})();

// =========================
//  Sales Module
// =========================
const SalesModule = (() => {
  const sellerSearch = document.getElementById("sales-seller-search");
  const productListEl = document.getElementById("sales-product-list");
  const salesDateInput = document.getElementById("sales-date");
  const salesTableBody = document.getElementById("sales-table-body");
  const salesEmptyState = document.getElementById("sales-empty-state");

  async function fetchSellerProducts(seller, dateStr) {
    // stok hari ini untuk penjual tersebut
    const { data, error } = await supabase
      .from("stocks")
      .select("*")
      .eq("seller_name", seller)
      .eq("stock_date", dateStr)
      .order("product_name", { ascending: true });

    if (error) {
      console.error(error);
      return [];
    }

    // jika belum input stok hari ini → jangan paksa jual, suruh input stok dulu
    if (!data || data.length === 0) {
      return [];
    }

    return data;
  }

  async function renderSellerProducts() {
    if (!sellerSearch || !productListEl) return;
    const seller = sellerSearch.value.trim();
    const dateStr = Utils.parseDateInputOrToday(salesDateInput || null);

    if (!seller) {
      productListEl.innerHTML =
        '<p class="text-[11px] text-slate-400">Ketik nama penjual untuk menampilkan daftar barang.</p>';
      return;
    }

    const products = await fetchSellerProducts(seller, dateStr);
    if (products.length === 0) {
      productListEl.innerHTML =
        '<p class="text-[11px] text-slate-400">Belum ada stok hari ini untuk penjual ini. Silakan input stok di menu <b>Stok</b> terlebih dahulu.</p>';
      return;
    }

    productListEl.innerHTML = "";
    products.forEach((p) => {
      const opening = p.opening_stock || 0;
      const remaining = p.remaining_stock ?? opening;
      const soldSoFar = Math.max(0, opening - remaining);

      const div = document.createElement("div");
      div.className =
        "flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2.5 hover:border-cyan-400/60 transition-colors";

      div.innerHTML = `
        <div>
          <p class="text-[12px] font-medium text-slate-50">${p.product_name}</p>
          <p class="text-[10px] text-slate-400">
            Stok awal: <span class="font-semibold">${opening}</span> pcs • 
            Terjual: <span class="font-semibold">${soldSoFar}</span> pcs • 
            Sisa: <span class="font-semibold">${remaining}</span> pcs<br />
            ${Utils.formatRupiah(p.price || 10000)} / pcs
          </p>
        </div>
        <div class="flex flex-col items-end gap-1">
          <input type="number" min="0"
            class="w-20 text-xs text-right bg-transparent border border-white/15 rounded-full px-2 py-1"
            placeholder="sisa"
          />
          <button class="pill-btn subtle !px-3 !py-1 !text-[10px]">
            Simpan Sisa
          </button>
        </div>
      `;

      const qtyInput = div.querySelector("input[type='number']");
      const btn = div.querySelector("button");

      btn.addEventListener("click", async () => {
        const sisa = Number(qtyInput.value || 0);
        const openingStock = p.opening_stock || 0;
        const prevRemaining = p.remaining_stock ?? openingStock;

        if (openingStock === 0 && prevRemaining === 0) {
          Utils.showToast("Stok awal belum diinput untuk menu ini.");
          return;
        }

        if (sisa < 0) {
          Utils.showToast("Sisa stok tidak boleh negatif.");
          return;
        }

        if (sisa > openingStock) {
          Utils.showToast("Sisa stok tidak boleh lebih besar dari stok awal.");
          return;
        }

        const sold = Math.max(0, prevRemaining - sisa);
        if (sold === 0) {
          Utils.showToast("Tidak ada penjualan baru dari update sisa stok.");
          return;
        }

        const price = p.price || 10000;
        const totalAmount = sold * price;
        const dateStrForSale = Utils.parseDateInputOrToday(
          salesDateInput || null
        );

        const { error } = await supabase.from("sales").insert({
          seller_name: p.seller_name,
          product_name: p.product_name,
          qty: sold,
          price,
          total_amount: totalAmount,
          sale_date: dateStrForSale,
        });

        if (error) {
          console.error(error);
          Utils.showToast("Gagal mencatat penjualan.");
          return;
        }

        if (p.id) {
          const { error: err2 } = await supabase
            .from("stocks")
            .update({ remaining_stock: sisa })
            .eq("id", p.id);
          if (err2) console.error(err2);
          else p.remaining_stock = sisa;
        }

        Utils.showToast(
          `Penjualan tercatat (${sold} pcs) berdasarkan sisa stok.`
        );
        qtyInput.value = "";
        await refreshSalesSummary();
        await DashboardSummary.refresh();
        await renderSellerProducts(); // refresh tampilan stok awal/terjual/sisa
      });

      productListEl.appendChild(div);
    });
  }

  async function fetchSalesByDate(dateStr) {
    const { data, error } = await supabase
      .from("sales")
      .select("*")
      .eq("sale_date", dateStr)
      .order("sale_timestamp", { ascending: true });

    if (error) {
      console.error(error);
      return [];
    }
    return data || [];
  }

  async function refreshSalesSummary() {
    const dateStr = Utils.parseDateInputOrToday(salesDateInput || null);
    const sales = await fetchSalesByDate(dateStr);

    const totalRevenue = sales.reduce(
      (sum, s) => sum + (s.total_amount || 0),
      0
    );
    const totalItems = sales.reduce((sum, s) => sum + (s.qty || 0), 0);

    document.getElementById("sales-today-revenue").textContent =
      Utils.formatRupiah(totalRevenue);
    document.getElementById("sales-today-items").textContent = totalItems;
    document.getElementById("sales-today-transactions").textContent =
      sales.length;

    // Table
    salesTableBody.innerHTML = "";
    if (!sales.length) {
      salesEmptyState.classList.remove("hidden");
    } else {
      salesEmptyState.classList.add("hidden");
      sales.forEach((s) => {
        const tr = document.createElement("tr");
        tr.className = "hover:bg-white/5 transition-colors";
        const time = new Date(s.sale_timestamp).toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        });
        tr.innerHTML = `
          <td class="px-3 py-2">${time}</td>
          <td class="px-3 py-2">${s.seller_name}</td>
          <td class="px-3 py-2">${s.product_name}</td>
          <td class="px-3 py-2 text-right">${s.qty}</td>
          <td class="px-3 py-2 text-right">${Utils.formatRupiah(
            s.total_amount
          )}</td>
        `;
        salesTableBody.appendChild(tr);
      });
    }
  }

  async function refreshTodayFromStockChange() {
    await refreshSalesSummary();
    await DashboardSummary.refresh();
  }

  function bindEvents() {
    if (sellerSearch) {
      sellerSearch.addEventListener("input", () => {
        setTimeout(renderSellerProducts, 200);
      });
    }

    if (salesDateInput) {
      salesDateInput.value = Utils.todayDateStr();
      salesDateInput.addEventListener("change", async () => {
        await refreshSalesSummary();
        await renderSellerProducts();
      });
    }
  }

  return {
    async init() {
      bindEvents();
      await refreshSalesSummary();
    },
    refreshTodayFromStockChange,
    fetchSalesByDate,
    renderSellerProducts,
  };
})();

// =========================
//  Laporan Module
// =========================
const ReportModule = (() => {
  const rangeButtons = document.querySelectorAll(".chip[data-range]");
  const rangeBlocks = {
    daily: document.getElementById("range-daily"),
    weekly: document.getElementById("range-weekly"),
    monthly: document.getElementById("range-monthly"),
    yearly: document.getElementById("range-yearly"),
  };

  const reportDate = document.getElementById("report-date");
  const reportWeekStart = document.getElementById("report-week-start");
  const reportMonth = document.getElementById("report-month");
  const reportYear = document.getElementById("report-year");
  const runBtn = document.getElementById("report-run-btn");
  const exportBtn = document.getElementById("report-export-pdf-btn");

  const totalRevenueEl = document.getElementById("report-total-revenue");
  const totalItemsEl = document.getElementById("report-total-items");
  const avgPerDayEl = document.getElementById("report-average-per-day");
  const topProductsEl = document.getElementById("report-top-products");
  const sellersSummaryEl = document.getElementById("report-sellers-summary");

  let currentRange = "daily";
  let lastReportData = {
    labels: [],
    series: [],
    totalRevenue: 0,
    totalItems: 0,
    daysCount: 1,
    topProducts: [],
    sellersSummary: [],
    title: "",
  };

  function setRange(range) {
    currentRange = range;
    rangeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.range === range);
    });
    Object.entries(rangeBlocks).forEach(([key, el]) => {
      if (!el) return;
      el.classList.toggle("hidden", key !== range);
    });
  }

  function initDefaults() {
    const today = Utils.todayDateStr();
    if (reportDate) reportDate.value = today;
    if (reportWeekStart) reportWeekStart.value = Utils.startOfWeek(today);
    if (reportMonth) reportMonth.value = today.slice(0, 7);
    if (reportYear) reportYear.value = today.slice(0, 4);
  }

  async function fetchRangeData() {
    const fromTo = getRangeFromTo();
    if (!fromTo) return [];
    const { from, to } = fromTo;

    const { data, error } = await supabase
      .from("sales")
      .select("*")
      .gte("sale_date", from)
      .lte("sale_date", to)
      .order("sale_date", { ascending: true });

    if (error) {
      console.error(error);
      return [];
    }
    return data || [];
  }

  function getRangeFromTo() {
    const today = Utils.todayDateStr();

    if (currentRange === "daily") {
      const d = reportDate?.value || today;
      return { from: d, to: d, title: `Harian (${d})` };
    }
    if (currentRange === "weekly") {
      const start = reportWeekStart?.value || Utils.startOfWeek(today);
      const end = Utils.addDays(start, 6);
      return { from: start, to: end, title: `Mingguan (${start} s.d. ${end})` };
    }
    if (currentRange === "monthly") {
      const m = reportMonth?.value || today.slice(0, 7);
      const [year, month] = m.split("-");
      const from = `${year}-${month}-01`;
      const endDate = new Date(Number(year), Number(month), 0).getDate();
      const to = `${year}-${month}-${String(endDate).padStart(2, "0")}`;
      return { from, to, title: `Bulanan (${m})` };
    }
    if (currentRange === "yearly") {
      const y = reportYear?.value || today.slice(0, 4);
      const from = `${y}-01-01`;
      const to = `${y}-12-31`;
      return { from, to, title: `Tahunan (${y})` };
    }
    return null;
  }

  async function runReport() {
    const rangeInfo = getRangeFromTo();
    if (!rangeInfo) return;
    const { from, to, title } = rangeInfo;

    const data = await fetchRangeData();
    if (!data.length) {
      totalRevenueEl.textContent = Utils.formatRupiah(0);
      totalItemsEl.textContent = 0;
      avgPerDayEl.textContent = Utils.formatRupiah(0);
      topProductsEl.innerHTML =
        '<p class="text-[11px] text-slate-400">Belum ada data penjualan pada rentang ini.</p>';
      sellersSummaryEl.innerHTML =
        '<p class="text-[11px] text-slate-400">Belum ada data penjual pada rentang ini.</p>';
      Charts.updateReportChart([], []);
      lastReportData = {
        labels: [],
        series: [],
        totalRevenue: 0,
        totalItems: 0,
        daysCount: 1,
        topProducts: [],
        sellersSummary: [],
        title,
        from,
        to,
      };
      return;
    }

    // Group by sale_date
    const groupedByDate = Utils.groupBy(data, (row) => row.sale_date);
    const labels = Object.keys(groupedByDate).sort(
      (a, b) => new Date(a) - new Date(b)
    );
    const series = labels.map((d) =>
      groupedByDate[d].reduce((sum, s) => sum + (s.total_amount || 0), 0)
    );

    const totalRevenue = data.reduce(
      (sum, s) => sum + (s.total_amount || 0),
      0
    );
    const totalItems = data.reduce((sum, s) => sum + (s.qty || 0), 0);
    const dayCount = labels.length || 1;
    const avgPerDay = totalRevenue / dayCount;

    totalRevenueEl.textContent = Utils.formatRupiah(totalRevenue);
    totalItemsEl.textContent = totalItems;
    avgPerDayEl.textContent = Utils.formatRupiah(avgPerDay);

    // top products
    const groupedByProduct = Utils.groupBy(
      data,
      (row) => `${row.product_name}`
    );
    const topProducts = Object.entries(groupedByProduct)
      .map(([name, rows]) => {
        const qty = rows.reduce((sum, r) => sum + (r.qty || 0), 0);
        const revenue = rows.reduce(
          (sum, r) => sum + (r.total_amount || 0),
          0
        );
        return { product_name: name, qty, revenue };
      })
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    topProductsEl.innerHTML = "";
    topProducts.forEach((p, idx) => {
      const div = document.createElement("div");
      div.className =
        "flex items-center justify-between text-slate-200/90 text-[11px]";
      div.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="w-4 h-4 rounded-full border border-white/10 flex items-center justify-center text-[9px] text-slate-300">
            ${idx + 1}
          </span>
          <span>${p.product_name}</span>
        </div>
        <div class="text-right">
          <p>${p.qty} pcs</p>
          <p class="text-[10px] text-slate-400">${Utils.formatRupiah(
            p.revenue
          )}</p>
        </div>
      `;
      topProductsEl.appendChild(div);
    });

    // Rekap per penjual (fee sharing)
    const groupedBySeller = Utils.groupBy(
      data,
      (row) => row.seller_name || "Tanpa Nama"
    );
    const sellersSummary = Object.entries(groupedBySeller)
      .map(([name, rows]) => {
        const qty = rows.reduce((sum, r) => sum + (r.qty || 0), 0);
        const revenue = rows.reduce(
          (sum, r) => sum + (r.total_amount || 0),
          0
        );
        const feePelapak = qty * 1000;
        const pemilikStok = revenue - feePelapak;
        return { seller_name: name, qty, revenue, feePelapak, pemilikStok };
      })
      .sort((a, b) => b.revenue - a.revenue);

    sellersSummaryEl.innerHTML = "";
    sellersSummary.forEach((s) => {
      const row = document.createElement("div");
      row.className =
        "flex flex-col md:flex-row md:items-center md:justify-between text-[11px] py-1 border-b border-white/5 last:border-b-0";
      row.innerHTML = `
        <div class="mb-1 md:mb-0">
          <p class="font-medium text-slate-100">${s.seller_name}</p>
          <p class="text-slate-400">${s.qty} pcs • Pendapatan kotor ${Utils.formatRupiah(
        s.revenue
      )}</p>
        </div>
        <div class="text-right space-y-0.5">
          <p>Fee Pelapak: <span class="font-semibold">${Utils.formatRupiah(
            s.feePelapak
          )}</span></p>
          <p>Pemilik Stok: <span class="font-semibold">${Utils.formatRupiah(
            s.pemilikStok
          )}</span></p>
        </div>
      `;
      sellersSummaryEl.appendChild(row);
    });

    Charts.updateReportChart(labels, series);

    lastReportData = {
      labels,
      series,
      totalRevenue,
      totalItems,
      daysCount: dayCount,
      topProducts,
      sellersSummary,
      title,
      from,
      to,
    };
  }

  function exportToPDF() {
    const { jsPDF } = window.jspdf || {};
    if (!jsPDF) {
      Utils.showToast("jsPDF tidak tersedia.");
      return;
    }

    const doc = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: "a4",
    });

    const margin = 15;
    let y = margin;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Laporan Penjualan 10K", margin, y);
    y += 8;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(lastReportData.title || "(rentang tidak diketahui)", margin, y);
    y += 10;

    // Summary
    const totalFeePelapak = lastReportData.totalItems * 1000;
    const totalPemilikStok = lastReportData.totalRevenue - totalFeePelapak;

    doc.setFont("helvetica", "bold");
    doc.text("Ringkasan", margin, y);
    y += 6;
    doc.setFont("helvetica", "normal");

    doc.text(
      `Total Pendapatan Kotor: ${Utils.formatRupiah(
        lastReportData.totalRevenue
      )}`,
      margin,
      y
    );
    y += 5;
    doc.text(
      `Total Item Terjual: ${lastReportData.totalItems} pcs`,
      margin,
      y
    );
    y += 5;
    doc.text(
      `Rata-rata per Hari: ${Utils.formatRupiah(
        lastReportData.totalRevenue / (lastReportData.daysCount || 1)
      )}`,
      margin,
      y
    );
    y += 5;
    doc.text(
      `Total Fee Pelapak (1.000/item): ${Utils.formatRupiah(
        totalFeePelapak
      )}`,
      margin,
      y
    );
    y += 5;
    doc.text(
      `Total untuk Pemilik Stok: ${Utils.formatRupiah(totalPemilikStok)}`,
      margin,
      y
    );
    y += 10;

    // Top products
    doc.setFont("helvetica", "bold");
    doc.text("Top Produk", margin, y);
    y += 6;
    doc.setFont("helvetica", "normal");

    if (!lastReportData.topProducts.length) {
      doc.text("Tidak ada data penjualan.", margin, y);
      y += 8;
    } else {
      lastReportData.topProducts.forEach((p, idx) => {
        const line = `${idx + 1}. ${p.product_name} - ${
          p.qty
        } pcs (${Utils.formatRupiah(p.revenue)})`;
        doc.text(line, margin, y);
        y += 5;
      });
      y += 5;
    }

    // Rekap per penjual
    doc.setFont("helvetica", "bold");
    doc.text("Rekap Per Penjual", margin, y);
    y += 6;
    doc.setFont("helvetica", "normal");

    if (!lastReportData.sellersSummary.length) {
      doc.text("Tidak ada data penjual.", margin, y);
    } else {
      lastReportData.sellersSummary.forEach((s) => {
        if (y > 270) {
          doc.addPage();
          y = margin;
        }
        doc.text(
          `${s.seller_name}: ${s.qty} pcs, Kotor ${Utils.formatRupiah(
            s.revenue
          )}`,
          margin,
          y
        );
        y += 5;
        doc.text(
          `   Fee Pelapak: ${Utils.formatRupiah(
            s.feePelapak
          )} | Pemilik Stok: ${Utils.formatRupiah(s.pemilikStok)}`,
          margin,
          y
        );
        y += 5;
      });
    }

    doc.save("laporan-penjualan-10k.pdf");
  }

  function bindEvents() {
    rangeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setRange(btn.dataset.range);
      });
    });

    if (runBtn) {
      runBtn.addEventListener("click", runReport);
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", exportToPDF);
    }
  }

  return {
    async init() {
      setRange("daily");
      initDefaults();
      bindEvents();
      await runReport();
    },
    runReport,
  };
})();

// =========================
//  Dashboard Summary (hero & stats)
// =========================
const DashboardSummary = (() => {
  async function refresh() {
    const todayStr = Utils.todayDateStr();
    const sales = await SalesModule.fetchSalesByDate(todayStr);

    const totalRevenue = sales.reduce(
      (sum, s) => sum + (s.total_amount || 0),
      0
    );
    const totalItems = sales.reduce((sum, s) => sum + (s.qty || 0), 0);

    const groupedProducts = Utils.groupBy(
      sales,
      (s) => s.product_name || "Produk"
    );
    let topProduct = null;
    let maxQty = 0;
    Object.entries(groupedProducts).forEach(([name, rows]) => {
      const qty = rows.reduce((sum, r) => sum + (r.qty || 0), 0);
      if (qty > maxQty) {
        maxQty = qty;
        topProduct = name;
      }
    });

    Charts.updateHeroFromTodaySummary({
      revenue: totalRevenue,
      items: totalItems,
      topProduct,
    });

    document.getElementById("stat-today-revenue").textContent =
      Utils.formatRupiah(totalRevenue);
    document.getElementById("stat-today-items").textContent = totalItems;
    document.getElementById("stat-today-top-product").textContent =
      topProduct || "–";
  }

  return { refresh };
})();

// =========================
//  Reset Day (UI only)
// =========================
function initResetButton() {
  const btn = document.getElementById("reset-day-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    // hanya reset tampilan hari ini, data di Supabase tetap untuk laporan
    const stockDate = document.getElementById("stock-date");
    const salesDate = document.getElementById("sales-date");
    const reportDate = document.getElementById("report-date");
    const stockSearch = document.getElementById("stock-search");
    const salesSearch = document.getElementById("sales-seller-search");

    if (stockDate) stockDate.value = "";
    if (salesDate) salesDate.value = "";
    if (reportDate) reportDate.value = "";
    if (stockSearch) stockSearch.value = "";
    if (salesSearch) salesSearch.value = "";

    const salesTable = document.getElementById("sales-table-body");
    const stockTable = document.getElementById("stock-table-body");
    const stockEmpty = document.getElementById("stock-empty-state");
    const salesEmpty = document.getElementById("sales-empty-state");
    const salesProductList = document.getElementById("sales-product-list");

    if (salesTable) salesTable.innerHTML = "";
    if (stockTable) stockTable.innerHTML = "";
    if (stockEmpty) stockEmpty.classList.remove("hidden");
    if (salesEmpty) salesEmpty.classList.remove("hidden");
    if (salesProductList) {
      salesProductList.innerHTML =
        '<p class="text-[11px] text-slate-400">Ketik nama penjual untuk menampilkan daftar barang.</p>';
    }

    // reset hero & quick stats ke 0 (agar tampil "hari baru")
    document.getElementById("hero-today-revenue").textContent =
      Utils.formatRupiah(0);
    document.getElementById("hero-items-sold").textContent = "0";
    document.getElementById("hero-top-product").textContent = "–";

    document.getElementById("stat-today-revenue").textContent =
      Utils.formatRupiah(0);
    document.getElementById("stat-today-items").textContent = "0";
    document.getElementById("stat-today-top-product").textContent = "–";

    document.getElementById("sales-today-revenue").textContent =
      Utils.formatRupiah(0);
    document.getElementById("sales-today-items").textContent = "0";
    document.getElementById("sales-today-transactions").textContent = "0";

    Utils.showToast(
      "Hari diakhiri. Tampilan direset, data tetap tersimpan di Supabase untuk laporan."
    );
  });
}

// =========================
//  Init all
// =========================
window.addEventListener("DOMContentLoaded", async () => {
  UI.init();
  Charts.init();
  await MasterModule.init();
  await StockModule.init();
  await SalesModule.init();
  await ReportModule.init();
  await DashboardSummary.refresh();
  initResetButton();
});

