(() => {
  const DEFAULT_CONFIG = {
    owner: "kuchiyose63",
    repo: "DS-STORE",
    branch: "main"
  };

  function getRepoConfig() {
    const metaOwner = document.querySelector('meta[name="ds-gh-owner"]')?.content?.trim();
    const metaRepo = document.querySelector('meta[name="ds-gh-repo"]')?.content?.trim();
    const metaBranch = document.querySelector('meta[name="ds-gh-branch"]')?.content?.trim();
    return {
      owner: metaOwner || window.DS_REPO_CONFIG?.owner || DEFAULT_CONFIG.owner,
      repo: metaRepo || window.DS_REPO_CONFIG?.repo || DEFAULT_CONFIG.repo,
      branch: metaBranch || window.DS_REPO_CONFIG?.branch || DEFAULT_CONFIG.branch
    };
  }

  function formatRupiah(amount) {
    const num = Number(amount || 0);
    return "Rp " + num.toLocaleString("id-ID");
  }

  async function fetchJsonNoCache(url) {
    const sep = url.includes("?") ? "&" : "?";
    const fullUrl = `${url}${sep}t=${Date.now()}`;
    const res = await fetch(fullUrl, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return res.json();
  }

  async function loadCatalogData() {
    const { owner, repo, branch } = getRepoConfig();
    const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/data/catalog.json`;
    const data = await fetchJsonNoCache(rawUrl);
    return {
      updatedAt: data.updatedAt || 0,
      store: data.store || {},
      products: Array.isArray(data.products) ? data.products : []
    };
  }

  async function loadOrderStatusData() {
    const { owner, repo, branch } = getRepoConfig();
    const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/data/order_status.json`;
    const data = await fetchJsonNoCache(rawUrl);
    return {
      updatedAt: data.updatedAt || 0,
      queue: data.queue || { currentServing: "-", waitingCount: 0 },
      orders: data.orders && typeof data.orders === "object" ? data.orders : {}
    };
  }

  function renderStoreStatusBanner(storeCfg, containerEl) {
    if (!containerEl) return;
    const isOpen = storeCfg?.storeOpen !== false;
    const openHour = storeCfg?.openHour || "08:00";
    const closeHour = storeCfg?.closeHour || "21:00";

    if (isOpen) {
      containerEl.className = "store-banner store-banner--open";
      containerEl.style.display = "flex";
      containerEl.innerHTML = `
        <strong>🟢 TOKO BUKA</strong>
        <span>Jam operasional: ${openHour} – ${closeHour} WIB</span>
      `;
    } else {
      const msg = storeCfg?.closedMessage ||
        "Toko sedang tutup. Pesanan tetap diterima dan akan diproses saat jam buka.";
      containerEl.className = "store-banner store-banner--closed";
      containerEl.style.display = "flex";
      containerEl.innerHTML = `
        <strong>🔴 TOKO TUTUP (${openHour} – ${closeHour} WIB)</strong>
        <span>${msg}</span>
      `;
    }
  }

  function getSharedProductCodeFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return (params.get("produk") || "").trim().toUpperCase();
  }

  function normalizeOrderCode(rawCode) {
    return String(rawCode || "")
      .replace(/^#/, "")
      .trim()
      .toUpperCase();
  }

  function resolveOrderStatusView(orderObj) {
    if (!orderObj) return null;
    const statusUpper = String(orderObj.status || "").trim().toUpperCase();
    const isReadyPickup = statusUpper === "SIAP DIAMBIL";
    return {
      code: normalizeOrderCode(orderObj.code || ""),
      status: orderObj.status || "-",
      isReadyPickup,
      badgeText: isReadyPickup ? "SIAP DIAMBIL DI TOKO" : (orderObj.status || "-"),
      queue: orderObj.queue || "-",
      shippingMethod: orderObj.shippingMethod || "",
      note: orderObj.note || "",
      cancelReason: orderObj.cancelReason || "",
      updatedAt: orderObj.updatedAt || ""
    };
  }

  window.StoreSync = {
    formatRupiah,
    loadCatalogData,
    loadOrderStatusData,
    renderStoreStatusBanner,
    getSharedProductCodeFromUrl,
    normalizeOrderCode,
    resolveOrderStatusView
  };
})();
