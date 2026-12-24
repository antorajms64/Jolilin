/* JoliLink Pro & Anti-Hack Security Module (v3.0 — Anti-Hang Fixed)
   Includes: Daily Website/App Analytics, Admin Wishes Notification + Popup,
   Top Scrolling Ticker (Zero-Hang), Security Monitor, WhatsApp Job Digest & Excel CSV Export */
(function () {
  "use strict";

  var API_BASE =
    typeof CLOUDFLARE_CONFIG !== "undefined" && CLOUDFLARE_CONFIG && CLOUDFLARE_CONFIG.apiUrl
      ? String(CLOUDFLARE_CONFIG.apiUrl).replace(/\/+$/, "")
      : "https://patient-river-e7b9.antorajms64.workers.dev";

  var KERALA_DISTRICTS = [
    "തിരുവനന്തപുരം", "കൊല്ലം", "പത്തനംതിട്ട", "ആലപ്പുഴ", "കോട്ടയം",
    "ഇടുക്കി", "എറണാകുളം", "തൃശ്ശൂർ", "പാലക്കാട്", "മലപ്പുറം",
    "കോഴിക്കോട്", "വയനാട്", "കണ്ണൂർ", "കാസർഗോഡ്"
  ];

  var WISH_PRESETS = [
    { label: "🎄 ക്രിസ്മസ്", emoji: "🎄", title: "സന്തോഷകരമായ ക്രിസ്മസ് ആശംസകൾ!", body: "ജോലി ലിങ്ക് കുടുംബാംഗങ്ങൾക്കെല്ലാവർക്കും സ്നേഹത്തിന്റെയും സമാധാനത്തിന്റെയും ക്രിസ്മസ് ആശംസകൾ!" },
    { label: "🎉 ന്യൂ ഇയർ", emoji: "🎉", title: "പുതുവത്സരാശംസകൾ 2027!", body: "പുതിയ വർഷം നിങ്ങൾക്കെല്ലാവർക്കും മികച്ച തൊഴിൽ അവസരങ്ങളും ഐശ്വര്യവും നൽകട്ടെ എന്ന് ജോലി ലിങ്ക് ആശംസിക്കുന്നു!" },
    { label: "🌸 ഓണം", emoji: "🌸", title: "ഹൃദയം നിറഞ്ഞ ഓണാശംസകൾ!", body: "എല്ലാ മലയാളികൾക്കും ഐശ്വര്യത്തിന്റെയും സമ്പൽസമൃദ്ധിയുടെയും പൊന്നോണാശംസകൾ!" },
    { label: "🌼 വിഷു", emoji: "🌼", title: "ഐശ്വര്യപൂർണ്ണമായ വിഷു ആശംസകൾ!", body: "എല്ലാവർക്കും സന്തോഷവും സമൃദ്ധിയും നിറഞ്ഞ വിഷു ആശംസകൾ നേരുന്നു!" },
    { label: "🌙 ഈദ്", emoji: "🌙", title: "ഈദ് മുബാറക്!", body: "ജോലി ലിങ്കിന്റെ എല്ലാ പ്രിയ ഉപയോക്താക്കൾക്കും ഹൃദയം നിറഞ്ഞ ഈദ് ആശംസകൾ!" },
    { label: "📢 അറിയിപ്പ്", emoji: "📢", title: "ജോലി ലിങ്ക് പ്രധാന അറിയിപ്പ്", body: "കേരളത്തിലെ 14 ജില്ലകളിലെയും പുതിയ സ്വകാര്യ ജോലി ഒഴിവുകൾ ഇപ്പോൾ ജോലി ലിങ്കിൽ ലഭ്യമാണ്." }
  ];

  var ADMIN_KEY_STORAGE = "jl_admin_key_v1";
  var cachedTicker = null;
  var lastTickerSig = "";
  var activeProTab = "visits";
  var isSyncingDom = false;
  var syncTimer = null;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(u) {
    var s = String(u || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s) || s.indexOf("/") === 0) return s;
    return "";
  }

  function getAdminKey() {
    try { return sessionStorage.getItem(ADMIN_KEY_STORAGE) || ""; } catch (e) { return ""; }
  }

  function setAdminKey(k) {
    try {
      if (k) sessionStorage.setItem(ADMIN_KEY_STORAGE, k);
      else sessionStorage.removeItem(ADMIN_KEY_STORAGE);
    } catch (e) {}
  }

  function adminHeaders(extra) {
    return Object.assign({ "X-Admin-Key": getAdminKey() }, extra || {});
  }

  if (typeof window.fetch === "function" && !window.__jlAdminFetchPatched) {
    window.__jlAdminFetchPatched = true;
    var origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      try {
        var url = typeof input === "string" ? input : (input && input.url) || "";
        var key = getAdminKey();
        if (key && url.indexOf(API_BASE) === 0) {
          init = init ? Object.assign({}, init) : {};
          var hdrs = new Headers(init.headers || {});
          if (!hdrs.has("X-Admin-Key")) hdrs.set("X-Admin-Key", key);
          init.headers = hdrs;
        }
      } catch (e) {}
      return origFetch(input, init);
    };
  }

  function isEnglishMode() {
    var lbl = document.getElementById("headerLangLabel");
    if (lbl) {
      var t = (lbl.textContent || "").trim().toUpperCase();
      if (t === "ML" || t.indexOf("മ") !== -1) return true;
    }
    return (document.documentElement.lang || "").toLowerCase() === "en";
  }

  function detectPlatform() {
    var ua = navigator.userAgent || "";
    if (window.JoliAndroid || /JoliLinkApp/i.test(ua) || /;\s*wv\)/i.test(ua)) return "app";
    return "web";
  }

  function getVisitorId() {
    var key = "jl_visitor_uid_v1";
    try {
      var v = localStorage.getItem(key);
      if (v && v.length >= 8) return v;
      v = "v_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(key, v);
      return v;
    } catch (e) {
      return "v_mem_" + Math.random().toString(36).slice(2, 10);
    }
  }

  function getCurrentPhone10() {
    try {
      if (typeof currentUser !== "undefined" && currentUser) {
        return String(currentUser.phone10 || currentUser.phone || "").replace(/\D/g, "").slice(-10);
      }
    } catch (e) {}
    return "";
  }

  function showNotice(msg, type) {
    if (typeof showToast === "function") {
      try { showToast(msg, type || "info"); return; } catch (e) {}
    }
    var t = document.getElementById("toast");
    if (t) {
      t.className = "toast show toast-" + (type || "info");
      t.textContent = msg;
      setTimeout(function () { t.classList.remove("show"); }, 3200);
    } else {
      alert(msg);
    }
  }

  function injectStyles() {
    if (document.getElementById("jl-pro-addon-css")) return;
    var st = document.createElement("style");
    st.id = "jl-pro-addon-css";
    st.textContent =
      ".nav-dropdown{z-index:125 !important;}" +
      "#jlFixedTopShell{z-index:46 !important;}" +
      "#jlTopTickerBar{width:100%;overflow:hidden;position:relative;z-index:2;display:flex;align-items:center;min-height:32px;border-bottom:1px solid rgba(255,255,255,0.16);cursor:pointer;contain:layout style;}" +
      ".jl-ticker-badge{flex-shrink:0;z-index:3;padding:5px 9px;font-size:10.5px;font-weight:900;background:rgba(0,0,0,0.28);color:#FFE055;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;}" +
      ".jl-ticker-viewport{flex:1;min-width:0;overflow:hidden;white-space:nowrap;position:relative;padding:5px 0;}" +
      ".jl-ticker-track{display:inline-flex;align-items:center;white-space:nowrap;min-width:200%;animation:jlProMarquee var(--jl-tick-spd,24s) linear infinite;}" +
      "#jlTopTickerBar:hover .jl-ticker-track,#jlTopTickerBar:active .jl-ticker-track{animation-play-state:paused;}" +
      ".jl-ticker-half{display:inline-flex;align-items:center;min-width:100%;flex-shrink:0;}" +
      ".jl-ticker-item{display:inline-block;padding-right:48px;font-size:12.5px;font-weight:800;line-height:1.35;}" +
      "@keyframes jlProMarquee{0%{transform:translate3d(0,0,0);}100%{transform:translate3d(-50%,0,0);}}" +
      "#jlWishPopupModal{display:none;position:fixed;inset:0;z-index:180;background:rgba(15,23,42,0.62);align-items:center;justify-content:center;padding:16px;}" +
      "#jlWishPopupModal.show{display:flex;}" +
      ".jl-wish-card{width:min(400px,100%);background:#FFFFFF;border-radius:24px;overflow:hidden;box-shadow:0 24px 64px rgba(15,23,42,0.34);text-align:center;animation:jlWishPop .26s cubic-bezier(0.22,1,0.36,1) both;}" +
      "@keyframes jlWishPop{from{opacity:0;transform:scale(0.92) translateY(12px);}to{opacity:1;transform:scale(1) translateY(0);}}" +
      ".jl-wish-top{padding:24px 18px 18px;background:linear-gradient(135deg,#E61C64 0%,#B80D4D 100%);color:#FFFFFF;}" +
      ".jl-wish-emoji{width:64px;height:64px;margin:0 auto 10px;border-radius:20px;background:rgba(255,255,255,0.20);border:1.5px solid rgba(255,255,255,0.38);display:grid;place-items:center;font-size:34px;}" +
      ".jl-wish-top h3{margin:0;font-size:19px;font-weight:900;line-height:1.3;color:#FFFFFF;}" +
      ".jl-wish-body{padding:18px 20px 20px;}" +
      ".jl-wish-body p{margin:0 0 16px;font-size:14px;font-weight:700;color:#334155;line-height:1.6;white-space:pre-line;}" +
      ".jl-wish-btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;}" +
      ".jl-wish-btn-ok{flex:1;min-width:120px;min-height:44px;border:0;border-radius:13px;background:linear-gradient(135deg,#E61C64 0%,#B80D4D 100%);color:#FFFFFF;font-size:14px;font-weight:900;cursor:pointer;}" +
      ".jl-wish-btn-link{flex:1;min-width:120px;min-height:44px;border:1.5px solid #E2E8F0;border-radius:13px;background:#F8FAFC;color:#0F172A;font-size:13.5px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;}" +
      "#jlProAdminWrap{max-width:1320px;margin:0 auto 36px;padding:0 4%;display:none;}" +
      "#jlProAdminCard{background:#FFFFFF;border:1px solid #E2E8F0;border-radius:20px;padding:18px;box-shadow:0 6px 24px rgba(15,23,42,0.06);}" +
      ".jl-pro-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid #ECEEF2;margin-bottom:14px;}" +
      ".jl-pro-head h2{margin:0;font-size:17px;font-weight:900;color:#0F172A;display:flex;align-items:center;gap:7px;}" +
      ".jl-pro-tabs{display:flex;gap:6px;flex-wrap:wrap;background:#F4F5F7;padding:5px;border-radius:13px;border:1px solid #E5E7EB;margin-bottom:14px;}" +
      ".jl-pro-tab{border:0;background:transparent;color:#475569;font-weight:800;font-size:12px;padding:8px 11px;border-radius:9px;cursor:pointer;}" +
      ".jl-pro-tab.active{background:#1C1C1C;color:#FFFFFF;}" +
      ".jl-pro-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:14px;}" +
      ".jl-pro-kpi{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:12px 13px;}" +
      ".jl-pro-kpi.accent{background:linear-gradient(135deg,#FFF1F4 0%,#FFFFFF 100%);border-color:#FECDD6;}" +
      ".jl-pro-kpi.green{background:linear-gradient(135deg,#ECFDF3 0%,#FFFFFF 100%);border-color:#86EFAC;}" +
      ".jl-pro-kpi.blue{background:linear-gradient(135deg,#EFF6FF 0%,#FFFFFF 100%);border-color:#BFDBFE;}" +
      ".jl-pro-kpi span{display:block;font-size:11.5px;font-weight:800;color:#64748B;}" +
      ".jl-pro-kpi strong{display:block;font-size:21px;font-weight:900;color:#0F172A;margin-top:3px;}" +
      ".jl-pro-kpi small{display:block;font-size:11px;font-weight:700;color:#475569;margin-top:2px;}" +
      ".jl-pro-form{display:flex;flex-direction:column;gap:11px;}" +
      ".jl-pro-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;}" +
      ".jl-pro-fg{display:flex;flex-direction:column;gap:5px;}" +
      ".jl-pro-fg label{font-size:12px;font-weight:800;color:#1E293B;}" +
      ".jl-pro-fg input,.jl-pro-fg select,.jl-pro-fg textarea{width:100%;background:#F8FAFC;border:1.5px solid #CBD5E1;border-radius:11px;padding:10px 12px;font-size:13.5px;font-weight:700;color:#0F172A;font-family:inherit;}" +
      ".jl-pro-fg textarea{min-height:86px;resize:vertical;}" +
      ".jl-pro-presets{display:flex;flex-wrap:wrap;gap:6px;}" +
      ".jl-pro-chip{border:1px solid #CBD5E1;background:#FFFFFF;color:#1E293B;border-radius:999px;padding:5px 11px;font-size:11.5px;font-weight:800;cursor:pointer;}" +
      ".jl-pro-chip:hover{border-color:#E61C64;background:#FFF1F4;color:#B80D4D;}" +
      ".jl-pro-swatch-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}" +
      ".jl-pro-swatch{width:30px;height:30px;border-radius:50%;border:2px solid #FFFFFF;box-shadow:0 0 0 1.5px #CBD5E1;cursor:pointer;}" +
      ".jl-pro-swatch.active{box-shadow:0 0 0 2.5px #0F172A;transform:scale(1.08);}" +
      ".jl-pro-switch-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;}" +
      ".jl-pro-hist-item{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:10px 12px;display:flex;align-items:flex-start;justify-content:space-between;gap:10px;}" +
      ".jl-pro-lockbox{background:linear-gradient(135deg,#FFF5F6 0%,#F8FAFC 100%);border:1.5px solid #FECDD3;border-radius:16px;padding:18px;text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center;}" +
      ".jl-sec-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:12px;background:#F8FAFC;border:1px solid #E2E8F0;font-size:13px;font-weight:700;}" +
      "@media(max-width:640px){#jlProAdminWrap{padding:0 3% calc(108px + env(safe-area-inset-bottom));}#jlProAdminCard{padding:13px;border-radius:16px;}.jl-pro-row{grid-template-columns:1fr;}.jl-pro-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}";
    document.head.appendChild(st);
  }

  function trackVisit() {
    try {
      fetch(API_BASE + "/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitor_id: getVisitorId(),
          platform: detectPlatform(),
          is_logged_in: getCurrentPhone10() ? 1 : 0,
          user_phone10: getCurrentPhone10()
        }),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  // FIXED: Idempotent signature guard prevents infinite DOM mutation loop & app hang
  function renderTickerBar(ticker, force) {
    cachedTicker = ticker || null;
    var shell = document.getElementById("jlFixedTopShell");
    if (!shell) return;

    var home = document.getElementById("homeView");
    var leg = document.getElementById("legalPageView");
    var adm = document.getElementById("adminDashboardView");
    var onHome = true;
    if (home && home.style.display === "none") onHome = false;
    if (leg && leg.style.display === "block") onHome = false;
    if (adm && adm.style.display === "block") onHome = false;

    var eng = isEnglishMode();
    var text = eng
      ? (ticker && (ticker.text_en || ticker.text_ml)) || ""
      : (ticker && (ticker.text_ml || ticker.text_en)) || "";
    var active = Boolean(ticker && ticker.enabled && text && onHome);
    var bg = (ticker && ticker.bg_color) || "#D8125B";
    var fg = (ticker && ticker.text_color) || "#FFFFFF";
    var spd = Math.min(Math.max(Number(ticker && ticker.speed) || 24, 10), 60);
    var link = safeUrl(ticker && ticker.link);

    var sig = [active ? "1" : "0", eng ? "en" : "ml", text, bg, fg, spd, link].join("|");
    var existing = document.getElementById("jlTopTickerBar");

    if (!force && sig === lastTickerSig) {
      if ((active && existing) || (!active && !existing)) return;
    }

    lastTickerSig = sig;
    isSyncingDom = true;
    try {
      if (!active) {
        if (existing) existing.remove();
        if (typeof window.jlSyncFixedTopShell === "function") setTimeout(window.jlSyncFixedTopShell, 40);
        return;
      }

      if (!existing) {
        existing = document.createElement("div");
        existing.id = "jlTopTickerBar";
        var header = shell.querySelector("header.header");
        if (header && header.nextSibling) shell.insertBefore(existing, header.nextSibling);
        else shell.appendChild(existing);
      }

      existing.style.background = bg;
      existing.style.color = fg;
      existing.style.setProperty("--jl-tick-spd", spd + "s");
      existing.onclick = function () { if (link) window.open(link, "_blank", "noopener"); };

      var badgeTxt = eng ? "📢 UPDATE" : "📢 അറിയിപ്പ്";
      var itemHtml = '<span class="jl-ticker-item">' + esc(text) + "</span>";
      existing.innerHTML =
        '<span class="jl-ticker-badge">' + badgeTxt + "</span>" +
        '<div class="jl-ticker-viewport"><div class="jl-ticker-track">' +
          '<span class="jl-ticker-half">' + itemHtml + itemHtml + "</span>" +
          '<span class="jl-ticker-half" aria-hidden="true">' + itemHtml + itemHtml + "</span>" +
        "</div></div>";

      if (typeof window.jlSyncFixedTopShell === "function") setTimeout(window.jlSyncFixedTopShell, 40);
    } finally {
      setTimeout(function () { isSyncingDom = false; }, 60);
    }
  }

  function loadTicker() {
    fetch(API_BASE + "/api/ticker")
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.ok) renderTickerBar(d.ticker, true); })
      .catch(function () {});
  }

  function closeWishPopup(bcId) {
    var m = document.getElementById("jlWishPopupModal");
    if (m) m.classList.remove("show");
    if (bcId) { try { localStorage.setItem("jl_seen_wish_" + bcId, "1"); } catch (e) {} }
  }

  function showWishPopup(bc, retriesLeft) {
    if (!bc || !bc.id) return;
    if (document.querySelector(".modal.show")) {
      if ((retriesLeft || 0) > 0) {
        setTimeout(function () { showWishPopup(bc, retriesLeft - 1); }, 3500);
      }
      return;
    }
    var modal = document.getElementById("jlWishPopupModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "jlWishPopupModal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      document.body.appendChild(modal);
    }
    var link = safeUrl(bc.link);
    modal.onclick = function (ev) { if (ev.target === modal) closeWishPopup(bc.id); };
    modal.innerHTML =
      '<div class="jl-wish-card">' +
        '<div class="jl-wish-top"><div class="jl-wish-emoji">' + esc(bc.emoji || "🎉") + "</div><h3>" + esc(bc.title) + "</h3></div>" +
        '<div class="jl-wish-body"><p>' + esc(bc.body) + "</p>" +
          '<div class="jl-wish-btns">' +
            (link ? '<a class="jl-wish-btn-link" href="' + esc(link) + '" target="_blank" rel="noopener" onclick="window.JLPro.closeWish(\'' + esc(bc.id) + '\')">കൂടുതൽ കാണുക →</a>' : "") +
            '<button type="button" class="jl-wish-btn-ok" onclick="window.JLPro.closeWish(\'' + esc(bc.id) + '\')">നന്ദി · അടയ്ക്കുക</button>' +
          "</div></div></div>";
    modal.classList.add("show");
  }

  function checkWishesPopup() {
    fetch(API_BASE + "/api/broadcasts")
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !Array.isArray(d.broadcasts)) return;
        for (var i = 0; i < d.broadcasts.length; i++) {
          var bc = d.broadcasts[i];
          if (!bc || !Number(bc.show_popup)) continue;
          if (Date.now() - new Date(bc.created_at).getTime() > 7 * 86400000) continue;
          var seen = false;
          try { seen = localStorage.getItem("jl_seen_wish_" + bc.id) === "1"; } catch (e) {}
          if (!seen) { setTimeout(function () { showWishPopup(bc, 4); }, 1800); break; }
        }
      })
      .catch(function () {});
  }

  // FIXED: Never writes style unless visibility actually changed
  function syncAdminProCard() {
    var adm = document.getElementById("adminDashboardView");
    var wrap = document.getElementById("jlProAdminWrap");
    var isVisible = Boolean(adm && adm.style.display !== "none" && adm.offsetParent !== null);

    if (!adm) {
      if (wrap && wrap.style.display !== "none") {
        isSyncingDom = true;
        wrap.style.display = "none";
        setTimeout(function () { isSyncingDom = false; }, 40);
      }
      return;
    }

    if (!wrap) {
      isSyncingDom = true;
      wrap = document.createElement("section");
      wrap.id = "jlProAdminWrap";
      wrap.innerHTML = '<div id="jlProAdminCard"></div>';
      if (adm.nextSibling) adm.parentNode.insertBefore(wrap, adm.nextSibling);
      else adm.parentNode.appendChild(wrap);
      setTimeout(function () { isSyncingDom = false; }, 40);
    }

    var desired = isVisible ? "block" : "none";
    if (wrap.style.display !== desired) {
      isSyncingDom = true;
      wrap.style.display = desired;
      if (isVisible) renderAdminShell();
      setTimeout(function () { isSyncingDom = false; }, 60);
    }
  }

  function renderAdminShell() {
    var card = document.getElementById("jlProAdminCard");
    if (!card) return;

    if (!getAdminKey()) {
      card.innerHTML =
        '<div class="jl-pro-head"><h2>🔐 JoliLink Pro &amp; Security Controls</h2></div>' +
        '<div class="jl-pro-lockbox">' +
          '<div style="font-size:30px">🛡️</div>' +
          '<strong style="font-size:15px;color:#0F172A">Admin Security Key നൽകുക</strong>' +
          '<div style="font-size:12.5px;color:#475569;max-width:380px;line-height:1.5">Cloudflare Worker-ൽ നിങ്ങൾ സെറ്റ് ചെയ്ത <b>ADMIN_KEY</b> നൽകിയാൽ Daily Visits, Wishes Notification, Scrolling Text, Security Status എന്നിവ തുറക്കും.</div>' +
          '<div style="display:flex;gap:8px;width:min(360px,100%)">' +
            '<input id="jlAdminKeyInput" type="password" placeholder="Admin Secret Key..." onkeydown="if(event.key===\'Enter\')window.JLPro.unlock()" style="flex:1;min-width:0;padding:10px 12px;border-radius:11px;border:1.5px solid #CBD5E1;font-size:14px;font-weight:700">' +
            '<button type="button" id="jlAdminUnlockBtn" class="btn btn-seeker btn-sm" onclick="window.JLPro.unlock()">Unlock</button>' +
          "</div>" +
          '<div id="jlAdminLockErr" style="font-size:12px;color:#DC2626;font-weight:700;display:none"></div>' +
        "</div>";
      return;
    }

    card.innerHTML =
      '<div class="jl-pro-head">' +
        '<h2>⚡ JoliLink Pro Controls</h2>' +
        '<div style="display:flex;gap:6px">' +
          '<button type="button" class="btn btn-ghost btn-sm" onclick="window.JLPro.refreshTab()">🔄 Refresh</button>' +
          '<button type="button" class="btn btn-danger-soft btn-sm" onclick="window.JLPro.lock()">🔒 Lock</button>' +
        "</div>" +
      "</div>" +
      '<div class="jl-pro-tabs" role="tablist">' +
        '<button type="button" class="jl-pro-tab" data-ptab="visits" onclick="window.JLPro.setTab(\'visits\')">📊 Daily Visits</button>' +
        '<button type="button" class="jl-pro-tab" data-ptab="wishes" onclick="window.JLPro.setTab(\'wishes\')">🎉 Wishes</button>' +
        '<button type="button" class="jl-pro-tab" data-ptab="ticker" onclick="window.JLPro.setTab(\'ticker\')">📢 Scrolling Text</button>' +
        '<button type="button" class="jl-pro-tab" data-ptab="security" onclick="window.JLPro.setTab(\'security\')">🛡️ Security</button>' +
        '<button type="button" class="jl-pro-tab" data-ptab="tools" onclick="window.JLPro.setTab(\'tools\')">🧰 Tools</button>' +
      "</div>" +
      '<div id="jlProTabBody"></div>';

    setProTab(activeProTab);
  }

  function unlockAdmin() {
    var inp = document.getElementById("jlAdminKeyInput");
    var err = document.getElementById("jlAdminLockErr");
    var btn = document.getElementById("jlAdminUnlockBtn");
    var key = (inp && inp.value || "").trim();
    if (!key) {
      if (err) { err.textContent = "Admin Key നൽകുക."; err.style.display = "block"; }
      return;
    }
    btn.disabled = true; btn.textContent = "...";
    fetch(API_BASE + "/api/admin/verify", { method: "POST", headers: { "X-Admin-Key": key } })
      .then(function (r) { return r.json().then(function (d) { return { status: r.status, data: d }; }); })
      .then(function (res) {
        btn.disabled = false; btn.textContent = "Unlock";
        if (res.data && res.data.ok) {
          setAdminKey(key);
          showNotice("🔓 സുരക്ഷിതമായി Unlock ചെയ്തു!", "success");
          renderAdminShell();
        } else if (err) {
          err.textContent = (res.data && res.data.error) || "തെറ്റായ Admin Key!";
          err.style.display = "block";
        }
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = "Unlock";
        if (err) { err.textContent = "നെറ്റ്‌വർക്ക് എറർ."; err.style.display = "block"; }
      });
  }

  function lockAdmin() {
    setAdminKey("");
    renderAdminShell();
    showNotice("🔒 അഡ്മിൻ പാനൽ ലോക്ക് ചെയ്തു", "info");
  }

  function setProTab(tab) {
    activeProTab = tab || "visits";
    var btns = document.querySelectorAll("#jlProAdminCard .jl-pro-tab");
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("active", btns[i].getAttribute("data-ptab") === activeProTab);
    }
    if (activeProTab === "visits") renderVisitsTab();
    else if (activeProTab === "wishes") renderWishesTab();
    else if (activeProTab === "ticker") renderTickerTab();
    else if (activeProTab === "security") renderSecurityTab();
    else if (activeProTab === "tools") renderToolsTab();
  }

  function handleAuthFail(status, msg) {
    if (status === 401) {
      setAdminKey("");
      renderAdminShell();
      showNotice(msg || "Admin Key വീണ്ടും നൽകുക.", "error");
      return true;
    }
    return false;
  }

  function renderVisitsTab() {
    var box = document.getElementById("jlProTabBody");
    if (!box) return;
    box.innerHTML = '<div style="padding:18px;text-align:center;font-weight:700;color:#64748B">Daily Analytics ലോഡ് ചെയ്യുന്നു...</div>';

    fetch(API_BASE + "/api/admin/analytics", { headers: adminHeaders() })
      .then(function (r) { return r.json().then(function (d) { return { status: r.status, data: d }; }); })
      .then(function (res) {
        if (handleAuthFail(res.status, res.data && res.data.error)) return;
        var d = res.data;
        if (!d || !d.ok) {
          box.innerHTML = '<div style="color:#DC2626;font-weight:700">' + esc((d && d.error) || "ഡാറ്റ ലോഡ് ചെയ്യാൻ കഴിഞ്ഞില്ല.") + "</div>";
          return;
        }
        var t = d.today || {}, y = d.yesterday || {}, l7 = d.last7 || {}, l30 = d.last30 || {};
        var rowsHtml = (d.days || []).map(function (r) {
          return "<tr><td><strong>" + esc(r.visit_date) + "</strong>" + (r.visit_date === d.today_date ? ' <span class="jl-badge ok">ഇന്ന്</span>' : "") + "</td><td><strong>" + Number(r.total_unique || 0) + "</strong></td><td>🌐 " + Number(r.web_unique || 0) + "</td><td>📱 " + Number(r.app_unique || 0) + "</td><td>" + Number(r.total_views || 0) + "</td></tr>";
        }).join("");

        box.innerHTML =
          '<div class="jl-pro-grid">' +
            '<div class="jl-pro-kpi accent"><span>ഇന്ന് ആകെ സന്ദർശകർ (' + esc(d.today_date) + ")</span><strong>" + Number(t.total_unique || 0) + "</strong><small>Views: " + Number(t.total_views || 0) + " · ഇന്നലെ: " + Number(y.total_unique || 0) + "</small></div>" +
            '<div class="jl-pro-kpi blue"><span>🌐 Website Visitors (ഇന്ന്)</span><strong>' + Number(t.web_unique || 0) + "</strong><small>7 ദിവസം: " + Number(l7.web_unique || 0) + "</small></div>" +
            '<div class="jl-pro-kpi green"><span>📱 Android App (ഇന്ന്)</span><strong>' + Number(t.app_unique || 0) + "</strong><small>7 ദിവസം: " + Number(l7.app_unique || 0) + "</small></div>" +
            '<div class="jl-pro-kpi"><span>📅 കഴിഞ്ഞ 30 ദിവസം</span><strong>' + Number(l30.total_unique || 0) + "</strong><small>ആകെ Views: " + Number(l30.total_views || 0) + "</small></div>" +
          "</div>" +
          '<div class="jl-table-wrap"><table class="jl-table"><thead><tr><th>തീയതി</th><th>ആകെ പേർ</th><th>Website</th><th>App</th><th>Views</th></tr></thead><tbody>' +
            (rowsHtml || '<tr><td colspan="5" style="text-align:center;color:#64748B">ഇതുവരെ വിസിറ്റുകൾ രേഖപ്പെടുത്തിയിട്ടില്ല.</td></tr>') +
          "</tbody></table></div>";
      })
      .catch(function () { box.innerHTML = '<div style="color:#DC2626;font-weight:700">നെറ്റ്‌വർക്ക് എറർ.</div>'; });
  }

  function renderWishesTab() {
    var box = document.getElementById("jlProTabBody");
    if (!box) return;
    var presetBtns = WISH_PRESETS.map(function (p, idx) {
      return '<button type="button" class="jl-pro-chip" onclick="window.JLPro.applyPreset(' + idx + ')">' + esc(p.label) + "</button>";
    }).join("");
    var distOpts = '<option value="all">എല്ലാ രജിസ്റ്റർ ചെയ്തവർക്കും (All Users)</option>' +
      KERALA_DISTRICTS.map(function (d) { return '<option value="' + esc(d) + '">' + esc(d) + " ജില്ല മാത്രം</option>"; }).join("");

    box.innerHTML =
      '<div class="jl-pro-form">' +
        '<div><label style="display:block;font-size:12px;font-weight:800;color:#475569;margin-bottom:6px">റെഡിമെയ്ഡ് ആശംസകൾ (ഒറ്റ ക്ലിക്ക്):</label><div class="jl-pro-presets">' + presetBtns + "</div></div>" +
        '<div class="jl-pro-row"><div class="jl-pro-fg"><label for="jlWishTitle">തലക്കെട്ട് *</label><input id="jlWishTitle" type="text" maxlength="140" placeholder="ഉദാ: പുതുവത്സരാശംസകൾ!"></div><div class="jl-pro-fg"><label for="jlWishEmoji">ഇമോജി</label><input id="jlWishEmoji" type="text" maxlength="8" value="🎉"></div></div>' +
        '<div class="jl-pro-fg"><label for="jlWishBody">സന്ദേശം *</label><textarea id="jlWishBody" maxlength="600" placeholder="രജിസ്റ്റർ ചെയ്ത ഉപയോക്താക്കൾക്ക് അയക്കേണ്ട ആശംസയോ അറിയിപ്പോ എഴുതുക..."></textarea></div>' +
        '<div class="jl-pro-row"><div class="jl-pro-fg"><label for="jlWishTarget">ആർക്കൊക്കെ അയക്കണം?</label><select id="jlWishTarget">' + distOpts + '</select></div><div class="jl-pro-fg"><label for="jlWishLink">ലിങ്ക് (Optional)</label><input id="jlWishLink" type="url" placeholder="https://jolilink.com"></div></div>' +
        '<label class="jl-pro-switch-row" style="cursor:pointer"><span><strong style="font-size:13px;color:#0F172A">✨ Wishes Popup കാർഡ് കാണിക്കുക</strong><br><small style="color:#64748B;font-weight:600">ബെൽ നോട്ടിഫിക്കേഷന് പുറമെ ആപ്പ്/സൈറ്റ് തുറക്കുമ്പോൾ കാർഡ് കാണിക്കും</small></span><input type="checkbox" id="jlWishShowPopup" checked style="width:20px;height:20px;accent-color:#E61C64"></label>' +
        '<button type="button" id="jlWishSendBtn" class="btn btn-seeker" style="width:100%;padding:13px;font-size:14.5px" onclick="window.JLPro.sendWish()">🚀 Wishes നോട്ടിഫിക്കേഷൻ അയക്കുക</button>' +
        '<div style="margin-top:8px"><strong style="font-size:13px;color:#0F172A">അയച്ച ആശംസകൾ</strong><div id="jlWishHistory" style="display:flex;flex-direction:column;gap:8px;margin-top:8px">ലോഡ് ചെയ്യുന്നു...</div></div>' +
      "</div>";
    loadWishHistory();
  }

  function loadWishHistory() {
    var h = document.getElementById("jlWishHistory");
    if (!h) return;
    fetch(API_BASE + "/api/broadcasts")
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var list = (d && d.broadcasts) || [];
        if (!list.length) { h.innerHTML = '<div style="font-size:12.5px;color:#64748B;font-weight:700">ഇതുവരെ Wishes അയച്ചിട്ടില്ല.</div>'; return; }
        h.innerHTML = list.map(function (b) {
          return '<div class="jl-pro-hist-item"><div style="min-width:0;flex:1"><div style="font-size:13.5px;font-weight:900;color:#0F172A">' + esc(b.emoji || "🎉") + " " + esc(b.title) + '</div><div style="font-size:12px;color:#475569;margin-top:2px">' + esc(b.body) + '</div><div style="font-size:11px;color:#64748B;margin-top:4px;font-weight:700">അയച്ചത്: ' + Number(b.sent_count || 0) + " പേർ · " + esc(String(b.created_at || "").slice(0, 10)) + '</div></div><button type="button" class="btn btn-danger-soft btn-sm" onclick="window.JLPro.deleteWish(\'' + esc(b.id) + '\')">🗑️</button></div>';
        }).join("");
      })
      .catch(function () {});
  }

  function sendWish() {
    var titleEl = document.getElementById("jlWishTitle"), bodyEl = document.getElementById("jlWishBody");
    var btn = document.getElementById("jlWishSendBtn");
    var title = (titleEl && titleEl.value || "").trim(), body = (bodyEl && bodyEl.value || "").trim();
    if (!title || !body) { showNotice("തലക്കെട്ടും സന്ദേശവും നൽകുക!", "error"); return; }

    btn.disabled = true; btn.textContent = "അയക്കുന്നു...";
    fetch(API_BASE + "/api/admin/broadcast", {
      method: "POST",
      headers: adminHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        title: title,
        body: body,
        emoji: (document.getElementById("jlWishEmoji") && document.getElementById("jlWishEmoji").value || "🎉").trim(),
        target: (document.getElementById("jlWishTarget") && document.getElementById("jlWishTarget").value) || "all",
        link: (document.getElementById("jlWishLink") && document.getElementById("jlWishLink").value || "").trim(),
        show_popup: document.getElementById("jlWishShowPopup") ? document.getElementById("jlWishShowPopup").checked : true
      })
    })
      .then(function (r) { return r.json().then(function (d) { return { status: r.status, data: d }; }); })
      .then(function (res) {
        btn.disabled = false; btn.textContent = "🚀 Wishes നോട്ടിഫിക്കേഷൻ അയക്കുക";
        if (handleAuthFail(res.status, res.data && res.data.error)) return;
        if (res.data && res.data.ok) {
          showNotice("✅ " + Number(res.data.sent_count || 0) + " പേർക്ക് അയച്ചു!", "success");
          if (titleEl) titleEl.value = ""; if (bodyEl) bodyEl.value = "";
          loadWishHistory();
        } else {
          showNotice((res.data && res.data.error) || "അയക്കാൻ കഴിഞ്ഞില്ല!", "error");
        }
      })
      .catch(function () { btn.disabled = false; btn.textContent = "🚀 Wishes നോട്ടിഫിക്കേഷൻ അയക്കുക"; showNotice("നെറ്റ്‌വർക്ക് എറർ!", "error"); });
  }

  function deleteWish(id) {
    if (!id) return;
    fetch(API_BASE + "/api/admin/broadcast-delete", {
      method: "POST",
      headers: adminHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ id: id })
    })
      .then(function (r) { return r.json().then(function (d) { return { status: r.status, data: d }; }); })
      .then(function (res) {
        if (handleAuthFail(res.status, res.data && res.data.error)) return;
        if (res.data && res.data.ok) { showNotice("ഡിലീറ്റ് ചെയ്തു", "success"); loadWishHistory(); }
      })
      .catch(function () {});
  }

  function renderTickerTab() {
    var box = document.getElementById("jlProTabBody");
    if (!box) return;
    var tk = cachedTicker || { enabled: false, text_ml: "", text_en: "", bg_color: "#D8125B", text_color: "#FFFFFF", link: "", speed: 24 };
    var colors = ["#D8125B", "#15803D", "#1D4ED8", "#B45309", "#6B21A8", "#111827"];
    var swatches = colors.map(function (c) {
      return '<button type="button" class="jl-pro-swatch' + (tk.bg_color === c ? " active" : "") + '" style="background:' + c + '" data-bg="' + c + '" onclick="window.JLPro.pickColor(\'' + c + '\')"></button>';
    }).join("");

    box.innerHTML =
      '<div class="jl-pro-form">' +
        '<label class="jl-pro-switch-row" style="cursor:pointer"><span><strong style="font-size:13.5px;color:#0F172A">📢 ടോപ്പ് സ്ക്രോളിംഗ് ടെക്സ്റ്റ് ഓൺ ചെയ്യുക</strong><br><small style="color:#64748B;font-weight:600">എല്ലാ യൂസർമാർക്കും മുകളിൽ ലൈവായി കാണും</small></span><input type="checkbox" id="jlTickEnabled"' + (tk.enabled ? " checked" : "") + ' style="width:22px;height:22px;accent-color:#16A34A"></label>' +
        '<div class="jl-pro-fg"><label for="jlTickMl">മലയാളം ടെക്സ്റ്റ് *</label><input id="jlTickMl" type="text" maxlength="400" value="' + esc(tk.text_ml) + '" placeholder="ഉദാ: 🎉 എല്ലാവർക്കും പുതുവത്സരാശംസകൾ! പുതിയ ജോലി ഒഴിവുകൾ സൗജന്യമായി പോസ്റ്റ് ചെയ്യാം..."></div>' +
        '<div class="jl-pro-fg"><label for="jlTickEn">ഇംഗ്ലീഷ് ടെക്സ്റ്റ് (Optional)</label><input id="jlTickEn" type="text" maxlength="400" value="' + esc(tk.text_en) + '" placeholder="Optional English text"></div>' +
        '<div class="jl-pro-row"><div class="jl-pro-fg"><label>നിറം</label><div class="jl-pro-swatch-row">' + swatches + '<input type="hidden" id="jlTickBg" value="' + esc(tk.bg_color || "#D8125B") + '"></div></div><div class="jl-pro-fg"><label for="jlTickSpeed">വേഗത</label><select id="jlTickSpeed"><option value="34"' + (Number(tk.speed) >= 30 ? " selected" : "") + '>പതുക്കെ</option><option value="24"' + (Number(tk.speed) > 16 && Number(tk.speed) < 30 ? " selected" : "") + '>സാധാരണ</option><option value="14"' + (Number(tk.speed) <= 16 ? " selected" : "") + ">വേഗത്തിൽ</option></select></div></div>" +
        '<div class="jl-pro-fg"><label for="jlTickLink">ലിങ്ക് (Optional)</label><input id="jlTickLink" type="url" value="' + esc(tk.link) + '" placeholder="https://jolilink.com"></div>' +
        '<button type="button" id="jlTickSaveBtn" class="btn btn-employer" style="width:100%;padding:13px;font-size:14.5px" onclick="window.JLPro.saveTicker()">💾 സേവ് ചെയ്ത് ലൈവ് ആക്കുക</button>' +
      "</div>";
  }

  function pickColor(hex) {
    var inp = document.getElementById("jlTickBg");
    if (inp) inp.value = hex;
    var sw = document.querySelectorAll(".jl-pro-swatch");
    for (var i = 0; i < sw.length; i++) sw[i].classList.toggle("active", sw[i].getAttribute("data-bg") === hex);
  }

  function saveTicker() {
    var btn = document.getElementById("jlTickSaveBtn");
    var payload = {
      enabled: Boolean(document.getElementById("jlTickEnabled") && document.getElementById("jlTickEnabled").checked),
      text_ml: (document.getElementById("jlTickMl") && document.getElementById("jlTickMl").value || "").trim(),
      text_en: (document.getElementById("jlTickEn") && document.getElementById("jlTickEn").value || "").trim(),
      bg_color: (document.getElementById("jlTickBg") && document.getElementById("jlTickBg").value) || "#D8125B",
      text_color: "#FFFFFF",
      speed: Number((document.getElementById("jlTickSpeed") && document.getElementById("jlTickSpeed").value) || 24),
      link: (document.getElementById("jlTickLink") && document.getElementById("jlTickLink").value || "").trim()
    };
    if (payload.enabled && !payload.text_ml && !payload.text_en) { showNotice("ടെക്സ്റ്റ് എഴുതുക!", "error"); return; }

    btn.disabled = true; btn.textContent = "സേവ് ചെയ്യുന്നു...";
    fetch(API_BASE + "/api/admin/ticker", {
      method: "POST",
      headers: adminHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json().then(function (d) { return { status: r.status, data: d }; }); })
      .then(function (res) {
        btn.disabled = false; btn.textContent = "💾 സേവ് ചെയ്ത് ലൈവ് ആക്കുക";
        if (handleAuthFail(res.status, res.data && res.data.error)) return;
        if (res.data && res.data.ok) {
          renderTickerBar(res.data.ticker, true);
          showNotice(res.data.ticker.enabled ? "✅ സ്ക്രോളിംഗ് ടെക്സ്റ്റ് ലൈവായി!" : "ഓഫ് ചെയ്തു.", "success");
        } else {
          showNotice((res.data && res.data.error) || "സേവ് ചെയ്യാൻ കഴിഞ്ഞില്ല!", "error");
        }
      })
      .catch(function () { btn.disabled = false; btn.textContent = "💾 സേവ് ചെയ്ത് ലൈവ് ആക്കുക"; showNotice("നെറ്റ്‌വർക്ക് എറർ!", "error"); });
  }

  function renderSecurityTab() {
    var box = document.getElementById("jlProTabBody");
    if (!box) return;
    box.innerHTML = '<div style="padding:16px;text-align:center;color:#64748B;font-weight:700">Security Status പരിശോധിക്കുന്നു...</div>';

    fetch(API_BASE + "/api/health")
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var s = (d && d.security) || {};
        var badge = function (on) {
          return on ? '<span class="jl-badge ok">✅ ACTIVE</span>' : '<span class="jl-badge bad">⚠️ OFF</span>';
        };
        box.innerHTML =
          '<div class="jl-pro-form">' +
            '<div class="jl-sec-row"><span>🔐 Admin Secret Key Lock</span>' + badge(s.admin_locked) + "</div>" +
            '<div class="jl-sec-row"><span>🌐 Strict Origin Lock (jolilink.com only)</span>' + badge(s.origin_lock) + "</div>" +
            '<div class="jl-sec-row"><span>⚡ Anti-Spam &amp; Brute-Force Rate Limit</span>' + badge(s.rate_limit) + "</div>" +
            '<div class="jl-sec-row"><span>🛡️ Server-Side XSS Script Firewall</span>' + badge(s.xss_shield) + "</div>" +
            '<div class="jl-sec-row"><span>🚫 Bulk / Mass-Delete Protection</span>' + badge(s.bulk_delete_guard) + "</div>" +
          "</div>";
      })
      .catch(function () { box.innerHTML = '<div style="color:#DC2626;font-weight:700">പരിശോധിക്കാൻ കഴിഞ്ഞില്ല.</div>'; });
  }

  function renderToolsTab() {
    var box = document.getElementById("jlProTabBody");
    if (!box) return;
    box.innerHTML =
      '<div class="jl-pro-form">' +
        '<div class="jl-pro-kpi"><strong style="font-size:15px;margin-bottom:4px">📲 WhatsApp Daily Jobs Digest</strong><small style="margin-bottom:10px">പുതിയ 10 ജോലി ഒഴിവുകൾ വാട്ട്സ്ആപ്പ് ഗ്രൂപ്പിൽ ഷെയർ ചെയ്യാൻ ഒറ്റ ക്ലിക്കിൽ തയ്യാറാക്കാം.</small><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-employer btn-sm" onclick="window.JLPro.makeWaDigest()">✨ തയ്യാറാക്കുക</button><button type="button" class="btn btn-ghost btn-sm" onclick="window.JLPro.copyWaDigest()">📋 Copy</button></div><textarea id="jlWaDigestOut" readonly style="width:100%;min-height:105px;margin-top:10px;background:#FFFFFF;border:1px solid #CBD5E1;border-radius:10px;padding:10px;font-size:12.5px;font-family:inherit"></textarea></div>' +
        '<div class="jl-pro-kpi"><strong style="font-size:15px;margin-bottom:4px">📥 Excel / CSV ബാക്കപ്പ്</strong><small style="margin-bottom:10px">യൂസർമാരുടെയും പരസ്യങ്ങളുടെയും ബാക്കപ്പ് സുരക്ഷിതമായി ഡൗൺലോഡ് ചെയ്യാം.</small><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-seeker btn-sm" onclick="window.JLPro.exportCsv(\'users\')">👥 Users CSV</button><button type="button" class="btn btn-ghost btn-sm" onclick="window.JLPro.exportCsv(\'ads\')">📋 Ads CSV</button></div></div>' +
      "</div>";
  }

  function makeWaDigest() {
    var out = document.getElementById("jlWaDigestOut");
    if (out) out.value = "ലോഡ് ചെയ്യുന്നു...";
    fetch(API_BASE + "/api/query", {
      method: "POST",
      headers: adminHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ table: "ads", action: "select", filters: [{ col: "role", op: "eq", val: "employer" }], order: { col: "created_at", ascending: false }, limit: 10 })
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        var ads = (res && res.data) || [];
        if (!ads.length) { if (out) out.value = "പുതിയ ജോലി ഒഴിവുകളൊന്നും ഇല്ല."; return; }
        var lines = ["🔥 *കേരളത്തിലെ പുതിയ ജോലി ഒഴിവുകൾ — JoliLink.com* 🔥", ""];
        for (var i = 0; i < ads.length; i++) {
          var a = ads[i];
          lines.push((i + 1) + ". *" + (a.job || "Job") + "*");
          lines.push("   📍 " + (a.village ? a.village + ", " : "") + (a.district || "കേരളം"));
          lines.push("   💰 " + (a.salary || "ആകർഷകമായ ശമ്പളം"));
          lines.push("");
        }
        lines.push("👉 നേരിട്ട് ബന്ധപ്പെടാൻ: https://jolilink.com");
        if (out) out.value = lines.join("\n");
      })
      .catch(function () { if (out) out.value = "ലോഡ് ചെയ്യാൻ കഴിഞ്ഞില്ല."; });
  }

  function copyWaDigest() {
    var out = document.getElementById("jlWaDigestOut");
    if (!out || !out.value.trim()) { showNotice("ആദ്യം Digest തയ്യാറാക്കുക!", "info"); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(out.value).then(function () { showNotice("✅ കോപ്പി ചെയ്തു!", "success"); });
    } else { out.select(); document.execCommand("copy"); showNotice("✅ കോപ്പി ചെയ്തു!", "success"); }
  }

  function exportCsv(table) {
    showNotice("ബാക്കപ്പ് തയ്യാറാക്കുന്നു...", "info");
    fetch(API_BASE + "/api/query", {
      method: "POST",
      headers: adminHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ table: table, action: "select", order: { col: "created_at", ascending: false }, limit: 1000 })
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        var rows = (res && res.data) || [];
        if (!rows.length) { showNotice("ഡാറ്റ ഒന്നും ഇല്ല!", "info"); return; }
        var cols = table === "users"
          ? ["name", "phone", "district", "created_at"]
          : ["role", "job", "salary", "district", "village", "shift", "owner_name", "phone", "created_at"];
        var lines = [cols.join(",")];
        for (var i = 0; i < rows.length; i++) {
          lines.push(cols.map(function (c) { return '"' + String(rows[i][c] == null ? "" : rows[i][c]).replace(/"/g, '""') + '"'; }).join(","));
        }
        var blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url; a.download = "jolilink_" + table + "_" + new Date().toISOString().slice(0, 10) + ".csv";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
        showNotice("✅ CSV ഡൗൺലോഡ് ആയി!", "success");
      })
      .catch(function () { showNotice("ഡൗൺലോഡ് ചെയ്യാൻ കഴിഞ്ഞില്ല!", "error"); });
  }

  window.JLPro = {
    unlock: unlockAdmin,
    lock: lockAdmin,
    setTab: setProTab,
    refreshTab: function () { setProTab(activeProTab); },
    applyPreset: function (idx) {
      var p = WISH_PRESETS[idx];
      if (!p) return;
      var t = document.getElementById("jlWishTitle"), b = document.getElementById("jlWishBody"), e = document.getElementById("jlWishEmoji");
      if (t) t.value = p.title; if (b) b.value = p.body; if (e) e.value = p.emoji;
    },
    sendWish: sendWish,
    deleteWish: deleteWish,
    pickColor: pickColor,
    saveTicker: saveTicker,
    closeWish: closeWishPopup,
    makeWaDigest: makeWaDigest,
    copyWaDigest: copyWaDigest,
    exportCsv: exportCsv
  };

  function scheduleSync() {
    if (isSyncingDom) return;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      syncTimer = null;
      if (isSyncingDom) return;
      syncAdminProCard();
      if (cachedTicker) renderTickerBar(cachedTicker, false);
    }, 120);
  }

  function boot() {
    injectStyles();
    trackVisit();
    loadTicker();
    checkWishesPopup();
    syncAdminProCard();

    var langBtn = document.getElementById("headerLangBtn");
    if (langBtn) {
      langBtn.addEventListener("click", function () {
        setTimeout(function () { if (cachedTicker) renderTickerBar(cachedTicker, false); }, 150);
      });
    }

    // FIXED: Only watch #homeView, #legalPageView, #adminDashboardView style (NO subtree!) + direct children of #appShell
    if (typeof MutationObserver === "function") {
      var viewObs = new MutationObserver(scheduleSync);
      var watchTargets = ["homeView", "legalPageView", "adminDashboardView"];
      for (var i = 0; i < watchTargets.length; i++) {
        var el = document.getElementById(watchTargets[i]);
        if (el) viewObs.observe(el, { attributes: true, attributeFilter: ["style"] });
      }
      var shell = document.getElementById("appShell");
      if (shell) {
        var childObs = new MutationObserver(function () {
          var adm = document.getElementById("adminDashboardView");
          if (adm && !adm.__jlObsAttached) {
            adm.__jlObsAttached = true;
            viewObs.observe(adm, { attributes: true, attributeFilter: ["style"] });
          }
          scheduleSync();
        });
        childObs.observe(shell, { childList: true });
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
