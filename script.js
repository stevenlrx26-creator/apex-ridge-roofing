(() => {
  // Brand logo click -> smooth scroll all the way to page top
  document.querySelectorAll('a.brand[href="#top"]').forEach((brandLink) => {
    brandLink.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (window.location.hash) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    });
  });

  // Mobile navigation toggle
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // UK Roof Estimate Calculator state
  const state = {
    service: "replacement",
    property: "semi",
    material: "tiles",
    urgency: "soon",
  };

  const serviceConfig = {
    replacement: {
      label: "Full Roof Replacement",
      baseMin: 4800,
      baseMax: 6200,
      duration: "3–5 days",
      includes: [
        "Full scaffolding erection & safety netting",
        "Strip old roof, new breathable felt & treated battens",
        "Dry-ridge & dry-verge stormproof system",
        "Licensed waste skip & full site clean-up",
        "20-year insurance-backed workmanship guarantee",
      ],
    },
    flat: {
      label: "Flat Roof (EPDM / GRP)",
      baseMin: 1550,
      baseMax: 2350,
      duration: "1–2 days",
      includes: [
        "Strip failed felt & inspect timber decking",
        "New 18mm OSB3 boarding & optional warm-deck insulation",
        "Seamless Firestone EPDM or GRP fibreglass finish",
        "New perimeter drip trims & water-test check",
        "25-year flat roof membrane guarantee",
      ],
    },
    repair: {
      label: "Leak / Storm Repair",
      baseMin: 280,
      baseMax: 650,
      duration: "Same day – 1 day",
      includes: [
        "HD drone & ladder leak source inspection",
        "Replace slipped/broken slates or tiles",
        "Re-seal flashing, valleys, or ridge mortar",
        "Before & after photo proof of completed repair",
        "5-year repair workmanship warranty",
      ],
    },
    roofline: {
      label: "Fascias & Guttering",
      baseMin: 1150,
      baseMax: 1850,
      duration: "1–2 days",
      includes: [
        "Full removal of rotten timber (no cheap over-capping)",
        "18mm solid uPVC fascias & vented soffit boards",
        "New deep-flow guttering, downpipes & eaves protectors",
        "Choice of white, anthracite grey, or black finish",
        "15-year colour-fast & installation guarantee",
      ],
    },
    chimney: {
      label: "Chimney & Leadwork",
      baseMin: 480,
      baseMax: 1150,
      duration: "1–2 days",
      includes: [
        "Safe scaffold / tower access to chimney stack",
        "Rake out perished mortar & repoint in weatherproof mix",
        "New Code 4 / Code 5 stepped lead flashing & soakers",
        "Flaunching & bird/rain cowl check",
        "10-year weatherproof guarantee",
      ],
    },
  };

  const propertyMultiplier = {
    terraced: { label: "Terraced", mult: 0.88 },
    semi: { label: "Semi-Detached", mult: 1.0 },
    detached: { label: "Detached", mult: 1.38 },
    bungalow: { label: "Bungalow / Extension", mult: 1.12 },
  };

  const materialMultiplier = {
    tiles: { label: "Concrete / Clay Tiles", mult: 1.0 },
    slate: { label: "Natural Welsh Slate", mult: 1.28 },
    epdm: { label: "EPDM / GRP Flat", mult: 0.95 },
  };

  const urgencyMultiplier = {
    urgent: { label: "Urgent Call-Out", mult: 1.08 },
    soon: { label: "Within 2–4 Weeks", mult: 1.0 },
    planning: { label: "Planning Ahead", mult: 1.0 },
  };

  const formatGBP = (amount) => {
    const rounded = Math.round(amount / 50) * 50;
    return `£${rounded.toLocaleString("en-GB")}`;
  };

  const estimateRangeEl = document.getElementById("estimateRange");
  const estimateSummaryEl = document.getElementById("estimateSummary");
  const estimateIncludesEl = document.getElementById("estimateIncludes");
  const waPreviewBubbleEl = document.getElementById("waPreviewBubble");
  let isVanScan = new URLSearchParams(window.location.search).get("src") === "van";

  const updateEstimate = () => {
    const svc = serviceConfig[state.service];
    const prop = propertyMultiplier[state.property];
    const mat = materialMultiplier[state.material];
    const urg = urgencyMultiplier[state.urgency];

    // Apply material multiplier mainly to full replacement; keep flat/repair realistic
    const matFactor = state.service === "replacement" ? mat.mult : 1.0;
    const min = svc.baseMin * prop.mult * matFactor * urg.mult;
    const max = svc.baseMax * prop.mult * matFactor * urg.mult;
    const rangeText = `${formatGBP(min)} – ${formatGBP(max)}`;

    if (estimateRangeEl) {
      estimateRangeEl.textContent = rangeText;
    }

    if (estimateSummaryEl) {
      const matText = state.service === "replacement" ? ` • ${mat.label}` : "";
      estimateSummaryEl.textContent = `${prop.label} • ${svc.label}${matText} • Est. ${svc.duration}`;
    }

    if (estimateIncludesEl) {
      estimateIncludesEl.innerHTML = svc.includes.map((item) => `<li>${item}</li>`).join("");
    }

    if (waPreviewBubbleEl) {
      const matDetail = state.service === "replacement" ? ` (${mat.label})` : "";
      const sourceLine = isVanScan
        ? `• <span>📍 Source: Scanned Transit Van / Scaffold QR Badge</span><br />`
        : "";
      waPreviewBubbleEl.innerHTML =
        `<strong>New Pre-Qualified Roof Lead (M20)</strong><br />` +
        sourceLine +
        `• ${prop.label} — ${svc.label}${matDetail}<br />` +
        `• Timeline: ${urg.label}<br />` +
        `• <span>Guide Price Accepted: ${rangeText}</span>`;
    }
  };

  const simVanBtn = document.getElementById("simulateVanScanBtn");
  if (simVanBtn) {
    simVanBtn.addEventListener("click", () => {
      isVanScan = true;
      updateEstimate();
      simVanBtn.textContent = "✓ Van QR Tag Active Above";
      if (waPreviewBubbleEl) {
        waPreviewBubbleEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  const bindOptionGroup = (containerId, key) => {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.querySelectorAll(".opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll(".opt-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state[key] = btn.dataset.value;
        updateEstimate();
      });
    });
  };

  bindOptionGroup("serviceOptions", "service");
  bindOptionGroup("propertyOptions", "property");
  bindOptionGroup("materialOptions", "material");
  bindOptionGroup("urgencyOptions", "urgency");

  // Service card preset links jump to calculator & select that service
  document.querySelectorAll("[data-preset]").forEach((link) => {
    link.addEventListener("click", () => {
      const preset = link.dataset.preset;
      const targetBtn = document.querySelector(`#serviceOptions .opt-btn[data-value="${preset}"]`);
      if (targetBtn) targetBtn.click();
    });
  });

  updateEstimate();

  // Project filter tabs
  const filterTabs = document.querySelectorAll("#projectFilters .filter-tab");
  const projectCards = document.querySelectorAll("#projectsGrid .project-card");

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      filterTabs.forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");

      const filter = tab.dataset.filter;
      projectCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.style.display = show ? "" : "none";
      });
    });
  });

  // Demo form submission handlers
  const bindDemoForm = (formId, successId) => {
    const form = document.getElementById(formId);
    const success = document.getElementById(successId);
    if (!form || !success) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      success.hidden = false;
      form.reset();
    });
  };

  bindDemoForm("heroForm", "heroFormSuccess");
  bindDemoForm("calcForm", "calcFormSuccess");
  bindDemoForm("contactForm", "contactFormSuccess");

  // Interactive WhatsApp Demo Modal
  const waModal = document.getElementById("waDemoModal");
  const waClose = document.getElementById("waModalClose");
  const waBackdrop = document.getElementById("waModalBackdrop");

  if (waModal) {
    document.querySelectorAll(".js-wa-demo").forEach((btn) => {
      btn.addEventListener("click", () => {
        waModal.hidden = false;
      });
    });

    const closeModal = () => {
      waModal.hidden = true;
    };

    if (waClose) waClose.addEventListener("click", closeModal);
    if (waBackdrop) waBackdrop.addEventListener("click", closeModal);
  }
})();
