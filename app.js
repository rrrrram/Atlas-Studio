/* Atlas Studio v2 — Historical Ledger & Engineered Pipeline Tree (0-to-100) */
(function () {
  "use strict";

  const STORAGE_KEY = "atlas_studio_state_v2";
  const WORLD_ATLAS_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
  const FPS = 30;
  const MIN_DURATION = 60;
  const MAX_DURATION = 180;
  const MIN_FRAMES = 1800;
  const MAX_FRAMES = 5400;

  const STATUS_LIST = [
    { id: "research", label: "Research", labelFa: "پژوهش", order: 1, color: "#5c4b2b", badge: "warn" },
    { id: "prototype", label: "Prototype", labelFa: "نمونه اولیه", order: 2, color: "#5c4b2b", badge: "info" },
    { id: "codex", label: "Codex", labelFa: "کودکس / انیمیشن", order: 3, color: "#7a4e26", badge: "amber" },
    { id: "colab_render", label: "Colab Render", labelFa: "رندر کولب T4", order: 4, color: "#4b3d70", badge: "purple" },
    { id: "audio_sync", label: "Audio Sync", labelFa: "سینک صدا", order: 5, color: "#4b3d70", badge: "purple" },
    { id: "published", label: "Published", labelFa: "منتشر شده", order: 6, color: "#2a6249", badge: "ok" }
  ];

  const STATUS_MAP = Object.fromEntries(STATUS_LIST.map((s) => [s.id, s]));

  // Neutral ISO 3166-1 numeric catalog (NO country is pre-selected or locked)
  const COUNTRY_CATALOG = [
    { code: "032", en: "Argentina", fa: "آرژانتین" },
    { code: "036", en: "Australia", fa: "استرالیا" },
    { code: "040", en: "Austria", fa: "اتریش" },
    { code: "056", en: "Belgium", fa: "بلژیک" },
    { code: "076", en: "Brazil", fa: "برزیل" },
    { code: "124", en: "Canada", fa: "کانادا" },
    { code: "152", en: "Chile", fa: "شیلی" },
    { code: "156", en: "China", fa: "چین" },
    { code: "170", en: "Colombia", fa: "کلمبیا" },
    { code: "203", en: "Czechia", fa: "جمهوری چک" },
    { code: "208", en: "Denmark", fa: "دانمارک" },
    { code: "818", en: "Egypt", fa: "مصر" },
    { code: "246", en: "Finland", fa: "فنلاند" },
    { code: "250", en: "France", fa: "فرانسه" },
    { code: "276", en: "Germany", fa: "آلمان" },
    { code: "300", en: "Greece", fa: "یونان" },
    { code: "348", en: "Hungary", fa: "مجارستان" },
    { code: "352", en: "Iceland", fa: "ایسلند" },
    { code: "356", en: "India", fa: "هند" },
    { code: "360", en: "Indonesia", fa: "اندونزی" },
    { code: "364", en: "Iran", fa: "ایران" },
    { code: "368", en: "Iraq", fa: "عراق" },
    { code: "372", en: "Ireland", fa: "ایرلند" },
    { code: "380", en: "Italy", fa: "ایتالیا" },
    { code: "392", en: "Japan", fa: "ژاپن" },
    { code: "400", en: "Jordan", fa: "اردن" },
    { code: "410", en: "South Korea", fa: "کره جنوبی" },
    { code: "484", en: "Mexico", fa: "مکزیک" },
    { code: "504", en: "Morocco", fa: "مراکش" },
    { code: "528", en: "Netherlands", fa: "هلند" },
    { code: "554", en: "New Zealand", fa: "نیوزیلند" },
    { code: "578", en: "Norway", fa: "نروژ" },
    { code: "604", en: "Peru", fa: "پرو" },
    { code: "608", en: "Philippines", fa: "فیلیپین" },
    { code: "616", en: "Poland", fa: "لهستان" },
    { code: "620", en: "Portugal", fa: "پرتغال" },
    { code: "643", en: "Russia", fa: "روسیه" },
    { code: "682", en: "Saudi Arabia", fa: "عربستان سعودی" },
    { code: "710", en: "South Africa", fa: "آفریقای جنوبی" },
    { code: "724", en: "Spain", fa: "اسپانیا" },
    { code: "752", en: "Sweden", fa: "سوئد" },
    { code: "756", en: "Switzerland", fa: "سوئیس" },
    { code: "764", en: "Thailand", fa: "تایلند" },
    { code: "792", en: "Turkey", fa: "ترکیه" },
    { code: "784", en: "United Arab Emirates", fa: "امارات متحده عربی" },
    { code: "826", en: "United Kingdom", fa: "بریتانیا" },
    { code: "840", en: "United States", fa: "ایالات متحده" },
    { code: "704", en: "Vietnam", fa: "ویتنام" }
  ];

  const COUNTRY_BY_CODE = Object.fromEntries(COUNTRY_CATALOG.map((c) => [c.code, c]));

  function createEmptyState() {
    return {
      schemaVersion: "2.0.0",
      updatedAt: new Date().toISOString(),
      constraints: {
        minDurationSec: MIN_DURATION,
        maxDurationSec: MAX_DURATION,
        minFrames: MIN_FRAMES,
        maxFrames: MAX_FRAMES,
        fps: FPS,
        aspectRatio: "9:16",
        lockedEpisodeOne: null
      },
      episodes: []
    };
  }

  let appState = createEmptyState();
  let activePillar = "ledger";
  let statusFilter = "all";
  let countryFilter = null;
  let ledgerQuery = "";
  let pipelineLayerFilter = "all";
  let pipelineQuery = "";
  let selectedNodeId = "ssot-drive";
  let worldGeo = null;
  let svgZoom = null;
  let svgRoot = null;
  let mapGroup = null;
  let toastTimer = null;

  // ---------- Utility Helpers ----------
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    if (!url) return "";
    const trimmed = String(url).trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return "";
  }

  function formatDuration(totalSec) {
    const sec = Math.max(0, Math.round(Number(totalSec) || 0));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function formatNum(n) {
    return (Number(n) || 0).toLocaleString("en-US");
  }

  function normalizeCode(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    return s.padStart(3, "0");
  }

  function validateEpisode(ep) {
    const errors = [];
    const dur = Number(ep.durationSec);
    const frames = Number(ep.frames) || Math.round(dur * FPS);
    if (!Number.isFinite(dur) || dur < MIN_DURATION || dur > MAX_DURATION) {
      errors.push(`مدت خارج از بازه مجاز است (${dur || 0}s — بازه مجاز: 60–180s)`);
    }
    if (frames < MIN_FRAMES || frames > MAX_FRAMES) {
      errors.push(`فریم‌شمار خارج از محدوده است (${formatNum(frames)} — مجاز: 1,800–5,400 @ 30fps)`);
    }
    if (ep.aspectRatio && ep.aspectRatio !== "9:16") {
      errors.push(`نسبت تصویر نامعتبر است (${ep.aspectRatio} — باید 9:16 باشد)`);
    }
    if (ep.fps && Number(ep.fps) !== FPS) {
      errors.push(`نرخ فریم باید 30fps باشد`);
    }
    return { valid: errors.length === 0, errors, frames };
  }

  function downloadJson(filename, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  function downloadCsv(filename, rows) {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = "\uFEFF" + rows.map((r) => r.map(esc).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  // ---------- Persistence ----------
  function saveLocal() {
    appState.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (_) {
      /* ignore storage errors */
    }
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        appState = normalizeImportedState(parsed);
      }
    } catch (_) {
      appState = createEmptyState();
    }
  }

  function normalizeImportedState(raw) {
    const out = createEmptyState();
    if (!raw || typeof raw !== "object") return out;

    // Native v2 format
    if (Array.isArray(raw.episodes)) {
      out.episodes = raw.episodes.map((ep, idx) => {
        const code = normalizeCode(ep.countryCode);
        const cat = COUNTRY_BY_CODE[code];
        const dur = Number(ep.durationSec) || 90;
        const status = STATUS_MAP[ep.status] ? ep.status : "research";
        return {
          id: ep.id || `ep_${Date.now()}_${idx}`,
          episodeNumber: ep.episodeNumber ? Number(ep.episodeNumber) : null,
          countryCode: code,
          countryNameEn: ep.countryNameEn || (cat ? cat.en : code),
          countryNameFa: ep.countryNameFa || (cat ? cat.fa : code),
          title: ep.title || "بدون عنوان",
          era: ep.era || "",
          asmrProfile: ep.asmrProfile || "",
          status,
          durationSec: dur,
          frames: Number(ep.frames) || Math.round(dur * FPS),
          fps: Number(ep.fps) || FPS,
          aspectRatio: ep.aspectRatio || "9:16",
          blendUrl: ep.blendUrl || "",
          videoUrl: ep.videoUrl || "",
          dossierUrl: ep.dossierUrl || "",
          notes: ep.notes || "",
          createdAt: ep.createdAt || new Date().toISOString(),
          updatedAt: ep.updatedAt || new Date().toISOString()
        };
      });
      if (raw.updatedAt) out.updatedAt = raw.updatedAt;
      return out;
    }

    // Legacy v1 compatibility (tiles object or array)
    const legacyTiles = Array.isArray(raw.tiles)
      ? raw.tiles
      : raw.tiles && typeof raw.tiles === "object"
        ? Object.values(raw.tiles)
        : [];
    const legacyMap = {
      unstarted: "research",
      planning: "research",
      assets: "prototype",
      blender: "codex",
      rendered: "colab_render",
      published: "published"
    };
    if (legacyTiles.length > 0) {
      out.episodes = legacyTiles.map((t, idx) => {
        const code = normalizeCode(t.isoNumeric || t.countryCode || t.id);
        const cat = COUNTRY_BY_CODE[code];
        const dur = Number(t.durationSec || t.duration) || 90;
        return {
          id: t.id ? String(t.id) : `legacy_${idx}`,
          episodeNumber: null,
          countryCode: code,
          countryNameEn: t.nameEn || (cat ? cat.en : code),
          countryNameFa: t.nameFa || (cat ? cat.fa : code),
          title: t.title || t.concept || t.nameFa || "مهاجرت‌شده از v1",
          era: t.era || "",
          asmrProfile: t.asmrProfile || t.asmr || "",
          status: legacyMap[t.status] || "research",
          durationSec: dur,
          frames: Math.round(dur * FPS),
          fps: FPS,
          aspectRatio: "9:16",
          blendUrl: t.blendUrl || "",
          videoUrl: t.videoUrl || "",
          dossierUrl: "",
          notes: t.notes || "",
          createdAt: t.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      });
    }
    return out;
  }

  // ---------- Pillar Switching ----------
  function switchPillar(pillar) {
    activePillar = pillar;
    document.querySelectorAll(".pillar-tab").forEach((btn) => {
      const isAct = btn.dataset.pillar === pillar;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
    });
    document.querySelectorAll(".pillar-view").forEach((sec) => {
      sec.classList.toggle("active", sec.id === "pillar-" + pillar);
    });
    if (pillar === "ledger" && !worldGeo) {
      loadWorldMap();
    }
  }

  // ---------- Rendering: Pillar 1 (KPIs, Map, Country Breakdown, Episodes Table) ----------
  function renderLedger() {
    renderKpis();
    renderStatusChips();
    renderCountryBreakdown();
    renderEpisodesTable();
    updateMapColors();
  }

  function renderKpis() {
    const eps = appState.episodes;
    const countrySet = new Set(eps.map((e) => e.countryCode).filter(Boolean));
    const publishedCount = eps.filter((e) => e.status === "published").length;
    const totalSec = eps.reduce((sum, e) => sum + (Number(e.durationSec) || 0), 0);
    const totalFrames = eps.reduce((sum, e) => sum + (Number(e.frames) || Math.round((Number(e.durationSec) || 0) * FPS)), 0);
    const validCount = eps.filter((e) => validateEpisode(e).valid).length;
    const invalidCount = eps.length - validCount;

    document.getElementById("kpi-countries").textContent = formatNum(countrySet.size);
    const pubCountries = new Set(eps.filter((e) => e.status === "published").map((e) => e.countryCode));
    document.getElementById("kpi-countries-sub").textContent = `${pubCountries.size} کشور دارای ویدیوی Published`;

    document.getElementById("kpi-episodes").textContent = formatNum(eps.length);
    document.getElementById("kpi-published-sub").textContent = `${publishedCount} منتشر شده`;

    document.getElementById("kpi-runtime").textContent = formatDuration(totalSec);
    document.getElementById("kpi-frames-sub").innerHTML = `<span class="ltr-num">${formatNum(totalFrames)}</span> فریم @ 30fps`;

    if (eps.length === 0) {
      document.getElementById("kpi-compliance").textContent = "—";
      document.getElementById("kpi-compliance-sub").textContent = "دفتر کل آماده ثبت اپیزود است";
    } else {
      const pct = Math.round((validCount / eps.length) * 100);
      document.getElementById("kpi-compliance").textContent = pct + "%";
      document.getElementById("kpi-compliance-sub").textContent =
        invalidCount > 0 ? `${invalidCount} مورد خارج از بازه 60–180s` : "همه اپیزودها مطابق با قانون 60–180s";
    }
  }

  function renderStatusChips() {
    const container = document.getElementById("status-filter-chips");
    if (!container) return;
    const counts = { all: appState.episodes.length };
    STATUS_LIST.forEach((s) => { counts[s.id] = 0; });
    appState.episodes.forEach((ep) => { counts[ep.status] = (counts[ep.status] || 0) + 1; });

    const allChips = [{ id: "all", label: "همه وضعیت‌ها", count: counts.all }].concat(
      STATUS_LIST.map((s) => ({ id: s.id, label: s.label, count: counts[s.id] || 0 }))
    );

    container.innerHTML = allChips
      .map(
        (c) => `<button type="button" class="chip ${statusFilter === c.id ? "active" : ""}" data-status="${escapeHtml(c.id)}">
          ${escapeHtml(c.label)} (<span class="ltr-num">${c.count}</span>)
        </button>`
      )
      .join("");
  }

  function renderCountryBreakdown() {
    const container = document.getElementById("country-breakdown-container");
    if (!container) return;
    if (appState.episodes.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <strong>هیچ اپیزودی هنوز ثبت نشده است</strong>
          دفتر کل در حالت کاملاً تمیز قرار دارد و هیچ کشوری به‌عنوان اپیزود ۱ قفل نشده است.<br/>
          فایل <span class="ltr">atlas_studio_state.json</span> را از Google Drive دریافت/درون‌ریزی کنید یا اولین اپیزود را ثبت نمایید.
        </div>`;
      return;
    }

    const groups = new Map();
    appState.episodes.forEach((ep) => {
      const key = ep.countryCode || ep.countryNameEn || "unknown";
      if (!groups.has(key)) {
        groups.set(key, {
          code: ep.countryCode,
          nameFa: ep.countryNameFa || ep.countryNameEn || key,
          nameEn: ep.countryNameEn || "",
          count: 0,
          published: 0,
          durationSec: 0,
          eras: new Set(),
          asmrs: new Set()
        });
      }
      const g = groups.get(key);
      g.count += 1;
      if (ep.status === "published") g.published += 1;
      g.durationSec += Number(ep.durationSec) || 0;
      if (ep.era) g.eras.add(ep.era);
      if (ep.asmrProfile) g.asmrs.add(ep.asmrProfile);
    });

    const sorted = Array.from(groups.values()).sort((a, b) => b.count - a.count || b.durationSec - a.durationSec);
    container.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>کشور</th>
              <th>ویدیو</th>
              <th>مدت کل</th>
              <th>دوره‌ها و پروفایل‌های ASMR پوشش‌داده‌شده</th>
            </tr>
          </thead>
          <tbody>
            ${sorted
              .map(
                (g) => `<tr style="cursor:pointer;" data-country-row="${escapeHtml(g.code)}">
                  <td>
                    <strong>${escapeHtml(g.nameFa)}</strong>
                    <div class="form-hint ltr" style="text-align:right;">${escapeHtml(g.nameEn)}</div>
                  </td>
                  <td><span class="ltr-num">${g.count}</span> <span class="form-hint">(${g.published} منتشر)</span></td>
                  <td><span class="ltr-num">${formatDuration(g.durationSec)}</span></td>
                  <td style="font-size:11.5px;color:var(--text-muted);">
                    ${g.eras.size ? `<div>دوره: ${escapeHtml(Array.from(g.eras).join("، "))}</div>` : ""}
                    ${g.asmrs.size ? `<div>ASMR: ${escapeHtml(Array.from(g.asmrs).join("، "))}</div>` : ""}
                    ${!g.eras.size && !g.asmrs.size ? "—" : ""}
                  </td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;
  }

  function getFilteredEpisodes() {
    const q = ledgerQuery.trim().toLowerCase();
    return appState.episodes.filter((ep) => {
      if (statusFilter !== "all" && ep.status !== statusFilter) return false;
      if (countryFilter && ep.countryCode !== countryFilter) return false;
      if (q) {
        const hay = [ep.title, ep.countryNameFa, ep.countryNameEn, ep.era, ep.asmrProfile, ep.notes]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderStageTrack(statusId) {
    const meta = STATUS_MAP[statusId] || STATUS_LIST[0];
    return `<div class="stage-track" title="${escapeHtml(meta.label)} — ${escapeHtml(meta.labelFa)}">
      ${STATUS_LIST.map((s) => {
        const cls = s.order < meta.order ? "done" : s.order === meta.order ? "current" : "";
        return `<span class="stage-pip ${cls}"></span>`;
      }).join("")}
    </div>`;
  }

  function renderEpisodesTable() {
    const container = document.getElementById("episodes-table-container");
    if (!container) return;
    const list = getFilteredEpisodes();
    const clearBtn = document.getElementById("btn-clear-country-filter");
    if (clearBtn) clearBtn.style.display = countryFilter ? "inline-flex" : "none";

    if (list.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <strong>موردی برای نمایش وجود ندارد</strong>
          ${appState.episodes.length === 0 ? "برای شروع، روی «ثبت اپیزود در دفتر کل» بزنید یا فایل JSON خود را وارد کنید." : "فیلترهای فعلی (کشور/وضعیت/جستجو) را تغییر دهید."}
        </div>`;
      return;
    }

    container.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>کشور / عنوان</th>
              <th>دوره / ASMR</th>
              <th>وضعیت (۶ مرحله)</th>
              <th>مدت / فریم @ 30fps</th>
              <th>لینک‌ها</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((ep) => {
                const st = STATUS_MAP[ep.status] || STATUS_LIST[0];
                const v = validateEpisode(ep);
                const blendHref = safeUrl(ep.blendUrl);
                const videoHref = safeUrl(ep.videoUrl);
                return `<tr>
                  <td class="ltr-num">${ep.episodeNumber ? ep.episodeNumber : "—"}</td>
                  <td>
                    <strong>${escapeHtml(ep.title)}</strong>
                    <div class="form-hint">${escapeHtml(ep.countryNameFa)} • <span class="ltr">${escapeHtml(ep.countryNameEn)}</span></div>
                  </td>
                  <td style="font-size:11.5px;color:var(--text-muted);">
                    <div>${ep.era ? escapeHtml(ep.era) : "—"}</div>
                    <div>${ep.asmrProfile ? escapeHtml(ep.asmrProfile) : "—"}</div>
                  </td>
                  <td>
                    <span class="spec-badge ${st.badge}" style="margin-bottom:4px;">${escapeHtml(st.label)}</span>
                    <div>${renderStageTrack(ep.status)}</div>
                  </td>
                  <td>
                    <div class="ltr-num">${ep.durationSec}s (${formatDuration(ep.durationSec)})</div>
                    <div class="form-hint ltr-num">${formatNum(v.frames)} frames</div>
                    ${v.valid
                      ? `<span class="spec-badge ok" style="margin-top:3px;">مجاز 9:16</span>`
                      : `<span class="spec-badge err" style="margin-top:3px;" title="${escapeHtml(v.errors.join(" | "))}">خارج از بازه!</span>`}
                  </td>
                  <td>
                    <div class="btn-row" style="gap:4px;">
                      ${blendHref ? `<a class="btn btn-sm" href="${escapeHtml(blendHref)}" target="_blank" rel="noopener noreferrer">.blend</a>` : `<span class="form-hint">—</span>`}
                      ${videoHref ? `<a class="btn btn-sm" href="${escapeHtml(videoHref)}" target="_blank" rel="noopener noreferrer">ویدیو</a>` : ""}
                    </div>
                  </td>
                  <td>
                    <div class="btn-row" style="gap:4px;">
                      <button class="btn btn-sm" type="button" data-edit-ep="${escapeHtml(ep.id)}">ویرایش</button>
                      <button class="btn btn-sm btn-danger" type="button" data-delete-ep="${escapeHtml(ep.id)}">حذف</button>
                    </div>
                  </td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>`;
  }

  // ---------- Interactive D3 + TopoJSON World Map ----------
  function getCountryColor(isoCode) {
    const code = normalizeCode(isoCode);
    const eps = appState.episodes.filter((e) => e.countryCode === code);
    if (eps.length === 0) return "#261e17";
    const maxOrder = Math.max(...eps.map((e) => (STATUS_MAP[e.status] ? STATUS_MAP[e.status].order : 1)));
    if (maxOrder >= 6) return "#2a6249";
    if (maxOrder >= 4) return "#4b3d70";
    if (maxOrder >= 3) return "#7a4e26";
    return "#5c4b2b";
  }

  function updateMapColors() {
    if (!mapGroup || !worldGeo) return;
    mapGroup
      .selectAll("path.country")
      .attr("fill", (d) => getCountryColor(d.id))
      .attr("stroke", (d) => (countryFilter && normalizeCode(d.id) === countryFilter ? "#f2c87b" : "#3a2e22"))
      .attr("stroke-width", (d) => (countryFilter && normalizeCode(d.id) === countryFilter ? 1.8 : 0.6));
  }

  async function loadWorldMap() {
    const offlineEl = document.getElementById("map-offline");
    if (!window.d3 || !window.topojson) {
      if (offlineEl) offlineEl.classList.add("show");
      return;
    }
    try {
      const res = await fetch(WORLD_ATLAS_URL);
      if (!res.ok) throw new Error("Failed to load world-atlas");
      const topo = await res.json();
      worldGeo = window.topojson.feature(topo, topo.objects.countries);
      if (offlineEl) offlineEl.classList.remove("show");
      drawWorldMap();
    } catch (_) {
      if (offlineEl) offlineEl.classList.add("show");
    }
  }

  function drawWorldMap() {
    const svgEl = document.getElementById("world-map");
    const tooltip = document.getElementById("map-tooltip");
    if (!svgEl || !worldGeo) return;
    const width = 760;
    const height = 360;
    svgRoot = window.d3.select(svgEl).attr("viewBox", `0 0 ${width} ${height}`);
    svgRoot.selectAll("*").remove();

    const projection = window.d3.geoNaturalEarth1().fitSize([width - 20, height - 20], worldGeo);
    const path = window.d3.geoPath().projection(projection);

    mapGroup = svgRoot.append("g");
    mapGroup
      .selectAll("path.country")
      .data(worldGeo.features)
      .enter()
      .append("path")
      .attr("class", "country")
      .attr("d", path)
      .attr("fill", (d) => getCountryColor(d.id))
      .attr("stroke", "#3a2e22")
      .attr("stroke-width", 0.6)
      .style("cursor", "pointer")
      .on("mouseenter", function (event, d) {
        const code = normalizeCode(d.id);
        const cat = COUNTRY_BY_CODE[code];
        const eps = appState.episodes.filter((e) => e.countryCode === code);
        const name = cat ? `${cat.fa} (${cat.en})` : (d.properties && d.properties.name) || code;
        const sec = eps.reduce((s, e) => s + (Number(e.durationSec) || 0), 0);
        if (tooltip) {
          tooltip.textContent = eps.length
            ? `${name} — ${eps.length} ویدیو | مجموع ${formatDuration(sec)}`
            : `${name} — بدون اپیزود ثبت‌شده`;
        }
        window.d3.select(this).attr("stroke", "#f2c87b").attr("stroke-width", 1.3);
      })
      .on("mouseleave", function (event, d) {
        const code = normalizeCode(d.id);
        const isSel = countryFilter && code === countryFilter;
        window.d3.select(this).attr("stroke", isSel ? "#f2c87b" : "#3a2e22").attr("stroke-width", isSel ? 1.8 : 0.6);
      })
      .on("click", function (event, d) {
        const code = normalizeCode(d.id);
        countryFilter = countryFilter === code ? null : code;
        updateMapColors();
        renderEpisodesTable();
        const cat = COUNTRY_BY_CODE[code];
        if (countryFilter) showToast(`فیلتر کشور: ${cat ? cat.fa : code}`);
      });

    svgZoom = window.d3
      .zoom()
      .scaleExtent([1, 7])
      .on("zoom", (event) => {
        mapGroup.attr("transform", event.transform);
      });
    svgRoot.call(svgZoom);
    updateMapColors();
  }

  // ---------- Episode Modal ----------
  function populateCountrySelect() {
    const sel = document.getElementById("ep-country-select");
    if (!sel) return;
    sel.innerHTML = COUNTRY_CATALOG.map(
      (c) => `<option value="${c.code}">${escapeHtml(c.fa)} (${escapeHtml(c.en)})</option>`
    ).join("");
  }

  function updateDurationFeedback() {
    const input = document.getElementById("ep-duration");
    const fb = document.getElementById("ep-duration-feedback");
    const alertBox = document.getElementById("ep-validation-alert");
    if (!input || !fb || !alertBox) return;
    const dur = Number(input.value) || 0;
    const frames = Math.round(dur * FPS);
    fb.textContent = `معادل ${formatNum(frames)} فریم @ 30fps • 9:16 Vertical`;
    if (dur < MIN_DURATION || dur > MAX_DURATION) {
      alertBox.style.display = "block";
      alertBox.innerHTML = `<span style="color:var(--danger);font-weight:700;">خطای دروازه مدت:</span> مدت مجاز بین ۶۰ تا ۱۸۰ ثانیه (۱٬۸۰۰ تا ۵٬۴۰۰ فریم) است.`;
    } else {
      alertBox.style.display = "none";
    }
  }

  function openEpisodeModal(ep) {
    const modal = document.getElementById("episode-modal");
    const titleEl = document.getElementById("episode-modal-title");
    document.getElementById("ep-id").value = ep ? ep.id : "";
    document.getElementById("ep-country-select").value = ep ? ep.countryCode : (countryFilter || "364");
    document.getElementById("ep-number").value = ep && ep.episodeNumber ? ep.episodeNumber : "";
    document.getElementById("ep-title").value = ep ? ep.title : "";
    document.getElementById("ep-era").value = ep ? ep.era : "";
    document.getElementById("ep-asmr").value = ep ? ep.asmrProfile : "";
    document.getElementById("ep-status").value = ep ? ep.status : "research";
    document.getElementById("ep-duration").value = ep ? ep.durationSec : 90;
    document.getElementById("ep-blend-url").value = ep ? ep.blendUrl : "";
    document.getElementById("ep-video-url").value = ep ? ep.videoUrl : "";
    document.getElementById("ep-notes").value = ep ? ep.notes : "";
    titleEl.textContent = ep ? "ویرایش رکورد اپیزود" : "ثبت اپیزود جدید در دفتر کل";
    updateDurationFeedback();
    modal.classList.add("open");
  }

  function closeEpisodeModal() {
    document.getElementById("episode-modal").classList.remove("open");
  }

  function handleSaveEpisode(e) {
    e.preventDefault();
    const id = document.getElementById("ep-id").value.trim();
    const code = normalizeCode(document.getElementById("ep-country-select").value);
    const cat = COUNTRY_BY_CODE[code] || { en: code, fa: code };
    const dur = Math.round(Number(document.getElementById("ep-duration").value));
    if (!Number.isFinite(dur) || dur < MIN_DURATION || dur > MAX_DURATION) {
      updateDurationFeedback();
      showToast("مدت اپیزود باید بین ۶۰ تا ۱۸۰ ثانیه باشد.");
      return;
    }

    const record = {
      id: id || `ep_${Date.now()}`,
      episodeNumber: document.getElementById("ep-number").value ? Number(document.getElementById("ep-number").value) : null,
      countryCode: code,
      countryNameEn: cat.en,
      countryNameFa: cat.fa,
      title: document.getElementById("ep-title").value.trim(),
      era: document.getElementById("ep-era").value.trim(),
      asmrProfile: document.getElementById("ep-asmr").value.trim(),
      status: document.getElementById("ep-status").value,
      durationSec: dur,
      frames: dur * FPS,
      fps: FPS,
      aspectRatio: "9:16",
      blendUrl: document.getElementById("ep-blend-url").value.trim(),
      videoUrl: document.getElementById("ep-video-url").value.trim(),
      dossierUrl: "",
      notes: document.getElementById("ep-notes").value.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const idx = appState.episodes.findIndex((x) => x.id === record.id);
    if (idx >= 0) {
      record.createdAt = appState.episodes[idx].createdAt || record.createdAt;
      appState.episodes[idx] = record;
      showToast("رکورد اپیزود به‌روزرسانی شد.");
    } else {
      appState.episodes.unshift(record);
      showToast("اپیزود جدید در دفتر کل ثبت شد.");
    }
    saveLocal();
    closeEpisodeModal();
    renderLedger();
  }

  // ---------- Pillar 2: Engineered Tool & Pipeline Tree ----------
  function getPipelineSpec() {
    return window.ATLAS_PIPELINE_SPEC || { nodes: [], qaGates: [] };
  }

  function renderPipelineTree() {
    const spec = getPipelineSpec();
    const container = document.getElementById("pipeline-tree-container");
    const qaContainer = document.getElementById("qa-gates-container");
    if (!container) return;

    const q = pipelineQuery.trim().toLowerCase();
    const matches = (n) => {
      if (pipelineLayerFilter !== "all" && n.layer !== pipelineLayerFilter) return false;
      if (!q) return true;
      const hay = [n.code, n.titleFa, n.titleEn, n.roleFa, n.subscriptionQuota, ...(n.inputs || []), ...(n.outputs || [])]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    };

    const byId = Object.fromEntries(spec.nodes.map((n) => [n.id, n]));
    const cardHtml = (id) => {
      const n = byId[id];
      if (!n) return "";
      const vis = matches(n);
      const clsCode = n.layer === "infrastructure" ? "infra" : n.layer === "audio" ? "audio" : n.layer === "backup" ? "backup" : "";
      return `<button type="button" class="node-card ${selectedNodeId === n.id ? "selected" : ""} ${vis ? "" : "hidden"}" data-node-id="${escapeHtml(n.id)}">
        <div class="node-top">
          <span class="node-code ${clsCode}">${escapeHtml(n.code)}</span>
          ${n.caveat ? `<span class="spec-badge warn" style="font-size:10px;padding:1px 6px;">بررسی لایسنس</span>` : ""}
        </div>
        <div class="node-title">${escapeHtml(n.titleFa)}</div>
        <div class="node-en">${escapeHtml(n.titleEn)}</div>
        <div class="node-quota">${escapeHtml(n.subscriptionQuota)}</div>
      </button>`;
    };

    container.innerHTML = `
      <div class="tree-group">
        <div class="tree-group-label">لایه ۰ — منبع حقیقت واحد (SSOT)</div>
        <div class="tree-row single">${cardHtml("ssot-drive")}</div>
      </div>
      <div class="tree-connector">↓</div>
      <div class="tree-group">
        <div class="tree-group-label">مرحله ۱ و ۲ — پژوهش و هماهنگی بسته‌های تحویل</div>
        <div class="tree-row">${cardHtml("node-1")}${cardHtml("node-2")}</div>
      </div>
      <div class="tree-connector">↓</div>
      <div class="tree-group">
        <div class="tree-group-label">مرحله ۳ و ۴ — تکسچر PBR، دارایی CC0 و بلاک‌اوت اولیه (پیش از Codex)</div>
        <div class="tree-row">${cardHtml("node-3")}${cardHtml("node-4")}</div>
        <div style="margin-top:8px;">${cardHtml("backup-hunyuan")}</div>
      </div>
      <div class="tree-connector">↓</div>
      <div class="tree-group">
        <div class="tree-group-label">مرحله ۵ — صحنه نهایی، انیمیشن، نورپردازی و timeline_events.json</div>
        <div class="tree-row single">${cardHtml("node-5")}</div>
      </div>
      <div class="tree-connector">↓</div>
      <div class="tree-group">
        <div class="tree-group-label">مرحله ۶ — لایه‌های صوتی موازی (امبینت ≠ ASMR خشک)</div>
        <div class="tree-row">${cardHtml("node-6a")}${cardHtml("node-6b")}</div>
      </div>
      <div class="tree-connector">↓</div>
      <div class="tree-group">
        <div class="tree-group-label">مرحله ۷ — رندر Cycles در Colab T4، سینک ASMR و ثبت در دفتر کل</div>
        <div class="tree-row single">${cardHtml("node-7")}</div>
      </div>
      <div class="tree-group" style="margin-top:16px;">
        <div class="tree-group-label">پشته سخت‌افزار و هسته رایگان (مشترک در تمام مراحل)</div>
        <div class="tree-row single">${cardHtml("core-stack")}</div>
      </div>`;

    if (qaContainer) {
      qaContainer.innerHTML = (spec.qaGates || [])
        .map(
          (g) => `<div class="qa-card ${escapeHtml(g.severity)}">
            <div class="qa-title">${escapeHtml(g.titleFa)}</div>
            <div class="form-hint ltr" style="margin-bottom:4px;text-align:right;">${escapeHtml(g.targetNode)}</div>
            <p class="qa-rule">${escapeHtml(g.rule)}</p>
          </div>`
        )
        .join("");
    }

    renderNodeInspector(selectedNodeId);
  }

  function renderNodeInspector(nodeId) {
    const spec = getPipelineSpec();
    const el = document.getElementById("pipeline-inspector");
    if (!el) return;
    const n = spec.nodes.find((x) => x.id === nodeId) || spec.nodes[0];
    if (!n) return;
    const clsCode = n.layer === "infrastructure" ? "infra" : n.layer === "audio" ? "audio" : n.layer === "backup" ? "backup" : "";

    el.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span class="node-code ${clsCode}">${escapeHtml(n.code)}</span>
        <span class="spec-badge">${escapeHtml(n.layer)}</span>
      </div>
      <div>
        <h3 class="card-title" style="margin:0;">${escapeHtml(n.titleFa)}</h3>
        <div class="node-en" style="margin-top:2px;">${escapeHtml(n.titleEn)}</div>
      </div>
      ${n.caveat ? `<div class="inspector-section" style="border-color:rgba(230,169,73,0.55);background:var(--warning-bg);">
        <div class="inspector-label" style="color:var(--warning);">هشدار تجاری / لایسنس</div>
        <div style="font-size:12.5px;">${escapeHtml(n.caveat)}</div>
      </div>` : ""}
      <div class="inspector-section">
        <div class="inspector-label">نقش اصلی</div>
        <div style="font-size:12.5px;">${escapeHtml(n.roleFa)}</div>
      </div>
      <div class="inspector-section">
        <div class="inspector-label">اشتراک و محدودیت سهمیه (Quota)</div>
        <div style="font-size:12.5px;">${escapeHtml(n.subscriptionQuota)}</div>
      </div>
      <div class="inspector-section">
        <div class="inspector-label">ورودی‌های دقیق (Inputs)</div>
        <ul class="inspector-list">${(n.inputs || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
      </div>
      <div class="inspector-section">
        <div class="inspector-label">خروجی‌های دقیق (Outputs)</div>
        <ul class="inspector-list">${(n.outputs || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
      </div>
      <div class="inspector-section">
        <div class="inspector-label">قرارداد تحویل (Handoff Contract)</div>
        <div style="font-size:12.5px;">${escapeHtml(n.handoffContract)}</div>
      </div>
      <div class="inspector-section">
        <div class="inspector-label">راهکار جایگزین در خطا (Fallbacks)</div>
        <ul class="inspector-list">${(n.fallbacks || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
      </div>
      <div class="inspector-section" style="border-color:rgba(212,154,69,0.35);">
        <div class="inspector-label">نگهبانان و محدودیت‌های سخت‌گیرانه (Guardrails)</div>
        <ul class="inspector-list">${(n.guardrails || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
      </div>`;
  }

  // ---------- Drive Sync Wiring ----------
  function updateSyncUi(info) {
    const dot = document.getElementById("header-sync-dot");
    const txt = document.getElementById("header-sync-text");
    const badge = document.getElementById("drive-status-badge");
    const meta = document.getElementById("drive-meta-info");
    const disBtn = document.getElementById("btn-drive-disconnect");

    if (dot) dot.className = "sync-dot " + (info.state || "");
    const labelMap = {
      local: "حالت محلی",
      syncing: "در حال همگام‌سازی...",
      synced: "متصل به Drive",
      conflict: "تعارض نسخه!",
      error: "خطای Drive"
    };
    const lbl = labelMap[info.state] || "حالت محلی";
    if (txt) txt.textContent = lbl;
    if (badge) {
      badge.textContent = "وضعیت: " + (info.message || lbl);
      badge.className = "spec-badge " + (info.state === "synced" ? "ok" : info.state === "error" ? "err" : info.state === "conflict" ? "warn" : "");
    }
    if (meta && info.remoteModified) {
      meta.textContent = "آخرین تغییر فایل درایو: " + info.remoteModified;
    }
    if (disBtn && window.AtlasDriveSync) {
      disBtn.style.display = window.AtlasDriveSync.hasValidToken() ? "inline-flex" : "none";
    }
  }

  // ---------- Event Binding ----------
  function bindEvents() {
    document.querySelectorAll(".pillar-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchPillar(btn.dataset.pillar));
    });

    document.getElementById("header-sync-btn")?.addEventListener("click", () => {
      switchPillar("ledger");
      document.getElementById("drive-sync-panel")?.scrollIntoView({ behavior: "smooth" });
    });

    // Spec & Schema downloads
    const dlSpec = () => {
      downloadJson("pipeline_spec.json", getPipelineSpec());
      showToast("pipeline_spec.json دانلود شد.");
    };
    const dlSchema = () => {
      downloadJson("atlas_studio_state.schema.json", window.ATLAS_STATE_SCHEMA || {});
      showToast("atlas_studio_state.schema.json دانلود شد.");
    };
    ["btn-download-spec-top", "btn-download-spec-bottom", "btn-download-spec-pipeline"].forEach((id) => {
      document.getElementById(id)?.addEventListener("click", dlSpec);
    });
    ["btn-download-schema-top", "btn-download-schema-bottom"].forEach((id) => {
      document.getElementById(id)?.addEventListener("click", dlSchema);
    });

    document.getElementById("btn-export-state-json")?.addEventListener("click", () => {
      downloadJson("atlas_studio_state.json", appState);
      showToast("atlas_studio_state.json دانلود شد.");
    });

    document.getElementById("btn-export-csv")?.addEventListener("click", () => {
      const header = ["Episode", "CountryCode", "CountryEn", "CountryFa", "Title", "Era", "ASMR", "Status", "DurationSec", "Frames", "FPS", "AspectRatio", "BlendUrl", "VideoUrl"];
      const rows = appState.episodes.map((e) => [
        e.episodeNumber || "",
        e.countryCode,
        e.countryNameEn,
        e.countryNameFa,
        e.title,
        e.era,
        e.asmrProfile,
        e.status,
        e.durationSec,
        e.frames,
        e.fps,
        e.aspectRatio,
        e.blendUrl,
        e.videoUrl
      ]);
      downloadCsv("atlas_studio_ledger.csv", [header, ...rows]);
      showToast("گزارش CSV دانلود شد.");
    });

    document.getElementById("input-import-json")?.addEventListener("change", (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          appState = normalizeImportedState(parsed);
          saveLocal();
          renderLedger();
          showToast(`${appState.episodes.length} اپیزود با موفقیت وارد شد.`);
        } catch (_) {
          showToast("فایل JSON معتبر نیست.");
        }
        ev.target.value = "";
      };
      reader.readAsText(file);
    });

    document.getElementById("btn-load-demo")?.addEventListener("click", () => {
      appState = normalizeImportedState({
        schemaVersion: "2.0.0",
        episodes: [
          {
            id: "demo-1",
            episodeNumber: null,
            countryCode: "364",
            countryNameEn: "Iran",
            countryNameFa: "ایران",
            title: "[نمونه] کاروانسرای آجری کویر",
            era: "صفویه",
            asmrProfile: "آجر خشک، گچ‌کاری و آب‌نما",
            status: "published",
            durationSec: 112,
            frames: 3360,
            fps: 30,
            aspectRatio: "9:16",
            notes: "داده نمونه آزمایشی (غیر واقعی) برای تست داشبورد"
          },
          {
            id: "demo-2",
            episodeNumber: null,
            countryCode: "380",
            countryNameEn: "Italy",
            countryNameFa: "ایتالیا",
            title: "[نمونه] کارگاه سنگ‌تراشی توسکانی",
            era: "رنسانس",
            asmrProfile: "تراش سنگ آهک و اسکنه فلزی",
            status: "codex",
            durationSec: 84,
            frames: 2520,
            fps: 30,
            aspectRatio: "9:16",
            notes: "داده نمونه آزمایشی"
          },
          {
            id: "demo-3",
            episodeNumber: null,
            countryCode: "504",
            countryNameEn: "Morocco",
            countryNameFa: "مراکش",
            title: "[نمونه] ریاض کاشی‌کاری‌شده فاس",
            era: "سده‌های میانی",
            asmrProfile: "چکش کاشی زلیج و سرامیک خشک",
            status: "colab_render",
            durationSec: 150,
            frames: 4500,
            fps: 30,
            aspectRatio: "9:16",
            notes: "داده نمونه آزمایشی"
          }
        ]
      });
      saveLocal();
      renderLedger();
      showToast("داده نمونه آزمایشی بارگذاری شد.");
    });

    document.getElementById("btn-clear-ledger")?.addEventListener("click", () => {
      appState = createEmptyState();
      countryFilter = null;
      saveLocal();
      renderLedger();
      showToast("دفتر کل پاک‌سازی شد (شروع تمیز).");
    });

    // Episode Modal
    document.getElementById("btn-open-add-episode")?.addEventListener("click", () => openEpisodeModal(null));
    document.getElementById("btn-close-modal")?.addEventListener("click", closeEpisodeModal);
    document.getElementById("btn-cancel-modal")?.addEventListener("click", closeEpisodeModal);
    document.getElementById("ep-duration")?.addEventListener("input", updateDurationFeedback);
    document.getElementById("episode-form")?.addEventListener("submit", handleSaveEpisode);

    // Search & Filters
    document.getElementById("ledger-search")?.addEventListener("input", (e) => {
      ledgerQuery = e.target.value;
      renderEpisodesTable();
    });

    document.getElementById("status-filter-chips")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-status]");
      if (!btn) return;
      statusFilter = btn.dataset.status;
      renderStatusChips();
      renderEpisodesTable();
    });

    document.getElementById("btn-clear-country-filter")?.addEventListener("click", () => {
      countryFilter = null;
      updateMapColors();
      renderEpisodesTable();
    });

    document.getElementById("country-breakdown-container")?.addEventListener("click", (e) => {
      const row = e.target.closest("[data-country-row]");
      if (!row) return;
      const code = row.dataset.countryRow;
      countryFilter = countryFilter === code ? null : code;
      updateMapColors();
      renderEpisodesTable();
    });

    document.getElementById("episodes-table-container")?.addEventListener("click", (e) => {
      const editBtn = e.target.closest("[data-edit-ep]");
      if (editBtn) {
        const ep = appState.episodes.find((x) => x.id === editBtn.dataset.editEp);
        if (ep) openEpisodeModal(ep);
        return;
      }
      const delBtn = e.target.closest("[data-delete-ep]");
      if (delBtn) {
        appState.episodes = appState.episodes.filter((x) => x.id !== delBtn.dataset.deleteEp);
        saveLocal();
        renderLedger();
        showToast("اپیزود از دفتر کل حذف شد.");
      }
    });

    // Map Zoom Controls
    document.getElementById("zoom-in")?.addEventListener("click", () => {
      if (svgRoot && svgZoom) svgRoot.transition().duration(250).call(svgZoom.scaleBy, 1.45);
    });
    document.getElementById("zoom-out")?.addEventListener("click", () => {
      if (svgRoot && svgZoom) svgRoot.transition().duration(250).call(svgZoom.scaleBy, 0.7);
    });
    document.getElementById("zoom-reset")?.addEventListener("click", () => {
      if (svgRoot && svgZoom) svgRoot.transition().duration(300).call(svgZoom.transform, window.d3.zoomIdentity);
    });
    document.getElementById("map-retry-btn")?.addEventListener("click", loadWorldMap);

    // Pipeline Tree Controls
    document.getElementById("pipeline-layer-chips")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-layer]");
      if (!btn) return;
      pipelineLayerFilter = btn.dataset.layer;
      document.querySelectorAll("#pipeline-layer-chips .chip").forEach((c) => {
        c.classList.toggle("active", c.dataset.layer === pipelineLayerFilter);
      });
      renderPipelineTree();
    });

    document.getElementById("pipeline-search")?.addEventListener("input", (e) => {
      pipelineQuery = e.target.value;
      renderPipelineTree();
    });

    document.getElementById("pipeline-tree-container")?.addEventListener("click", (e) => {
      const card = e.target.closest("[data-node-id]");
      if (!card) return;
      selectedNodeId = card.dataset.nodeId;
      document.querySelectorAll(".node-card").forEach((el) => {
        el.classList.toggle("selected", el.dataset.nodeId === selectedNodeId);
      });
      renderNodeInspector(selectedNodeId);
    });

    // Google Drive Sync Buttons
    const clientIdInput = document.getElementById("oauth-client-id");
    if (window.AtlasDriveSync && clientIdInput) {
      clientIdInput.value = window.AtlasDriveSync.getClientId();
      window.AtlasDriveSync.setListener(updateSyncUi);
    }

    document.getElementById("btn-save-client-id")?.addEventListener("click", () => {
      if (!window.AtlasDriveSync) return;
      window.AtlasDriveSync.saveClientId(clientIdInput.value);
      showToast("Client ID ذخیره شد.");
    });

    document.getElementById("btn-drive-connect")?.addEventListener("click", async () => {
      if (!window.AtlasDriveSync) return showToast("ماژول Drive در این پیش‌نمایش غیرفعال است.");
      try {
        await window.AtlasDriveSync.connect();
        showToast("اتصال به Google Drive برقرار شد.");
      } catch (err) {
        showToast(err.message || "اتصال ناموفق بود.");
      }
    });

    document.getElementById("btn-drive-pull")?.addEventListener("click", async () => {
      if (!window.AtlasDriveSync) return;
      try {
        const res = await window.AtlasDriveSync.pullState();
        if (res.exists && res.state) {
          appState = normalizeImportedState(res.state);
          saveLocal();
          renderLedger();
          showToast("دفتر کل از Google Drive دریافت شد.");
        } else {
          showToast("فایل atlas_studio_state.json هنوز در Drive نیست.");
        }
      } catch (err) {
        showToast(err.message || "خطا در دریافت از Drive.");
      }
    });

    document.getElementById("btn-drive-push")?.addEventListener("click", async () => {
      if (!window.AtlasDriveSync) return;
      try {
        const res = await window.AtlasDriveSync.pushState(appState, { force: false });
        if (res.conflict) {
          document.getElementById("conflict-modal").classList.add("open");
        } else {
          showToast("atlas_studio_state.json در Google Drive ذخیره شد.");
        }
      } catch (err) {
        showToast(err.message || "خطا در ذخیره در Drive.");
      }
    });

    document.getElementById("btn-drive-disconnect")?.addEventListener("click", () => {
      window.AtlasDriveSync?.disconnect();
      showToast("اتصال به Google Drive قطع شد.");
    });

    document.getElementById("btn-conflict-cancel")?.addEventListener("click", () => {
      document.getElementById("conflict-modal").classList.remove("open");
    });

    document.getElementById("btn-conflict-pull")?.addEventListener("click", async () => {
      document.getElementById("conflict-modal").classList.remove("open");
      document.getElementById("btn-drive-pull")?.click();
    });

    document.getElementById("btn-conflict-force")?.addEventListener("click", async () => {
      document.getElementById("conflict-modal").classList.remove("open");
      if (!window.AtlasDriveSync) return;
      try {
        await window.AtlasDriveSync.pushState(appState, { force: true });
        showToast("نسخه محلی روی Google Drive بازنویسی شد.");
      } catch (err) {
        showToast(err.message || "خطا در بازنویسی.");
      }
    });
  }

  // ---------- Init ----------
  function init() {
    loadLocal();
    populateCountrySelect();
    bindEvents();
    renderLedger();
    renderPipelineTree();
    loadWorldMap();

    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
