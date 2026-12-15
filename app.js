/* ==========================================================================
   力学アトラス (Mechanics Atlas) — Main Application Logic
   - Theme switching (Light / Dark)
   - Reading progress bar, ScrollSpy, Mobile drawer
   - KaTeX mathematical rendering helper
   - Interactive Newton Model Tabs (Ch.2) & Inertia Table (Ch.8)
   - 24-Question Interactive Quiz with Weak-Point Review (Ch.10)
   - 40-Term Searchable Glossary & Cmd+K Global Search Modal
   - Boots 9 RK4 Physics Simulators & Real-Time Visitor Counter
   ========================================================================== */

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderMath(el) {
    if (!el || typeof window.renderMathInElement !== "function") return;
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false }
        ],
        throwOnError: false,
        strict: false
      });
    } catch (_) {
      // KaTeX script may still be loading
    }
  }

  /* ------------------------------------------------------------------------
     1. Theme Management
     ------------------------------------------------------------------------ */
  function initTheme() {
    const STORAGE_KEY = "mech_atlas_theme_v1";
    const btn = $("#theme-toggle-btn");
    const iconEl = $("#theme-toggle-icon");

    function applyTheme(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      if (iconEl) iconEl.textContent = theme === "dark" ? "☀" : "☾";
      if (btn) btn.setAttribute("aria-label", theme === "dark" ? "ライトテーマに切り替え" : "ダークテーマに切り替え");
    }

    let saved = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch (_) {}

    const initial =
      saved === "dark" || saved === "light"
        ? saved
        : window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    applyTheme(initial);

    if (btn) {
      btn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          window.localStorage.setItem(STORAGE_KEY, next);
        } catch (_) {}
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Navigation, ScrollSpy, Progress Bar & Mobile Drawer
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const progressEl = $("#reading-progress");
    const navLinks = $$(".main-nav .nav-link");
    const sections = navLinks
      .map((a) => {
        const id = a.getAttribute("href");
        return id && id.startsWith("#") ? $(id) : null;
      })
      .filter(Boolean);

    function onScroll() {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
      if (progressEl) progressEl.style.width = pct.toFixed(1) + "%";

      const scrollPos = window.scrollY + 130;
      let activeId = sections[0]?.id || "";
      for (const sec of sections) {
        if (sec.offsetTop <= scrollPos) activeId = sec.id;
      }
      navLinks.forEach((a) => {
        a.classList.toggle("is-active", a.getAttribute("href") === "#" + activeId);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Mobile drawer
    const menuBtn = $("#mobile-menu-btn");
    const drawer = $("#mobile-drawer");
    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        const open = !drawer.classList.contains("is-open");
        drawer.classList.toggle("is-open", open);
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      $$("a", drawer).forEach((link) => {
        link.addEventListener("click", () => {
          drawer.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Chapter 2: Interactive Newton Differential Equation Models
     ------------------------------------------------------------------------ */
  function initNewtonModels() {
    const tabBar = $("#newton-model-tabs");
    const panel = $("#newton-model-panel");
    const data = window.MECH_DATA && window.MECH_DATA.NEWTON_MODELS;
    if (!tabBar || !panel || !data) return;

    function renderModel(id) {
      const m = data.find((x) => x.id === id) || data[0];
      $$(".tab-btn", tabBar).forEach((b) => b.classList.toggle("is-active", b.dataset.modelId === m.id));
      panel.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap;">
          <span class="level-tag level-univ">${escapeHtml(m.level)}</span>
          <h3 style="margin:0;">${escapeHtml(m.title)}</h3>
        </div>
        <p>${m.summary}</p>
        <div class="formula-box">
          <span class="formula-label">${escapeHtml(m.formulaLabel)}</span>
          <div>${m.formula}</div>
        </div>
        <div class="formula-box is-warm">
          <span class="formula-label">${escapeHtml(m.secondaryLabel)}</span>
          <div>${m.secondaryFormula}</div>
        </div>
        <ul>
          ${m.points.map((pt) => `<li>${pt}</li>`).join("")}
        </ul>
      `;
      renderMath(panel);
    }

    tabBar.innerHTML = data
      .map(
        (m, idx) =>
          `<button type="button" class="tab-btn${idx === 0 ? " is-active" : ""}" data-model-id="${escapeHtml(m.id)}">${escapeHtml(m.label)}</button>`
      )
      .join("");

    $$(".tab-btn", tabBar).forEach((btn) => {
      btn.addEventListener("click", () => renderModel(btn.dataset.modelId));
    });

    renderModel(data[0].id);
  }

  /* ------------------------------------------------------------------------
     4. Chapter 8: Rigid Body Moment of Inertia Reference Table
     ------------------------------------------------------------------------ */
  function initInertiaTable() {
    const tbody = $("#inertia-table-body");
    const rows = window.MECH_DATA && window.MECH_DATA.INERTIA_TABLE;
    if (!tbody || !rows) return;

    tbody.innerHTML = rows
      .map(
        (r) => `
      <tr>
        <td><strong>${escapeHtml(r.shape)}</strong></td>
        <td>${escapeHtml(r.axis)}</td>
        <td>${r.formula}</td>
        <td class="mono">${r.factor}</td>
        <td>${r.note}</td>
      </tr>`
      )
      .join("");
    renderMath(tbody);
  }

  /* ------------------------------------------------------------------------
     5. Chapter 10: Interactive 24-Question Quiz Engine
     ------------------------------------------------------------------------ */
  function initQuiz() {
    const catBar = $("#quiz-cat-bar");
    const stage = $("#quiz-stage");
    const allQ = window.MECH_DATA && window.MECH_DATA.QUIZ_QUESTIONS;
    if (!catBar || !stage || !allQ) return;

    const cats = ["すべて", ...Array.from(new Set(allQ.map((q) => q.cat)))];
    let activeCat = "すべて";
    let pool = [...allQ];
    let idx = 0;
    let score = 0;
    let wrongIds = [];
    let answered = false;

    catBar.innerHTML = cats
      .map(
        (c) =>
          `<button type="button" class="preset-btn${c === "すべて" ? " is-active" : ""}" data-qcat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
      )
      .join("");

    function startQuiz(customPool) {
      pool = customPool || (activeCat === "すべて" ? [...allQ] : allQ.filter((q) => q.cat === activeCat));
      idx = 0;
      score = 0;
      wrongIds = [];
      answered = false;
      renderQuestion();
    }

    function renderQuestion() {
      const fill = $("#quiz-progress-fill");
      const counter = $("#quiz-counter-label");

      if (idx >= pool.length) {
        if (fill) fill.style.width = "100%";
        if (counter) counter.textContent = `完了 (${pool.length} / ${pool.length})`;
        const pct = Math.round((score / Math.max(1, pool.length)) * 100);
        const rank =
          pct >= 90
            ? "大学力学マスター級（院試・専門科目レベル！）"
            : pct >= 70
              ? "優秀な理工系水準（基礎〜応用が定着）"
              : pct >= 50
                ? "理解が進行中・あと一歩で完全定着！"
                : "シミュレーターを動かしながら復習してみよう";

        stage.innerHTML = `
          <div style="text-align:center; padding: 14px 0;">
            <p class="chapter-eyebrow" style="margin-bottom:6px;">QUIZ RESULT</p>
            <h3 style="margin:0 0 8px; font-size:1.5rem; font-family:var(--font-display);">
              ${score} / ${pool.length} 問正解（正答率 ${pct}%）
            </h3>
            <p style="margin:0 0 20px; color:var(--text-secondary);">判定：<strong>${rank}</strong></p>
            <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:10px;">
              <button type="button" class="btn btn-primary btn-sm" id="quiz-retry-btn">もう一度挑戦する</button>
              ${
                wrongIds.length > 0
                  ? `<button type="button" class="btn btn-secondary btn-sm" id="quiz-review-wrong-btn">間違えた ${wrongIds.length} 問だけ復習</button>`
                  : ""
              }
            </div>
          </div>
        `;
        $("#quiz-retry-btn")?.addEventListener("click", () => startQuiz());
        $("#quiz-review-wrong-btn")?.addEventListener("click", () => {
          const subset = allQ.filter((q) => wrongIds.includes(q.id));
          startQuiz(subset);
        });
        return;
      }

      const q = pool[idx];
      answered = false;
      if (fill) fill.style.width = `${(idx / pool.length) * 100}%`;
      if (counter) counter.textContent = `第 ${idx + 1} 問 / 全 ${pool.length} 問（現在 ${score} 正解）`;

      const keys = ["A", "B", "C", "D"];
      stage.innerHTML = `
        <div class="quiz-meta">
          <span class="quiz-badge">${escapeHtml(q.cat)}</span>
          <span class="quiz-badge">難易度：${escapeHtml(q.difficulty)}</span>
        </div>
        <h3 class="quiz-question">${q.question}</h3>
        <div class="quiz-options">
          ${q.options
            .map(
              (opt, i) => `
            <button type="button" class="quiz-option" data-opt="${i}">
              <span class="quiz-opt-key">${keys[i]}</span>
              <span>${opt}</span>
            </button>`
            )
            .join("")}
        </div>
        <div class="quiz-explanation" id="quiz-exp" hidden></div>
        <div class="quiz-actions">
          <span style="font-size:0.82rem; color:var(--text-muted);" id="quiz-hint">選択肢をクリックして回答してください</span>
          <button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn" hidden>
            ${idx + 1 < pool.length ? "次の問題へ →" : "結果を見る →"}
          </button>
        </div>
      `;

      renderMath(stage);

      $$(".quiz-option", stage).forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const chosen = parseInt(btn.dataset.opt, 10);
          const isCorrect = chosen === q.answer;
          if (isCorrect) score++;
          else wrongIds.push(q.id);

          $$(".quiz-option", stage).forEach((b) => {
            const oi = parseInt(b.dataset.opt, 10);
            b.disabled = true;
            if (oi === q.answer) b.classList.add("is-correct");
            else if (oi === chosen) b.classList.add("is-wrong");
          });

          const expEl = $("#quiz-exp", stage);
          if (expEl) {
            expEl.hidden = false;
            expEl.innerHTML = `<strong>${isCorrect ? "正解！" : "惜しい！正解は " + keys[q.answer]}</strong> — ${q.explanation}`;
            renderMath(expEl);
          }
          const hintEl = $("#quiz-hint", stage);
          if (hintEl) hintEl.textContent = isCorrect ? "解説を確認して次へ進みましょう" : "導出のポイントを押さえておきましょう";
          const nextBtn = $("#quiz-next-btn", stage);
          if (nextBtn) nextBtn.hidden = false;
          if (counter) counter.textContent = `第 ${idx + 1} 問 / 全 ${pool.length} 問（現在 ${score} 正解）`;
        });
      });

      $("#quiz-next-btn", stage)?.addEventListener("click", () => {
        idx++;
        renderQuestion();
      });
    }

    $$("[data-qcat]", catBar).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.qcat;
        $$("[data-qcat]", catBar).forEach((b) => b.classList.toggle("is-active", b === btn));
        startQuiz();
      });
    });

    startQuiz();
  }

  /* ------------------------------------------------------------------------
     6. Chapter 10: Searchable 40-Term Glossary
     ------------------------------------------------------------------------ */
  function initGlossary() {
    const input = $("#glossary-search-input");
    const catBar = $("#glossary-cat-bar");
    const grid = $("#glossary-grid");
    const countLabel = $("#glossary-count-label");
    const items = window.MECH_DATA && window.MECH_DATA.GLOSSARY_ITEMS;
    if (!grid || !items) return;

    const cats = ["すべて", ...Array.from(new Set(items.map((x) => x.cat)))];
    let activeCat = "すべて";
    let query = "";

    if (catBar) {
      catBar.innerHTML = cats
        .map(
          (c) =>
            `<button type="button" class="preset-btn${c === "すべて" ? " is-active" : ""}" data-gcat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
        )
        .join("");

      $$("[data-gcat]", catBar).forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCat = btn.dataset.gcat;
          $$("[data-gcat]", catBar).forEach((b) => b.classList.toggle("is-active", b === btn));
          render();
        });
      });
    }

    function render() {
      const q = query.trim().toLowerCase();
      const filtered = items.filter((it) => {
        const catOk = activeCat === "すべて" || it.cat === activeCat;
        if (!catOk) return false;
        if (!q) return true;
        return (
          it.term.toLowerCase().includes(q) ||
          it.en.toLowerCase().includes(q) ||
          it.desc.toLowerCase().includes(q) ||
          it.cat.toLowerCase().includes(q)
        );
      });

      if (countLabel) countLabel.textContent = `${filtered.length} 語を表示中（全 ${items.length} 語）`;

      if (filtered.length === 0) {
        grid.innerHTML = `<p style="color:var(--text-muted); grid-column:1/-1;">該当する用語が見つかりませんでした。検索語を変えてお試しください。</p>`;
        return;
      }

      grid.innerHTML = filtered
        .map(
          (it) => `
        <article class="glossary-item">
          <div class="glossary-item-head">
            <div>
              <h4 class="glossary-term">${escapeHtml(it.term)}</h4>
              <span class="glossary-en">${escapeHtml(it.en)}</span>
            </div>
            <span class="glossary-cat">${escapeHtml(it.cat)}</span>
          </div>
          <div class="glossary-formula">${it.formula}</div>
          <p class="glossary-desc">${it.desc}</p>
        </article>`
        )
        .join("");

      renderMath(grid);
    }

    if (input) {
      input.addEventListener("input", () => {
        query = input.value;
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     7. Global Search Modal (Ctrl+K / Cmd+K / /)
     ------------------------------------------------------------------------ */
  function initGlobalSearch() {
    const openBtn = $("#open-search-btn");
    const backdrop = $("#search-modal-backdrop");
    const input = $("#global-search-input");
    const results = $("#global-search-results");
    const closeBtn = $("#close-search-btn");
    if (!backdrop || !input || !results) return;

    const sections = (window.MECH_DATA && window.MECH_DATA.SEARCH_SECTIONS) || [];
    const glossary = (window.MECH_DATA && window.MECH_DATA.GLOSSARY_ITEMS) || [];
    const videos = (window.MECH_DATA && window.MECH_DATA.VIDEO_LESSONS) || [];

    function open() {
      backdrop.hidden = false;
      input.value = "";
      renderResults("");
      window.setTimeout(() => input.focus(), 20);
    }

    function close() {
      backdrop.hidden = true;
    }

    function renderResults(raw) {
      const q = raw.trim().toLowerCase();
      const matchedSec = sections.filter(
        (s) => !q || s.label.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q) || s.kind.toLowerCase().includes(q)
      );
      const matchedVids = q
        ? videos
            .filter(
              (v) =>
                v.title.toLowerCase().includes(q) ||
                v.desc.toLowerCase().includes(q) ||
                v.chapterLabel.toLowerCase().includes(q) ||
                v.slug.toLowerCase().includes(q) ||
                "動画".includes(q)
            )
            .slice(0, 8)
            .map((v) => ({
              id: v.chapterId,
              label: `動画 ${v.num}：${v.title}`,
              kind: `解説動画 · ${v.chapterLabel}`,
              desc: v.desc,
              videoSlug: v.slug
            }))
        : [];
      const matchedGloss = q
        ? glossary
            .filter((g) => g.term.toLowerCase().includes(q) || g.en.toLowerCase().includes(q) || g.desc.toLowerCase().includes(q))
            .slice(0, 8)
            .map((g) => ({
              id: "glossary",
              label: `${g.term} (${g.en})`,
              kind: `用語辞典 · ${g.cat}`,
              desc: g.desc,
              glossaryQuery: g.term
            }))
        : [];

      const combined = [...matchedVids, ...matchedSec.slice(0, 8), ...matchedGloss];
      if (!combined.length) {
        results.innerHTML = `<p style="padding:16px;color:var(--text-muted);font-size:0.88rem;">一致する項目がありません。</p>`;
        return;
      }

      results.innerHTML = combined
        .map(
          (item) => `
        <a class="search-result-item" href="#${escapeHtml(item.id)}" ${item.glossaryQuery ? `data-gq="${escapeHtml(item.glossaryQuery)}"` : ""} ${item.videoSlug ? `data-vslug="${escapeHtml(item.videoSlug)}"` : ""}>
          <span class="search-result-meta">${escapeHtml(item.kind)}</span>
          <strong>${escapeHtml(item.label)}</strong>
          <span class="search-result-desc">${escapeHtml(item.desc)}</span>
        </a>`
        )
        .join("");

      $$(".search-result-item", results).forEach((link) => {
        link.addEventListener("click", (e) => {
          const vs = link.dataset.vslug;
          if (vs && typeof window.openMechVideoTheater === "function") {
            e.preventDefault();
            close();
            window.openMechVideoTheater(vs);
            return;
          }
          const gq = link.dataset.gq;
          if (gq) {
            const gInput = $("#glossary-search-input");
            if (gInput) {
              gInput.value = gq;
              gInput.dispatchEvent(new Event("input"));
            }
          }
          close();
        });
      });
    }

    if (openBtn) openBtn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });
    input.addEventListener("input", () => renderResults(input.value));

    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (backdrop.hidden) open();
        else close();
      } else if (e.key === "/" && backdrop.hidden && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) {
        e.preventDefault();
        open();
      } else if (e.key === "Escape" && !backdrop.hidden) {
        close();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Chapter Physics Videos (30 HD Videos) & Theater Playlist Modal
     ------------------------------------------------------------------------ */
  function initVideos() {
    const lessons = (window.MECH_DATA && window.MECH_DATA.VIDEO_LESSONS) || [];
    if (!lessons.length) return;

    function pauseOtherVideos(exceptEl) {
      $$("video").forEach((v) => {
        if (v !== exceptEl && !v.paused) {
          v.pause();
        }
      });
    }

    // --- A. Hydrate Inline Chapter Video Sections ---
    const mounts = $$("[data-video-chapter]");
    mounts.forEach((mount) => {
      const chId = mount.dataset.videoChapter;
      const list = lessons.filter((v) => v.chapterId === chId);
      if (!list.length) return;

      const isHero = chId === "hero";
      const gridClass = list.length === 1 ? "video-grid cols-1" : list.length === 2 || list.length === 4 ? "video-grid cols-2" : "video-grid";

      const headHtml = isHero
        ? `
          <div class="video-strip-head">
            <div>
              <span class="video-strip-eyebrow">FEATURED VIDEO · 解説動画 01 / 全 30 本</span>
              <h2 class="video-strip-title">動画でつかむ力学の全体像（各章に全30本の解説動画を収録）</h2>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-open-theater="01-newtons-cannon">全30本シアターで連続再生 🎬</button>
          </div>`
        : `
          <div class="video-strip-head">
            <div>
              <span class="video-strip-eyebrow">CHAPTER VIDEOS · 解説動画（${list.length}本）</span>
              <h3 class="video-strip-title">この章のアニメーション解説動画</h3>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-open-theater="${escapeHtml(list[0].slug)}">大画面シアターで連続再生 ⤢</button>
          </div>`;

      const cardsHtml = list
        .map((v) => {
          const idx = lessons.findIndex((x) => x.slug === v.slug);
          const nextLesson = lessons[(idx + 1) % lessons.length];
          return `
          <article class="video-card${isHero ? " is-hero-feature" : ""}" id="video-${escapeHtml(v.slug)}">
            <div>
              <div class="video-player-wrap">
                <video
                  preload="none"
                  playsinline
                  poster="./videos/posters/${escapeHtml(v.slug)}.jpg"
                  src="./videos/${escapeHtml(v.slug)}.mp4"
                  aria-label="${escapeHtml(v.title)}"
                ></video>
                <span class="video-num-badge">VIDEO ${escapeHtml(v.num)}</span>
                <span class="video-dur-badge">${escapeHtml(v.duration)}</span>
                <button type="button" class="video-play-cover" aria-label="動画 ${escapeHtml(v.num)} を再生：${escapeHtml(v.title)}">
                  <span class="video-play-circle" aria-hidden="true">▶</span>
                </button>
              </div>
              <div class="video-ended-bar" hidden>
                <a class="video-ended-ad" href="https://hisator-notebook.com/" target="_blank" rel="sponsored noopener noreferrer">
                  <img src="./assets/hisator-logo.png" width="22" height="22" alt="HisatorNotebook" decoding="async" />
                  <span>HisatorNotebook 公式サイト ↗</span>
                </a>
                <div class="video-ended-actions">
                  <button type="button" class="video-ended-btn" data-v-replay>もう一度</button>
                  <button type="button" class="video-ended-btn" data-open-theater="${escapeHtml(nextLesson.slug)}">次へ →</button>
                </div>
              </div>
            </div>
            <div class="video-card-body">
              <div class="video-card-meta">
                <span class="mono">VIDEO ${escapeHtml(v.num)} / 30</span>
                <span>${escapeHtml(v.chapterLabel)}</span>
              </div>
              <h4 class="video-card-title">${escapeHtml(v.title)}</h4>
              <div class="video-card-formula">${v.formula}</div>
              <p class="video-card-desc">${v.desc}</p>
              <div class="video-card-foot">
                <span style="font-size:0.74rem;color:var(--text-muted);">720p HD · 末尾PR付き</span>
                <button type="button" class="video-theater-trigger" data-open-theater="${escapeHtml(v.slug)}">シアター再生 ⤢</button>
              </div>
            </div>
          </article>`;
        })
        .join("");

      mount.innerHTML = `${headHtml}<div class="${gridClass}">${cardsHtml}</div>`;
      renderMath(mount);

      // Bind inline video playback & ended-bar state
      $$(".video-card", mount).forEach((card) => {
        const wrap = $(".video-player-wrap", card);
        const video = $("video", card);
        const cover = $(".video-play-cover", card);
        const endedBar = $(".video-ended-bar", card);
        const replayBtn = $("[data-v-replay]", card);
        if (!video || !wrap) return;

        if (cover) {
          cover.addEventListener("click", () => {
            video.controls = true;
            wrap.classList.add("is-playing");
            if (endedBar) endedBar.hidden = true;
            pauseOtherVideos(video);
            video.play().catch(() => {});
          });
        }
        video.addEventListener("play", () => {
          video.controls = true;
          wrap.classList.add("is-playing");
          if (endedBar) endedBar.hidden = true;
          pauseOtherVideos(video);
        });
        video.addEventListener("ended", () => {
          if (endedBar) endedBar.hidden = false;
        });
        if (replayBtn) {
          replayBtn.addEventListener("click", () => {
            if (endedBar) endedBar.hidden = true;
            video.currentTime = 0;
            pauseOtherVideos(video);
            video.play().catch(() => {});
          });
        }
      });
    });

    // --- B. Theater Playlist Modal (All 30 Videos) ---
    const backdrop = $("#theater-modal-backdrop");
    const tVideo = $("#theater-video");
    const tHeadTitle = $("#theater-head-title");
    const tTitle = $("#theater-video-title");
    const tFormula = $("#theater-video-formula");
    const tDesc = $("#theater-video-desc");
    const tCounter = $("#theater-counter");
    const tEndedBar = $("#theater-ended-bar");
    const tFilterBar = $("#theater-filter-bar");
    const tList = $("#theater-list");
    const tPrev = $("#theater-prev-btn");
    const tNext = $("#theater-next-btn");
    const tAutoNext = $("#theater-autonext");
    const tClose = $("#close-theater-btn");
    const tReplay = $("#theater-replay-btn");
    const tEndedNext = $("#theater-ended-next-btn");

    if (!backdrop || !tVideo || !tList) return;

    const chapterTabs = ["すべて", ...Array.from(new Set(lessons.map((v) => v.chapterLabel)))];
    let activeFilter = "すべて";
    let currentIdx = 0;

    function renderFilterBar() {
      if (!tFilterBar) return;
      tFilterBar.innerHTML = chapterTabs
        .map(
          (ch) =>
            `<button type="button" class="theater-filter-btn${ch === activeFilter ? " is-active" : ""}" data-tfilter="${escapeHtml(ch)}">${escapeHtml(ch)}</button>`
        )
        .join("");
      $$("[data-tfilter]", tFilterBar).forEach((btn) => {
        btn.addEventListener("click", () => {
          activeFilter = btn.dataset.tfilter;
          renderFilterBar();
          renderPlaylist();
        });
      });
    }

    function renderPlaylist() {
      const filtered = activeFilter === "すべて" ? lessons : lessons.filter((v) => v.chapterLabel === activeFilter);
      tList.innerHTML = filtered
        .map((v) => {
          const isCur = lessons[currentIdx] && lessons[currentIdx].slug === v.slug;
          return `
            <button type="button" class="theater-item${isCur ? " is-active" : ""}" data-tslug="${escapeHtml(v.slug)}">
              <img src="./videos/posters/${escapeHtml(v.slug)}.jpg" alt="" loading="lazy" decoding="async" />
              <div>
                <span class="theater-item-meta">VIDEO ${escapeHtml(v.num)} · ${escapeHtml(v.chapterLabel)}</span>
                <span class="theater-item-title">${escapeHtml(v.title)}</span>
              </div>
            </button>`;
        })
        .join("");

      $$("[data-tslug]", tList).forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = lessons.findIndex((x) => x.slug === btn.dataset.tslug);
          if (idx >= 0) loadVideo(idx, true);
        });
      });
    }

    function loadVideo(idx, autoplay) {
      currentIdx = (idx + lessons.length) % lessons.length;
      const v = lessons[currentIdx];
      if (!v) return;
      pauseOtherVideos(tVideo);
      if (tEndedBar) tEndedBar.hidden = true;
      tVideo.poster = `./videos/posters/${v.slug}.jpg`;
      tVideo.src = `./videos/${v.slug}.mp4`;
      tVideo.load();
      if (autoplay) {
        tVideo.play().catch(() => {});
      }
      if (tHeadTitle) tHeadTitle.textContent = `力学解説動画シアター（${v.num} / ${lessons.length}）`;
      if (tCounter) tCounter.textContent = `VIDEO ${v.num} / ${lessons.length} · ${v.chapterLabel}`;
      if (tTitle) tTitle.textContent = v.title;
      if (tFormula) {
        tFormula.innerHTML = v.formula;
        renderMath(tFormula);
      }
      if (tDesc) {
        tDesc.innerHTML = v.desc;
        renderMath(tDesc);
      }
      renderPlaylist();
      const activeItem = $(".theater-item.is-active", tList);
      if (activeItem) activeItem.scrollIntoView({ block: "nearest" });
    }

    function openTheater(slug) {
      const idx = slug ? lessons.findIndex((x) => x.slug === slug) : 0;
      activeFilter = "すべて";
      renderFilterBar();
      backdrop.hidden = false;
      document.body.style.overflow = "hidden";
      loadVideo(idx >= 0 ? idx : 0, true);
    }

    function closeTheater() {
      tVideo.pause();
      backdrop.hidden = true;
      document.body.style.overflow = "";
    }

    window.openMechVideoTheater = openTheater;

    // Delegate all [data-open-theater] triggers across the page
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open-theater]");
      if (!btn) return;
      openTheater(btn.dataset.openTheater || lessons[0].slug);
    });

    if (tClose) tClose.addEventListener("click", closeTheater);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeTheater();
    });
    if (tPrev) tPrev.addEventListener("click", () => loadVideo(currentIdx - 1, true));
    if (tNext) tNext.addEventListener("click", () => loadVideo(currentIdx + 1, true));
    if (tReplay) {
      tReplay.addEventListener("click", () => {
        if (tEndedBar) tEndedBar.hidden = true;
        tVideo.currentTime = 0;
        tVideo.play().catch(() => {});
      });
    }
    if (tEndedNext) tEndedNext.addEventListener("click", () => loadVideo(currentIdx + 1, true));

    tVideo.addEventListener("play", () => {
      if (tEndedBar) tEndedBar.hidden = true;
      pauseOtherVideos(tVideo);
    });
    tVideo.addEventListener("ended", () => {
      if (tAutoNext && tAutoNext.checked) {
        window.setTimeout(() => {
          if (!backdrop.hidden && tVideo.ended) loadVideo(currentIdx + 1, true);
        }, 650);
      } else if (tEndedBar) {
        tEndedBar.hidden = false;
      }
    });

    window.addEventListener("keydown", (e) => {
      if (backdrop.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
      // 検索モーダルが手前にある間はそちらに任せる (Esc で検索だけ閉じる)
      const sm = document.getElementById("search-modal-backdrop");
      if (sm && !sm.hidden) return;
      if (e.key === "Escape") { closeTheater(); return; }
      // 入力欄や動画にフォーカスがある時は矢印キーを横取りしない (動画のシークを優先)
      if (e.target.closest && e.target.closest("input,textarea,select,video")) return;
      if (e.key === "ArrowRight") loadVideo(currentIdx + 1, true);
      else if (e.key === "ArrowLeft") loadVideo(currentIdx - 1, true);
    }, true); // capture: 検索モーダル側の Esc 処理より先に「検索が開いているか」を見る
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNavigation();
    initNewtonModels();
    initInertiaTable();
    initQuiz();
    initGlossary();
    initGlobalSearch();
    initVideos();

    if (window.MECH_SIMS && typeof window.MECH_SIMS.initAll === "function") {
      window.MECH_SIMS.initAll();
    }
    if (typeof window.initMechVisitorCounter === "function") {
      window.initMechVisitorCounter();
    }
    renderMath(document.body);
  });

  window.addEventListener("load", () => {
    renderMath(document.body);
  });
})();
