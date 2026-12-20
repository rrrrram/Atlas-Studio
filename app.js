/* Atlas Studio («اطلس زنده مینیاتوری») — Main Application Logic */
(function () {
  "use strict";

  const STORAGE_KEY = "atlas_studio_state_v1";
  const WORLD_ATLAS_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
  const FPS = 30;
  const MIN_DURATION = 60;
  const MAX_DURATION = 180;

  const STATUS_META = {
    unstarted: { label: "شروع‌نشده", color: "#32261c" },
    planning: { label: "برنامه‌ریزی", color: "#5c4b2b" },
    assets: { label: "دارایی آماده", color: "#355469" },
    blender: { label: "در بلندر", color: "#694127" },
    rendered: { label: "رندر شده", color: "#4d3d6e" },
    published: { label: "منتشر شده", color: "#295a45" }
  };

  const ASSET_HUBS = [
    {
      category: "مدل و تکسچر CC0",
      name: "Poly Haven",
      url: "https://polyhaven.com/all",
      note: "بانک رایگان HDRI، تکسچر PBR و مدل‌های آماده بدون حق کپی‌رایت."
    },
    {
      category: "تکسچر سقف CC0",
      name: "Poly Haven — Roof Tiles",
      url: "https://polyhaven.com/a/roof_tiles",
      note: "تکسچر PBR سفال سقف با نقشه‌های کامل Normal/Roughness/Displacement."
    },
    {
      category: "تکسچر خزه و سنگ",
      name: "rileyb3d — Mossy PBR",
      url: "https://rileyb3d.com/textures?category=Mossy",
      note: "مواد PBR خزه‌گرفته و طبیعی برای محوطه‌سازی مینیاتوری."
    },
    {
      category: "پک مدل Low/Mid Poly",
      name: "Quaternius",
      url: "https://quaternius.com/",
      note: "مدل‌های آماده GLB/FBX رایگان با لایسنس CC0 برای مونتاژ سریع."
    },
    {
      category: "معماری آماده",
      name: "Sketchfab — Japanese House",
      url: "https://sketchfab.com/tags/japanese-house",
      note: "جستجوی مدل‌های آماده معماری چوبی (لایسنس هر مدل را پیش از دانلود بررسی کنید)."
    },
    {
      category: "کاراکتر پایه رایگان",
      name: "Reallusion Free CC Bases",
      url: "https://www.reallusion.com/character-creator/free-3d-character-base.html",
      note: "مدل‌های پایه کاراکتر رایگان برای حضور مقیاس انسانی در مینیاتور."
    },
    {
      category: "صدای اره چوب (ASMR)",
      name: "BigSoundBank — Saw Wood",
      url: "https://bigsoundbank.com/saw-wood-s0559.html",
      note: "افکت صدای اره کردن چوب با کیفیت بالا و لایسنس آزاد."
    },
    {
      category: "پک صدای چوب",
      name: "Freesound — Wood Pack",
      url: "https://freesound.org/people/wavecal22/packs/30297/",
      note: "مجموعه صداهای برخورد، ترک و جابه‌جایی قطعات چوب."
    },
    {
      category: "صدای تبر (ASMR)",
      name: "Freesound — Axe Chopping",
      url: "https://freesound.org/people/EminYILDIRIM/sounds/553391/",
      note: "افکت صدای ضربه تبر به چوب برای همگام‌سازی با تایم‌لاین رویدادها."
    }
  ];

  // Common Persian country name aliases (for convenient search only; no country is pre-selected or locked)
  const FA_NAMES = {
    "392": "ژاپن",
    "364": "ایران",
    "380": "ایتالیا",
    "250": "فرانسه",
    "276": "آلمان",
    "826": "بریتانیا / انگلستان",
    "840": "ایالات متحده / آمریکا",
    "124": "کانادا",
    "156": "چین",
    "410": "کره جنوبی",
    "356": "هند",
    "792": "ترکیه",
    "818": "مصر",
    "300": "یونان",
    "724": "اسپانیا",
    "620": "پرتغال",
    "528": "هلند",
    "756": "سوئیس",
    "040": "اتریش",
    "578": "نروژ",
    "752": "سوئد",
    "246": "فنلاند",
    "643": "روسیه",
    "076": "برزیل",
    "484": "مکزیک",
    "604": "پرو",
    "032": "آرژانتین",
    "036": "استرالیا",
    "554": "نیوزیلند",
    "504": "مراکش",
    "400": "اردن",
    "368": "عراق",
    "682": "عربستان سعودی",
    "784": "امارات متحده عربی",
    "764": "تایلند",
    "704": "ویتنام",
    "360": "اندونزی",
    "608": "فیلیپین",
    "352": "ایسلند",
    "372": "ایرلند",
    "616": "لهستان",
    "203": "جمهوری چک",
    "348": "مجارستان",
    "191": "کرواسی",
    "804": "اوکراین",
    "051": "ارمنستان",
    "268": "گرجستان",
    "860": "ازبکستان",
    "524": "نپال",
    "496": "مغولستان",
    "710": "آفریقای جنوبی",
    "404": "کنیا",
    "566": "نیجریه"
  };

  function createEmptyState() {
    return {
      schemaVersion: 1,
      appName: "Atlas Studio",
      updatedAt: new Date().toISOString(),
      lastSyncedAt: null,
      tiles: {},
      longForm: {
        title: "تکامل معماری جهان در مینیاتور",
        transition: "atlas_map_fly",
        sequenceIds: []
      }
    };
  }

  let state = loadLocalState();
  let syncStatus = { state: "local", message: "" };
  let countriesData = [];
  let mapSvg = null;
  let mapGroup = null;
  let zoomBehavior = null;
  let mapFilter = "all";
  let tilesFilter = "all";
  let activeCountryId = null;
  let workingEvents = [];
  let toastTimer = null;

  // Helpers
  function $(id) {
    return document.getElementById(id);
  }

  function showToast(msg, durationMs) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("show");
    }, durationMs || 2600);
  }

  function clampDuration(val) {
    const n = Math.round(Number(val) || 90);
    return Math.max(MIN_DURATION, Math.min(MAX_DURATION, n));
  }

  function formatSec(sec) {
    const total = Math.max(0, Math.round(Number(sec) || 0));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + ":" + String(s).padStart(2, "0");
  }

  function formatDate(iso) {
    if (!iso) return "—";
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso;
      return d.toISOString().replace("T", " ").slice(0, 19) + " UTC";
    } catch (_) {
      return iso;
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function downloadText(filename, text, mime) {
    const blob = new Blob([text], { type: mime || "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg || "کپی شد!");
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(okMsg || "کپی شد!");
      } catch (e) {
        showToast("کپی خودکار ممکن نبود؛ دستی انتخاب کنید.");
      }
      document.body.removeChild(ta);
    }
  }

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyState();
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    } catch (_) {
      return createEmptyState();
    }
  }

  function normalizeState(raw) {
    const base = createEmptyState();
    if (!raw || typeof raw !== "object") return base;
    base.updatedAt = raw.updatedAt || base.updatedAt;
    base.lastSyncedAt = raw.lastSyncedAt || null;
    if (raw.tiles && typeof raw.tiles === "object") {
      Object.keys(raw.tiles).forEach((id) => {
        const t = raw.tiles[id];
        if (!t || typeof t !== "object") return;
        base.tiles[id] = {
          id: String(id),
          nameEn: String(t.nameEn || id),
          nameFa: String(t.nameFa || FA_NAMES[id] || t.nameEn || id),
          era: String(t.era || ""),
          structure: String(t.structure || ""),
          status: STATUS_META[t.status] ? t.status : "unstarted",
          durationSec: clampDuration(t.durationSec),
          sequencesCount: Math.max(1, Number(t.sequencesCount) || 6),
          blendUrl: String(t.blendUrl || ""),
          assetLinks: Array.isArray(t.assetLinks)
            ? t.assetLinks.map(String)
            : String(t.assetLinks || "")
                .split(/\r?\n/)
                .map((s) => s.trim())
                .filter(Boolean),
          asmrProfile: String(t.asmrProfile || ""),
          notes: String(t.notes || ""),
          timelineEvents: Array.isArray(t.timelineEvents) ? t.timelineEvents : [],
          isSample: !!t.isSample,
          updatedAt: t.updatedAt || new Date().toISOString()
        };
      });
    }
    if (raw.longForm && typeof raw.longForm === "object") {
      base.longForm.title = String(raw.longForm.title || base.longForm.title);
      base.longForm.transition = String(raw.longForm.transition || "atlas_map_fly");
      base.longForm.sequenceIds = Array.isArray(raw.longForm.sequenceIds)
        ? raw.longForm.sequenceIds.map(String).filter((id) => !!base.tiles[id])
        : [];
    }
    return base;
  }

  function saveLocalState(markUnsaved) {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      showToast("فضای ذخیره‌سازی محلی پر است.");
    }
    if (markUnsaved && syncStatus.state !== "syncing") {
      updateSyncBadge("unsaved", "تغییرات ذخیره‌نشده در درایو");
    }
    renderAll();
  }

  function updateSyncBadge(kind, msg) {
    syncStatus = { state: kind || "local", message: msg || "" };
    const labels = {
      local: "فقط محلی",
      synced: "همگام با درایو",
      unsaved: "ذخیره‌نشده",
      syncing: "در حال همگام‌سازی",
      conflict: "تعارض نسخه",
      error: "خطای همگام‌سازی"
    };
    const label = labels[syncStatus.state] || "فقط محلی";

    ["header-sync-badge", "settings-sync-badge"].forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.className = "sync-badge " + syncStatus.state;
    });
    if ($("header-sync-text")) $("header-sync-text").textContent = label;
    if ($("settings-sync-text")) $("settings-sync-text").textContent = label;

    const msgBox = $("sync-message-box");
    if (msgBox) {
      if (msg) {
        msgBox.style.display = "block";
        msgBox.textContent = msg;
        msgBox.className =
          "notice " +
          (syncStatus.state === "error" || syncStatus.state === "conflict"
            ? "danger"
            : syncStatus.state === "synced"
            ? "ok"
            : "warn");
      } else {
        msgBox.style.display = "none";
      }
    }
  }

  function getCountryDisplay(id, nameEn) {
    const fa = FA_NAMES[id];
    const en = nameEn || id;
    return {
      fa: fa || en,
      en,
      label: fa ? fa + " (" + en + ")" : en
    };
  }

  function getActiveTiles() {
    return Object.values(state.tiles).filter(Boolean);
  }

  // Tab Navigation
  function switchTab(tabName) {
    document.querySelectorAll(".tab-panel").forEach((el) => {
      el.classList.toggle("active", el.id === "tab-" + tabName);
    });
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    if (tabName === "map" && mapSvg) {
      setTimeout(() => updateMapStyles(), 40);
    }
  }

  // Status Filter Chips
  function renderFilterChips(containerId, current, onPick) {
    const container = $(containerId);
    if (!container) return;
    const keys = ["all", "unstarted", "planning", "assets", "blender", "rendered", "published"];
    container.innerHTML = keys
      .map((k) => {
        const text = k === "all" ? "همه" : STATUS_META[k].label;
        return (
          '<button type="button" class="chip' +
          (current === k ? " active" : "") +
          '" data-filter="' +
          k +
          '">' +
          text +
          "</button>"
        );
      })
      .join("");
    container.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => onPick(btn.dataset.filter));
    });
  }

  // KPIs
  function renderKpis() {
    const tiles = getActiveTiles();
    const blenderCount = tiles.filter((t) => t.status === "blender" || t.status === "rendered").length;
    const pubCount = tiles.filter((t) => t.status === "published").length;
    const totalSec = tiles.reduce((sum, t) => sum + clampDuration(t.durationSec), 0);

    $("kpi-total").textContent = String(tiles.length);
    $("kpi-blender").textContent = String(blenderCount);
    $("kpi-published").textContent = String(pubCount);
    $("kpi-minutes").textContent = formatSec(totalSec);

    const banner = $("clean-start-banner");
    if (banner) {
      banner.style.display = tiles.length === 0 ? "block" : "none";
    }
  }

  // World Map (D3-geo + world-atlas TopoJSON)
  async function initWorldMap() {
    const offlineEl = $("map-offline");
    if (!window.d3 || !window.topojson) {
      if (offlineEl) offlineEl.classList.add("show");
      return;
    }

    try {
      const resp = await fetch(WORLD_ATLAS_URL);
      if (!resp.ok) throw new Error("CDN fetch failed");
      const topo = await resp.json();
      if (offlineEl) offlineEl.classList.remove("show");

      const geo = window.topojson.feature(topo, topo.objects.countries);
      countriesData = geo.features
        .map((f) => {
          const id = String(f.id || "").padStart(3, "0");
          const nameEn = (f.properties && f.properties.name) || "Country " + id;
          const disp = getCountryDisplay(id, nameEn);
          return {
            id,
            nameEn: disp.en,
            nameFa: disp.fa,
            feature: f
          };
        })
        .sort((a, b) => a.nameEn.localeCompare(b.nameEn));

      const d3 = window.d3;
      const width = 960;
      const height = 500;
      mapSvg = d3
        .select("#world-map")
        .attr("viewBox", "0 0 " + width + " " + height)
        .attr("preserveAspectRatio", "xMidYMid meet");

      mapSvg.selectAll("*").remove();
      mapGroup = mapSvg.append("g");

      const projection = d3.geoNaturalEarth1().fitExtent(
        [
          [14, 14],
          [width - 14, height - 14]
        ],
        { type: "Sphere" }
      );
      const pathGen = d3.geoPath().projection(projection);

      mapGroup
        .append("path")
        .datum({ type: "Sphere" })
        .attr("class", "sphere")
        .attr("d", pathGen);

      mapGroup
        .append("path")
        .datum(d3.geoGraticule10())
        .attr("class", "graticule")
        .attr("d", pathGen);

      mapGroup
        .selectAll(".country-path")
        .data(countriesData)
        .join("path")
        .attr("class", "country-path")
        .attr("data-id", (d) => d.id)
        .attr("d", (d) => pathGen(d.feature))
        .on("mouseenter", function (_, d) {
          const tile = state.tiles[d.id];
          const st = tile ? STATUS_META[tile.status].label : "شروع‌نشده";
          $("map-tooltip").textContent = d.nameFa + " — " + st;
        })
        .on("click", function (_, d) {
          openTileSheet(d.id, d.nameEn);
        });

      zoomBehavior = d3
        .zoom()
        .scaleExtent([1, 10])
        .on("zoom", (event) => {
          mapGroup.attr("transform", event.transform);
        });

      mapSvg.call(zoomBehavior);

      $("zoom-in").onclick = () => mapSvg.transition().duration(220).call(zoomBehavior.scaleBy, 1.45);
      $("zoom-out").onclick = () => mapSvg.transition().duration(220).call(zoomBehavior.scaleBy, 0.7);
      $("zoom-reset").onclick = () =>
        mapSvg.transition().duration(260).call(zoomBehavior.transform, d3.zoomIdentity);

      updateMapStyles();
    } catch (_) {
      if (offlineEl) offlineEl.classList.add("show");
    }
  }

  function updateMapStyles() {
    if (!mapGroup) return;
    mapGroup.selectAll(".country-path").each(function (d) {
      const tile = state.tiles[d.id];
      const st = tile ? tile.status : "unstarted";
      let cls = "country-path status-" + st;
      if (activeCountryId === d.id) cls += " selected";
      if (mapFilter !== "all" && st !== mapFilter) cls += " dimmed";
      this.setAttribute("class", cls);
    });
  }

  function setupMapSearch() {
    const input = $("map-search");
    const box = $("map-search-results");
    if (!input || !box) return;

    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        box.classList.remove("open");
        box.innerHTML = "";
        return;
      }
      const matches = countriesData
        .filter(
          (c) =>
            c.nameEn.toLowerCase().includes(q) ||
            c.nameFa.toLowerCase().includes(q) ||
            c.id.includes(q)
        )
        .slice(0, 12);

      if (matches.length === 0) {
        box.innerHTML = '<div class="search-item" style="color:var(--text-muted);">کشوری پیدا نشد</div>';
      } else {
        box.innerHTML = matches
          .map((c) => {
            const tile = state.tiles[c.id];
            const stLabel = tile ? STATUS_META[tile.status].label : "شروع‌نشده";
            return (
              '<button type="button" class="search-item" data-id="' +
              c.id +
              '" data-en="' +
              escapeHtml(c.nameEn) +
              '"><span>' +
              escapeHtml(c.nameFa) +
              ' <small style="color:var(--text-soft);">' +
              escapeHtml(c.nameEn) +
              '</small></span><span class="status-pill ' +
              (tile ? tile.status : "unstarted") +
              '">' +
              stLabel +
              "</span></button>"
            );
          })
          .join("");
        box.querySelectorAll("button.search-item").forEach((btn) => {
          btn.addEventListener("click", () => {
            box.classList.remove("open");
            input.value = "";
            openTileSheet(btn.dataset.id, btn.dataset.en);
          });
        });
      }
      box.classList.add("open");
    });

    document.addEventListener("click", (e) => {
      if (!input.contains(e.target) && !box.contains(e.target)) {
        box.classList.remove("open");
      }
    });
  }

  // Tiles List Tab
  function renderTilesList() {
    renderFilterChips("tiles-status-chips", tilesFilter, (f) => {
      tilesFilter = f;
      renderTilesList();
    });

    const grid = $("tiles-grid");
    if (!grid) return;
    const q = ($("tiles-search").value || "").trim().toLowerCase();

    const list = getActiveTiles()
      .filter((t) => {
        if (tilesFilter !== "all" && t.status !== tilesFilter) return false;
        if (!q) return true;
        return (
          t.nameFa.toLowerCase().includes(q) ||
          t.nameEn.toLowerCase().includes(q) ||
          t.structure.toLowerCase().includes(q) ||
          t.era.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));

    if (list.length === 0) {
      grid.innerHTML =
        '<div class="empty-state" style="grid-column:1/-1;">' +
        "<strong>هنوز تایلی در این نما وجود ندارد</strong>" +
        '<p style="font-size:12.5px;margin:6px 0 0;">از تب «نقشه» روی هر کشور ضربه بزنید تا تایل جدید بسازید.</p>' +
        "</div>";
      return;
    }

    grid.innerHTML = list
      .map((t) => {
        const st = STATUS_META[t.status] || STATUS_META.unstarted;
        const dur = clampDuration(t.durationSec);
        const sampleTag = t.isSample
          ? '<span style="font-size:10px;color:var(--warning);border:1px solid rgba(230,169,73,.4);padding:1px 6px;border-radius:6px;">قالب نمونه</span>'
          : "";
        return (
          '<article class="tile-card" data-id="' +
          escapeHtml(t.id) +
          '">' +
          '<div class="tile-card-head">' +
          '<span class="tile-country">' +
          escapeHtml(t.nameFa) +
          " " +
          sampleTag +
          "</span>" +
          '<span class="status-pill ' +
          t.status +
          '">' +
          st.label +
          "</span>" +
          "</div>" +
          '<div style="font-size:12.5px;color:var(--amber-bright);">' +
          escapeHtml(t.structure || "سازه هنوز تعیین نشده") +
          "</div>" +
          '<div class="tile-meta">' +
          "<span>" +
          escapeHtml(t.era || "دوره نامشخص") +
          "</span>" +
          '<span class="ltr-num">' +
          dur +
          "s @ 30fps</span>" +
          "<span>" +
          (t.timelineEvents ? t.timelineEvents.length : 0) +
          " رویداد ASMR</span>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    grid.querySelectorAll(".tile-card").forEach((card) => {
      card.addEventListener("click", () => {
        const t = state.tiles[card.dataset.id];
        if (t) openTileSheet(t.id, t.nameEn);
      });
    });
  }

  // Bottom-Sheet Tile Inspector
  function openTileSheet(countryId, nameEn) {
    activeCountryId = String(countryId);
    const existing = state.tiles[activeCountryId];
    const disp = getCountryDisplay(activeCountryId, existing ? existing.nameEn : nameEn);

    $("sheet-country-name").textContent = disp.fa;
    $("sheet-country-meta").textContent = disp.en + " • ID: " + activeCountryId;

    $("f-era").value = existing ? existing.era : "";
    $("f-status").value = existing ? existing.status : "planning";
    $("f-structure").value = existing ? existing.structure : "";
    const dur = existing ? clampDuration(existing.durationSec) : 90;
    $("f-duration").value = String(dur);
    updateDurationLabel(dur);
    $("f-sequences").value = String(existing ? existing.sequencesCount : 6);
    $("f-blend-url").value = existing ? existing.blendUrl : "";
    $("f-assets").value = existing ? existing.assetLinks.join("\n") : "";
    $("f-asmr").value = existing ? existing.asmrProfile : "";
    $("f-notes").value = existing ? existing.notes : "";

    workingEvents = existing && Array.isArray(existing.timelineEvents)
      ? existing.timelineEvents.map((e) => Object.assign({}, e))
      : [];
    renderEventsList();
    updatePromptPreview();

    $("sheet-delete-btn").style.display = existing ? "inline-flex" : "none";
    $("tile-sheet-backdrop").classList.add("open");
    $("tile-sheet-backdrop").setAttribute("aria-hidden", "false");
    updateMapStyles();
  }

  function closeTileSheet() {
    $("tile-sheet-backdrop").classList.remove("open");
    $("tile-sheet-backdrop").setAttribute("aria-hidden", "true");
    activeCountryId = null;
    updateMapStyles();
  }

  function updateDurationLabel(sec) {
    const s = clampDuration(sec);
    $("f-duration-label").textContent = s + "s / " + s * FPS + "f";
  }

  function renderEventsList() {
    const container = $("ev-list");
    if (!container) return;
    if (workingEvents.length === 0) {
      container.innerHTML =
        '<div style="font-size:12px;color:var(--text-muted);text-align:center;padding:8px;">هنوز رویداد صوتی اضافه نشده است.</div>';
      return;
    }
    workingEvents.sort((a, b) => Number(a.timeSec) - Number(b.timeSec));
    container.innerHTML = workingEvents
      .map((ev, idx) => {
        return (
          '<div class="event-row">' +
          '<span class="time-badge">' +
          Number(ev.timeSec).toFixed(1) +
          "s</span>" +
          '<div><strong class="ltr">' +
          escapeHtml(ev.type) +
          "</strong>" +
          (ev.note ? ' <span style="color:var(--text-muted);">— ' + escapeHtml(ev.note) + "</span>" : "") +
          "</div>" +
          '<button type="button" class="btn btn-danger btn-sm" data-ev-del="' +
          idx +
          '" style="padding:3px 7px;">×</button>' +
          "</div>"
        );
      })
      .join("");

    container.querySelectorAll("[data-ev-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        workingEvents.splice(Number(btn.dataset.evDel), 1);
        renderEventsList();
        updatePromptPreview();
      });
    });
  }

  function buildTimelineJson() {
    const id = activeCountryId || "tile";
    const dur = clampDuration($("f-duration").value);
    return {
      countryId: id,
      fps: FPS,
      durationSec: dur,
      totalFrames: dur * FPS,
      events: workingEvents
        .slice()
        .sort((a, b) => Number(a.timeSec) - Number(b.timeSec))
        .map((e) => ({
          time_sec: Number(Number(e.timeSec).toFixed(2)),
          frame: Math.round(Number(e.timeSec) * FPS),
          event: e.type,
          note: e.note || ""
        }))
    };
  }

  function buildAgentPrompt() {
    const country = $("sheet-country-name").textContent || "Country";
    const era = $("f-era").value.trim() || "TBD Era";
    const structure = $("f-structure").value.trim() || "Historical Miniature Structure";
    const dur = clampDuration($("f-duration").value);
    const seqs = Math.max(1, Number($("f-sequences").value) || 6);
    const blend = $("f-blend-url").value.trim() || "Not uploaded yet";
    const assets = $("f-assets").value.trim() || "Search verified CC0/GLB hubs first";
    const asmr = $("f-asmr").value.trim() || "Natural wood, stone, tool foley";
    const notes = $("f-notes").value.trim();

    return [
      "ATLAS STUDIO — ASSET-FIRST BUILD BRIEF",
      "Country / Tile: " + country + " (ID: " + (activeCountryId || "N/A") + ")",
      "Era / Year: " + era,
      "Miniature Structure: " + structure,
      "Target Duration: " + dur + "s @ 30fps (" + dur * FPS + " frames) — STRICTLY 60–180s",
      "Sequences: " + seqs,
      "Drive .blend URL: " + blend,
      "",
      "PERMANENT OPERATING RULE (ASSET-FIRST):",
      "1. Search and download ready-made CC0/GLB/PBR assets instead of modeling complex 3D geometry from scratch.",
      "2. Use Blender 5.x strictly as assembler, shader/lighting rig, and animator.",
      "3. Prepare scene for Colab T4 Cycles rendering.",
      "4. Synchronize ASMR foley audio automatically using Python pedalboard + FFmpeg driven by timeline_events.json (" + workingEvents.length + " events configured).",
      "",
      "Asset / GLB Links:",
      assets,
      "",
      "ASMR Foley Profile: " + asmr,
      notes ? "Director Notes: " + notes : ""
    ]
      .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
      .join("\n");
  }

  function updatePromptPreview() {
    const pre = $("prompt-preview");
    if (pre) pre.textContent = buildAgentPrompt();
  }

  function saveCurrentTile() {
    if (!activeCountryId) return;
    const countryObj = countriesData.find((c) => c.id === activeCountryId);
    const existing = state.tiles[activeCountryId];
    const disp = getCountryDisplay(
      activeCountryId,
      existing ? existing.nameEn : countryObj ? countryObj.nameEn : activeCountryId
    );
    const dur = clampDuration($("f-duration").value);
    const assetLinks = $("f-assets")
      .value.split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    state.tiles[activeCountryId] = {
      id: activeCountryId,
      nameEn: disp.en,
      nameFa: disp.fa,
      era: $("f-era").value.trim(),
      structure: $("f-structure").value.trim(),
      status: STATUS_META[$("f-status").value] ? $("f-status").value : "planning",
      durationSec: dur,
      sequencesCount: Math.max(1, Number($("f-sequences").value) || 6),
      blendUrl: $("f-blend-url").value.trim(),
      assetLinks,
      asmrProfile: $("f-asmr").value.trim(),
      notes: $("f-notes").value.trim(),
      timelineEvents: workingEvents.slice().sort((a, b) => Number(a.timeSec) - Number(b.timeSec)),
      isSample: false,
      updatedAt: new Date().toISOString()
    };

    saveLocalState(true);
    showToast("تایل «" + disp.fa + "» ذخیره شد.");
    closeTileSheet();
  }

  function deleteCurrentTile() {
    if (!activeCountryId || !state.tiles[activeCountryId]) return;
    const name = state.tiles[activeCountryId].nameFa;
    delete state.tiles[activeCountryId];
    state.longForm.sequenceIds = state.longForm.sequenceIds.filter((id) => id !== activeCountryId);
    saveLocalState(true);
    showToast("تایل «" + name + "» حذف شد.");
    closeTileSheet();
  }

  // Long-Form Evolution Manifest Builder
  function renderLongForm() {
    $("lf-title").value = state.longForm.title || "";
    $("lf-transition").value = state.longForm.transition || "atlas_map_fly";

    const select = $("lf-add-select");
    const tiles = getActiveTiles();
    if (tiles.length === 0) {
      select.innerHTML = '<option value="">ابتدا حداقل یک تایل بسازید</option>';
    } else {
      select.innerHTML = tiles
        .map(
          (t) =>
            '<option value="' +
            escapeHtml(t.id) +
            '">' +
            escapeHtml(t.nameFa) +
            " — " +
            clampDuration(t.durationSec) +
            "s</option>"
        )
        .join("");
    }

    const validIds = state.longForm.sequenceIds.filter((id) => !!state.tiles[id]);
    state.longForm.sequenceIds = validIds;

    const listEl = $("lf-list");
    let totalSec = 0;
    if (validIds.length === 0) {
      listEl.innerHTML =
        '<div class="empty-state" style="padding:16px;">هنوز تایلی به ویدیوی بلند اضافه نشده است.</div>';
    } else {
      listEl.innerHTML = validIds
        .map((id, idx) => {
          const t = state.tiles[id];
          const dur = clampDuration(t.durationSec);
          totalSec += dur;
          return (
            '<div class="seq-item">' +
            '<div class="seq-info">' +
            '<div class="seq-title">' +
            (idx + 1) +
            ". " +
            escapeHtml(t.nameFa) +
            " — " +
            escapeHtml(t.structure || "سازه مینیاتوری") +
            "</div>" +
            '<div class="seq-sub">' +
            escapeHtml(t.era || "دوره نامشخص") +
            ' • <span class="ltr-num">' +
            dur +
            "s @ 30fps</span></div>" +
            "</div>" +
            '<div style="display:flex;gap:4px;">' +
            '<button type="button" class="btn btn-sm" data-lf-up="' +
            idx +
            '" style="padding:4px 8px;">↑</button>' +
            '<button type="button" class="btn btn-sm" data-lf-down="' +
            idx +
            '" style="padding:4px 8px;">↓</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-lf-del="' +
            idx +
            '" style="padding:4px 8px;">×</button>' +
            "</div>" +
            "</div>"
          );
        })
        .join("");

      listEl.querySelectorAll("[data-lf-up]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = Number(btn.dataset.lfUp);
          if (i > 0) {
            const arr = state.longForm.sequenceIds;
            [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
            saveLocalState(true);
          }
        });
      });
      listEl.querySelectorAll("[data-lf-down]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = Number(btn.dataset.lfDown);
          const arr = state.longForm.sequenceIds;
          if (i < arr.length - 1) {
            [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
            saveLocalState(true);
          }
        });
      });
      listEl.querySelectorAll("[data-lf-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.longForm.sequenceIds.splice(Number(btn.dataset.lfDel), 1);
          saveLocalState(true);
        });
      });
    }

    const badge = $("lf-duration-badge");
    badge.textContent = formatSec(totalSec) + " / 5:00+";
    badge.className = "status-pill ltr-num " + (totalSec >= 300 ? "published" : "planning");

    const manifest = buildLongFormManifest(totalSec);
    $("lf-preview").textContent = JSON.stringify(manifest, null, 2);
  }

  function buildLongFormManifest(totalSec) {
    let cursor = 0;
    const segments = state.longForm.sequenceIds
      .filter((id) => !!state.tiles[id])
      .map((id, idx) => {
        const t = state.tiles[id];
        const dur = clampDuration(t.durationSec);
        const seg = {
          order: idx + 1,
          countryId: t.id,
          country: t.nameEn,
          countryFa: t.nameFa,
          era: t.era,
          structure: t.structure,
          startSec: cursor,
          durationSec: dur,
          endSec: cursor + dur,
          fps: FPS,
          blendUrl: t.blendUrl,
          asmrProfile: t.asmrProfile,
          timelineEventsCount: (t.timelineEvents || []).length
        };
        cursor += dur;
        return seg;
      });
    return {
      schema: "atlas-studio-longform-v1",
      title: state.longForm.title || "Atlas Studio Evolution Film",
      fps: FPS,
      transition: state.longForm.transition || "atlas_map_fly",
      totalDurationSec: totalSec !== undefined ? totalSec : cursor,
      meetsFiveMinuteGoal: (totalSec !== undefined ? totalSec : cursor) >= 300,
      generatedAt: new Date().toISOString(),
      segments
    };
  }

  // Assets & Skill Tab
  function renderAssetHubs() {
    const grid = $("asset-hub-grid");
    if (!grid) return;
    grid.innerHTML = ASSET_HUBS.map(
      (h) =>
        '<div class="asset-card">' +
        "<div>" +
        '<div class="asset-cat">' +
        escapeHtml(h.category) +
        "</div>" +
        '<div class="asset-name">' +
        escapeHtml(h.name) +
        "</div>" +
        '<div class="asset-note">' +
        escapeHtml(h.note) +
        "</div>" +
        "</div>" +
        '<a class="btn btn-sm" href="' +
        h.url +
        '" target="_blank" rel="noopener">باز کردن منبع ↗</a>' +
        "</div>"
    ).join("");
  }

  // Sample Templates (Clearly labeled, optional, never forced on first load)
  function loadSampleTemplates() {
    const now = new Date().toISOString();
    const samples = {
      "364": {
        id: "364",
        nameEn: "Iran",
        nameFa: "ایران",
        era: "دوره صفویه (نمونه)",
        structure: "بادگیر و حیاط خشتی مینیاتوری",
        status: "planning",
        durationSec: 90,
        sequencesCount: 6,
        blendUrl: "",
        assetLinks: ["https://polyhaven.com/all", "https://rileyb3d.com/textures?category=Mossy"],
        asmrProfile: "ضربه آجر گلی، باد نرم در بادگیر، صدای آب حوض",
        notes: "این یک قالب نمونه برای آشنایی با ساختار تایل است و می‌توانید آن را حذف یا ویرایش کنید.",
        timelineEvents: [
          { timeSec: 4.0, type: "stone_place", note: "قرار گرفتن پی سنگی" },
          { timeSec: 18.5, type: "wood_crack", note: "تیرک چوبی سقف" },
          { timeSec: 45.0, type: "ambient_wind", note: "نسیم داخل بادگیر" }
        ],
        isSample: true,
        updatedAt: now
      },
      "380": {
        id: "380",
        nameEn: "Italy",
        nameFa: "ایتالیا",
        era: "رنسانس (نمونه)",
        structure: "برج سنگی و سقف سفالی توسکانی",
        status: "assets",
        durationSec: 105,
        sequencesCount: 7,
        blendUrl: "",
        assetLinks: ["https://polyhaven.com/a/roof_tiles", "https://quaternius.com/"],
        asmrProfile: "تق‌تق سفال سقف، سنگ‌تراشی، چوب‌بری",
        notes: "قالب نمونه — کاملاً قابل حذف یا تغییر.",
        timelineEvents: [
          { timeSec: 6.2, type: "axe_hit", note: "تراش تیر چوبی" },
          { timeSec: 28.0, type: "saw_cut", note: "برش قاب پنجره" },
          { timeSec: 64.5, type: "tile_click", note: "چیدن ردیف اول سفال سقف" }
        ],
        isSample: true,
        updatedAt: now
      },
      "578": {
        id: "578",
        nameEn: "Norway",
        nameFa: "نروژ",
        era: "قرون وسطی (نمونه)",
        structure: "کلیسا/کلبه چوبی Stave مینیاتوری",
        status: "planning",
        durationSec: 120,
        sequencesCount: 8,
        blendUrl: "",
        assetLinks: ["https://bigsoundbank.com/saw-wood-s0559.html", "https://freesound.org/people/wavecal22/packs/30297/"],
        asmrProfile: "تبر، سقوط تنه درخت، چفت شدن تیرهای کاج",
        notes: "قالب نمونه — کاملاً قابل حذف یا تغییر.",
        timelineEvents: [
          { timeSec: 3.5, type: "axe_hit", note: "ضربه اول تبر" },
          { timeSec: 11.0, type: "tree_thud", note: "فرود تنه درخت" },
          { timeSec: 42.0, type: "beam_snap", note: "قفل شدن تیر اصلی" }
        ],
        isSample: true,
        updatedAt: now
      }
    };

    Object.assign(state.tiles, samples);
    saveLocalState(true);
    showToast("۳ قالب نمونه با برچسب واضح اضافه شد.");
  }

  function resetToBlank() {
    if (!confirm("تمام تایل‌ها و لیست تدوین بلند روی این دستگاه پاک شوند؟")) return;
    state = createEmptyState();
    saveLocalState(true);
    showToast("برنامه به حالت کاملاً خالی بازنشانی شد.");
  }

  // Settings Metadata
  function renderSettingsMeta() {
    $("meta-local-updated").textContent = formatDate(state.updatedAt);
    $("meta-last-synced").textContent = formatDate(state.lastSyncedAt);
    const origin = window.location.origin;
    $("meta-origin").textContent = origin;
    if ($("modal-origin-example")) $("modal-origin-example").textContent = origin;
  }

  function renderAll() {
    renderKpis();
    renderFilterChips("map-status-chips", mapFilter, (f) => {
      mapFilter = f;
      renderFilterChips("map-status-chips", mapFilter, arguments.callee);
      updateMapStyles();
    });
    updateMapStyles();
    renderTilesList();
    renderLongForm();
    renderSettingsMeta();
  }

  // Bind UI Events
  function bindEvents() {
    // Bottom nav
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    $("header-sync-badge").addEventListener("click", () => switchTab("settings"));
    $("map-retry-btn").addEventListener("click", initWorldMap);

    // Search
    setupMapSearch();
    $("tiles-search").addEventListener("input", renderTilesList);

    // Samples / Reset
    $("btn-load-samples-map").addEventListener("click", loadSampleTemplates);
    $("btn-load-samples").addEventListener("click", loadSampleTemplates);
    $("btn-reset-blank").addEventListener("click", resetToBlank);

    // Bottom sheet
    $("sheet-close-btn").addEventListener("click", closeTileSheet);
    $("tile-sheet-backdrop").addEventListener("click", (e) => {
      if (e.target === $("tile-sheet-backdrop")) closeTileSheet();
    });
    $("sheet-save-btn").addEventListener("click", saveCurrentTile);
    $("sheet-delete-btn").addEventListener("click", deleteCurrentTile);

    $("f-duration").addEventListener("input", (e) => {
      updateDurationLabel(e.target.value);
      updatePromptPreview();
    });

    ["f-era", "f-status", "f-structure", "f-sequences", "f-blend-url", "f-assets", "f-asmr", "f-notes"].forEach(
      (id) => {
        $(id).addEventListener("input", updatePromptPreview);
      }
    );

    // Timeline Events Mini-Builder
    $("ev-add-btn").addEventListener("click", () => {
      const tVal = parseFloat($("ev-time").value);
      const maxDur = clampDuration($("f-duration").value);
      if (Number.isNaN(tVal) || tVal < 0 || tVal > maxDur) {
        showToast("زمان رویداد باید بین 0 تا " + maxDur + " ثانیه باشد.");
        return;
      }
      workingEvents.push({
        timeSec: tVal,
        type: $("ev-type").value,
        note: $("ev-note").value.trim()
      });
      $("ev-time").value = "";
      $("ev-note").value = "";
      renderEventsList();
      updatePromptPreview();
    });

    $("ev-copy-btn").addEventListener("click", () => {
      copyText(JSON.stringify(buildTimelineJson(), null, 2), "timeline_events.json کپی شد.");
    });

    $("ev-download-btn").addEventListener("click", () => {
      const fname = "timeline_events_" + (activeCountryId || "tile") + ".json";
      downloadText(fname, JSON.stringify(buildTimelineJson(), null, 2));
      showToast("فایل دانلود شد.");
    });

    // Prompt Copy
    $("btn-copy-prompt").addEventListener("click", () => {
      copyText(buildAgentPrompt(), "پرامپت Asset-First کپی شد.");
    });

    $("btn-copy-global-rule").addEventListener("click", () => {
      const rule = [
        "ATLAS STUDIO — PERMANENT ASSET-FIRST RULE:",
        "1. Always search and download ready-made CC0/GLB/PBR assets first instead of modeling complex 3D from scratch.",
        "2. Use Blender 5.x as assembler, lighting/shader rig, and animator.",
        "3. Render final frames in Google Colab T4 using Cycles.",
        "4. Sync ASMR foley audio automatically via Python pedalboard + FFmpeg using timeline_events.json.",
        "5. Keep every tile/Short strictly 60–180 seconds @ 30fps (never under 60s)."
      ].join("\n");
      copyText(rule, "قانون پایه Asset-First کپی شد.");
    });

    // Long-Form
    $("lf-title").addEventListener("input", (e) => {
      state.longForm.title = e.target.value;
      saveLocalState(true);
    });
    $("lf-transition").addEventListener("change", (e) => {
      state.longForm.transition = e.target.value;
      saveLocalState(true);
    });
    $("lf-add-btn").addEventListener("click", () => {
      const id = $("lf-add-select").value;
      if (!id || !state.tiles[id]) return;
      state.longForm.sequenceIds.push(id);
      saveLocalState(true);
      showToast("تایل به ویدیوی بلند اضافه شد.");
    });
    $("lf-copy-btn").addEventListener("click", () => {
      copyText(JSON.stringify(buildLongFormManifest(), null, 2), "Manifest JSON کپی شد.");
    });
    $("lf-download-btn").addEventListener("click", () => {
      downloadText("atlas_longform_manifest.json", JSON.stringify(buildLongFormManifest(), null, 2));
      showToast("مانیفست دانلود شد.");
    });

    // OAuth & Drive Sync
    const savedClientId = window.AtlasDriveSync.getClientId();
    if (savedClientId) $("oauth-client-id").value = savedClientId;

    window.AtlasDriveSync.setListener(({ state: s, message }) => {
      updateSyncBadge(s, message);
    });

    $("btn-save-client-id").addEventListener("click", () => {
      const val = window.AtlasDriveSync.saveClientId($("oauth-client-id").value);
      showToast(val ? "Client ID ذخیره شد." : "Client ID پاک شد.");
    });

    $("btn-drive-connect").addEventListener("click", async () => {
      window.AtlasDriveSync.saveClientId($("oauth-client-id").value);
      try {
        await window.AtlasDriveSync.connect();
        showToast("اتصال به گوگل درایو برقرار شد.");
      } catch (err) {
        showToast(err.message || "اتصال ناموفق بود.");
      }
    });

    $("btn-drive-disconnect").addEventListener("click", () => {
      window.AtlasDriveSync.disconnect();
      showToast("اتصال از گوگل درایو قطع شد.");
    });

    $("btn-drive-push").addEventListener("click", async () => {
      try {
        const res = await window.AtlasDriveSync.pushState(state, { force: false });
        if (res && res.conflict) {
          $("conflict-remote-time").textContent = formatDate(res.remoteModified);
          $("conflict-local-time").textContent = formatDate(state.updatedAt);
          $("conflict-modal-backdrop").classList.add("open");
          return;
        }
        state.lastSyncedAt = res.modifiedTime || new Date().toISOString();
        saveLocalState(false);
        updateSyncBadge("synced", "فایل atlas_studio_state.json در گوگل درایو ذخیره شد.");
        showToast("همگام‌سازی موفق!");
      } catch (err) {
        showToast(err.message || "خطا در ذخیره روی درایو.");
      }
    });

    $("btn-drive-pull").addEventListener("click", async () => {
      await pullFromDrive();
    });

    // Conflict Modal
    $("conflict-pull-btn").addEventListener("click", async () => {
      $("conflict-modal-backdrop").classList.remove("open");
      await pullFromDrive();
    });
    $("conflict-overwrite-btn").addEventListener("click", async () => {
      $("conflict-modal-backdrop").classList.remove("open");
      try {
        const res = await window.AtlasDriveSync.pushState(state, { force: true });
        state.lastSyncedAt = res.modifiedTime || new Date().toISOString();
        saveLocalState(false);
        updateSyncBadge("synced", "نسخه محلی روی درایو بازنویسی شد.");
        showToast("نسخه درایو بازنویسی شد.");
      } catch (err) {
        showToast(err.message || "خطا در بازنویسی.");
      }
    });
    $("conflict-cancel-btn").addEventListener("click", () => {
      $("conflict-modal-backdrop").classList.remove("open");
    });

    // OAuth Guide Modal
    $("btn-open-oauth-guide").addEventListener("click", () => {
      $("oauth-modal-backdrop").classList.add("open");
    });
    $("oauth-modal-close").addEventListener("click", () => {
      $("oauth-modal-backdrop").classList.remove("open");
    });
    $("oauth-modal-backdrop").addEventListener("click", (e) => {
      if (e.target === $("oauth-modal-backdrop")) $("oauth-modal-backdrop").classList.remove("open");
    });

    // Manual Export / Import
    $("btn-export-state").addEventListener("click", () => {
      downloadText("atlas_studio_state.json", JSON.stringify(state, null, 2));
      showToast("atlas_studio_state.json دانلود شد.");
    });

    $("input-import-state").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          state = normalizeState(parsed);
          saveLocalState(true);
          showToast("فایل JSON با موفقیت درون‌ریزی شد.");
        } catch (_) {
          showToast("فایل JSON معتبر نیست.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });
  }

  async function pullFromDrive() {
    try {
      const res = await window.AtlasDriveSync.pullState();
      if (!res.exists) {
        showToast("هنوز فایلی در درایو ساخته نشده است.");
        return;
      }
      state = normalizeState(res.state);
      state.lastSyncedAt = res.modifiedTime || new Date().toISOString();
      saveLocalState(false);
      updateSyncBadge("synced", "اطلاعات از گوگل درایو دریافت و جایگزین شد.");
      showToast("دریافت از درایو انجام شد.");
    } catch (err) {
      showToast(err.message || "خطا در دریافت از درایو.");
    }
  }

  // Register Service Worker
  function registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {
          /* ignore SW registration failure on unsupported local origins */
        });
      });
    }
  }

  // Boot
  document.addEventListener("DOMContentLoaded", () => {
    renderAssetHubs();
    bindEvents();
    renderAll();
    updateSyncBadge("local", "");
    initWorldMap();
    registerServiceWorker();
  });
})();
