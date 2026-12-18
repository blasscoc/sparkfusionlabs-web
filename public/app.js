(() => {
  "use strict";

  /* ==================== 1. TAB / VIEW ROUTER (OVERVIEW vs CATALOG) ==================== */
  const viewHome = document.getElementById("view-home");
  const viewCatalog = document.getElementById("view-catalog");
  const navTabs = document.querySelectorAll(".nav-tab[data-view-link]");

  function setView(viewName, scrollTarget) {
    const isCat = viewName === "catalog";
    if (viewHome) viewHome.hidden = isCat;
    if (viewCatalog) viewCatalog.hidden = !isCat;

    navTabs.forEach((t) => {
      t.classList.toggle("is-active", t.dataset.viewLink === (isCat ? "catalog" : "home"));
    });

    if (isCat) {
      if (window.location.hash !== "#catalog") {
        history.replaceState(null, "", "#catalog");
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      if (scrollTarget) {
        history.replaceState(null, "", scrollTarget);
        const dest = document.querySelector(scrollTarget);
        if (dest) dest.scrollIntoView({ behavior: "smooth" });
      } else {
        if (window.location.hash === "#catalog") {
          history.replaceState(null, "", "#home");
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }

  document.querySelectorAll("[data-view-link]").forEach((elLink) => {
    elLink.addEventListener("click", (ev) => {
      ev.preventDefault();
      setView(elLink.dataset.viewLink);
    });
  });

  document.querySelectorAll("[data-home-anchor]").forEach((elAnchor) => {
    elAnchor.addEventListener("click", (ev) => {
      ev.preventDefault();
      setView("home", elAnchor.dataset.homeAnchor);
    });
  });

  if (window.location.hash === "#catalog") {
    setView("catalog");
  }

  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#catalog") {
      setView("catalog");
    } else if (viewCatalog && !viewCatalog.hidden) {
      setView("home", window.location.hash || null);
    }
  });

  /* ==================== 2. AMBIENT HERO AUTO-MIX PLAYLIST & SWITCHER ==================== */
  const heroVideo = document.getElementById("hero-video");
  const heroSrc = document.getElementById("hero-video-src");
  const loopBtns = Array.from(document.querySelectorAll(".switch-btn[data-video]"));
  const autoMixBtn = document.getElementById("automix-btn");

  let autoMix = true;
  let currentLoopIdx = 0;

  function playHeroLoop(idx, fade = true) {
    const btn = loopBtns[idx];
    if (!btn || !heroVideo || !heroSrc) return;
    currentLoopIdx = idx;

    loopBtns.forEach((b, i) => b.classList.toggle("is-active", i === idx));

    const nextVideo = btn.dataset.video;
    const nextPoster = btn.dataset.poster;

    const doSwap = () => {
      heroVideo.loop = !autoMix;
      if (nextPoster) heroVideo.poster = nextPoster;
      heroSrc.src = nextVideo;
      heroVideo.load();
      const finishFade = () => heroVideo.classList.remove("is-fading");
      heroVideo.addEventListener("canplay", finishFade, { once: true });
      heroVideo.play().then(finishFade).catch(finishFade);
    };

    if (fade) {
      heroVideo.classList.add("is-fading");
      window.setTimeout(doSwap, 260);
    } else {
      doSwap();
    }
  }

  if (heroVideo) {
    heroVideo.loop = false;
    heroVideo.addEventListener("ended", () => {
      if (autoMix && loopBtns.length > 1) {
        const nextIdx = (currentLoopIdx + 1) % loopBtns.length;
        playHeroLoop(nextIdx, true);
      }
    });
  }

  loopBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      // Manual selection pins that loop until user re-enables AUTO-MIX
      autoMix = false;
      if (autoMixBtn) {
        autoMixBtn.classList.remove("is-active");
        autoMixBtn.setAttribute("aria-pressed", "false");
      }
      playHeroLoop(idx, true);
    });
  });

  if (autoMixBtn) {
    autoMixBtn.addEventListener("click", () => {
      autoMix = !autoMix;
      autoMixBtn.classList.toggle("is-active", autoMix);
      autoMixBtn.setAttribute("aria-pressed", String(autoMix));
      if (heroVideo) heroVideo.loop = !autoMix;
    });
  }

  /* ==================== 3. SCROLLYTELLING 3D FIELD SHOWCASE ==================== */
  const scrollySteps = Array.from(document.querySelectorAll(".scrolly-step"));
  const stageVideo = document.getElementById("stage-video");
  const stageVideoSrc = document.getElementById("stage-video-src");
  const stageImg = document.getElementById("stage-img");
  const stageLabel = document.getElementById("stage-label");
  const stageExpand = document.getElementById("stage-expand");
  const stageEl = document.getElementById("scrolly-stage");
  const progDots = Array.from(document.querySelectorAll(".prog-dot"));

  let activeStepIdx = 0;

  function activateStep(idx) {
    const step = scrollySteps[idx];
    if (!step) return;
    activeStepIdx = idx;

    scrollySteps.forEach((s, i) => s.classList.toggle("is-active", i === idx));
    progDots.forEach((d, i) => d.classList.toggle("is-active", i === idx));

    if (stageLabel) stageLabel.textContent = step.dataset.label || "";
    if (stageExpand) {
      stageExpand.textContent = step.dataset.expandLabel || "CLICK TO EXPAND 4K";
    }

    const kind = step.dataset.kind;
    const src = step.dataset.src || "";
    const poster = step.dataset.poster || "";

    if (kind === "video" && stageVideo && stageVideoSrc && stageImg) {
      stageImg.classList.remove("is-shown");
      if (stageVideoSrc.getAttribute("src") !== src) {
        stageVideo.poster = poster;
        stageVideoSrc.setAttribute("src", src);
        stageVideo.load();
      }
      stageVideo.classList.add("is-shown");
      stageVideo.play().catch(() => {});
    } else if (stageImg && stageVideo) {
      stageVideo.classList.remove("is-shown");
      stageVideo.pause();
      if (stageImg.getAttribute("src") !== src) {
        stageImg.setAttribute("src", src);
      }
      stageImg.alt = step.dataset.caption || "Measured Lattice QCD visualization";
      stageImg.classList.add("is-shown");
    }
  }

  if ("IntersectionObserver" in window && scrollySteps.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.dataset.step);
            if (!Number.isNaN(idx) && idx !== activeStepIdx) {
              activateStep(idx);
            }
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
    );
    scrollySteps.forEach((step) => observer.observe(step));
  }

  scrollySteps.forEach((step, idx) => {
    step.addEventListener("click", () => activateStep(idx));
  });

  progDots.forEach((dot) => {
    dot.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const idx = Number(dot.dataset.jump);
      if (!Number.isNaN(idx) && scrollySteps[idx]) {
        activateStep(idx);
        scrollySteps[idx].scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  });

  /* Lightbox Trigger from Sticky Stage (supports 4K images & 1080p HUD cinema videos!) */
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbVid = document.getElementById("lightbox-video");
  const lbCap = document.getElementById("lightbox-caption");
  const lbClose = document.getElementById("lightbox-close");

  function closeLightbox() {
    if (lbVid) {
      lbVid.pause();
      lbVid.removeAttribute("src");
      lbVid.load();
      lbVid.hidden = true;
    }
    if (lightbox && lightbox.open) lightbox.close();
  }

  function openActiveLightbox() {
    const step = scrollySteps[activeStepIdx];
    if (!step || !lightbox) return;
    const fullVid = step.dataset.fullVideo || "";
    const fullImg = step.dataset.full || step.dataset.src || "";
    const cap = step.dataset.caption || "";

    if (fullVid && lbVid && lbImg) {
      lbImg.hidden = true;
      lbVid.hidden = false;
      lbVid.poster = step.dataset.poster || "";
      lbVid.src = fullVid;
      lbVid.load();
      lbVid.play().catch(() => {});
    } else if (fullImg && lbImg) {
      if (lbVid) {
        lbVid.pause();
        lbVid.hidden = true;
      }
      lbImg.hidden = false;
      lbImg.src = fullImg;
      lbImg.alt = cap;
    } else {
      return;
    }
    if (lbCap) lbCap.textContent = cap;
    lightbox.showModal();
  }

  if (stageEl) {
    stageEl.addEventListener("click", openActiveLightbox);
    stageEl.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openActiveLightbox();
      }
    });
  }

  if (lbClose && lightbox) {
    lbClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (ev) => {
      if (ev.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener("close", () => {
      if (lbVid) {
        lbVid.pause();
        lbVid.hidden = true;
      }
    });
  }

  /* ==================== 4. GAUGE FIELD CATALOG (CATALOG TAB) ==================== */
  const catalogBody = document.getElementById("catalog-body");
  const catalogMeta = document.getElementById("catalog-meta");
  const filterBtns = document.querySelectorAll(".filter-btn");

  let allEnsembles = [];
  let currentFilter = "all";
  let expandedId = "SFL-32x4-W2-b56k156";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderCatalog() {
    if (!catalogBody) return;
    catalogBody.textContent = "";

    const rows = allEnsembles.filter((e) =>
      currentFilter === "all" ? true : e.status_key === currentFilter
    );

    if (rows.length === 0) {
      const tr = el("tr");
      const td = el("td", "table-loading", "No ensembles match this filter.");
      td.colSpan = 9;
      tr.appendChild(td);
      catalogBody.appendChild(tr);
      return;
    }

    rows.forEach((ens) => {
      const isOpen = expandedId === ens.id;
      const tr = el("tr", "catalog-row");

      tr.appendChild(el("td", "ens-id", ens.id));
      tr.appendChild(el("td", "", ens.action));
      tr.appendChild(el("td", "ens-mono", `${ens.geometry} (${ens.physical_box})`));
      tr.appendChild(el("td", "ens-mono", `${ens.beta} / ${ens.kappa}`));
      tr.appendChild(el("td", "ens-mono", ens.a_fm));
      tr.appendChild(el("td", "ens-mono", ens.m_pi_mev));
      tr.appendChild(el("td", "ens-mono", ens.configs_saved));

      const tdStatus = el("td");
      const pillCls = ens.status_key === "active" ? "pill pill-active" : "pill pill-planned";
      tdStatus.appendChild(el("span", pillCls, ens.status));
      tr.appendChild(tdStatus);

      const tdAction = el("td");
      const btn = el("button", "inspect-btn", isOpen ? "Hide Card" : "System Card");
      btn.type = "button";
      btn.setAttribute("aria-expanded", String(isOpen));
      btn.addEventListener("click", () => {
        expandedId = isOpen ? null : ens.id;
        renderCatalog();
      });
      tdAction.appendChild(btn);
      tr.appendChild(tdAction);

      catalogBody.appendChild(tr);

      if (isOpen) {
        const dtr = el("tr", "detail-row");
        const dtd = el("td");
        dtd.colSpan = 9;

        const panel = el("div", "detail-panel");

        const left = el("div");
        left.appendChild(el("h4", "", `${ens.name} — Technical Summary`));
        left.appendChild(el("p", "detail-notes", ens.notes));

        const metaKv = el("div", "detail-kv");
        [
          ["BOUNDARY CONDITIONS", ens.bc],
          ["HMC INTEGRATOR", ens.integrator],
          ["COMPUTE SUBSTRATE", ens.hardware],
          ["CATALOG STATUS", ens.status],
        ].forEach(([k, v]) => {
          const item = el("div", "kv-item");
          item.appendChild(el("span", "kv-k", k));
          item.appendChild(el("span", "kv-v", v));
          metaKv.appendChild(item);
        });
        left.appendChild(metaKv);
        left.appendChild(el("div", "download-box", `DATA ACCESS: ${ens.download_status}`));

        const right = el("div");
        right.appendChild(el("h4", "", "Measured Observables & Scale"));
        const obsKv = el("div", "detail-kv");
        const labels = {
          sqrt_t0_over_a: "sqrt(t0) / a",
          w0_over_a: "w0 / a",
          r0_over_a: "Sommer r0 / a",
          a_m_pi: "a m_pi",
          a_m_rho: "a m_rho",
          a_m_pcac: "a m_PCAC",
          m_pi_L: "m_pi L",
          sigma_3Q_gev_fm: "Baryon sigma_3Q",
          flux_tube_R_fm: "Flux-Tube R_tube [fm]",
          string_breaking_rb_fm: "String Breaking r_b [fm]",
        };
        Object.entries(ens.observables).forEach(([k, v]) => {
          const item = el("div", "kv-item");
          item.appendChild(el("span", "kv-k", labels[k] || k));
          item.appendChild(el("span", "kv-v", String(v)));
          obsKv.appendChild(item);
        });
        right.appendChild(obsKv);

        panel.appendChild(left);
        panel.appendChild(right);
        dtd.appendChild(panel);
        dtr.appendChild(dtd);
        catalogBody.appendChild(dtr);
      }
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter || "all";
      filterBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      renderCatalog();
    });
  });

  fetch("/data/ensembles.json")
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((data) => {
      allEnsembles = Array.isArray(data.ensembles) ? data.ensembles : [];
      if (catalogMeta) {
        catalogMeta.textContent = `CATALOG ${data.catalog_version} • ${allEnsembles.length} ENSEMBLES LISTED • ${data.status}`;
      }
      renderCatalog();
    })
    .catch(() => {
      if (catalogBody) {
        catalogBody.textContent = "";
        const tr = el("tr");
        const td = el("td", "table-loading", "Unable to load catalog manifest.");
        td.colSpan = 9;
        tr.appendChild(td);
        catalogBody.appendChild(tr);
      }
    });
})();
