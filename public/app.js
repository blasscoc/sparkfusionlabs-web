(() => {
  "use strict";

  /* 1. Ambient Hero Background Video Switcher */
  const heroVideo = document.getElementById("hero-video");
  const heroSrc = document.getElementById("hero-video-src");
  const switchBtns = document.querySelectorAll(".switch-btn");

  switchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextVideo = btn.dataset.video;
      const nextPoster = btn.dataset.poster;
      if (!nextVideo || !heroVideo || !heroSrc) return;

      switchBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      heroVideo.poster = nextPoster || heroVideo.poster;
      heroSrc.src = nextVideo;
      heroVideo.load();
      heroVideo.play().catch(() => {});
    });
  });

  /* 2. Gauge Field Catalog (System-Card Registry) */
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

  /* 3. Lightbox Modal for 4K Research Visuals */
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCap = document.getElementById("lightbox-caption");
  const lbClose = document.getElementById("lightbox-close");

  document.querySelectorAll(".visual-card").forEach((card) => {
    card.addEventListener("click", () => {
      const full = card.dataset.full;
      const cap = card.dataset.caption || "";
      if (!lightbox || !lbImg || !full) return;
      lbImg.src = full;
      lbImg.alt = cap;
      if (lbCap) lbCap.textContent = cap;
      lightbox.showModal();
    });
  });

  if (lbClose && lightbox) {
    lbClose.addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (ev) => {
      if (ev.target === lightbox) lightbox.close();
    });
  }
})();
