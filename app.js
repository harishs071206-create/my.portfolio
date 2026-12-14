(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // --- Theme Management with Smooth Color Interpolation ---
  const themeBtn = document.getElementById("themeBtn");
  const themeLabel = document.getElementById("themeLabel");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const themes = [
    { id: "cosmic", label: "Cosmic", bg: "#020511" },
    { id: "ember", label: "Ember", bg: "#080610" },
    { id: "ocean", label: "Ocean", bg: "#050d15" },
    { id: "orchid", label: "Orchid", bg: "#0e0614" },
    { id: "cobalt", label: "Cobalt", bg: "#050814" }
  ];

  let targetRgb1 = [34, 211, 238];
  let targetRgb2 = [129, 140, 248];
  let targetRgb3 = [56, 189, 248];

  let curRgb1 = [34, 211, 238];
  let curRgb2 = [129, 140, 248];
  let curRgb3 = [56, 189, 248];

  let activeRgb1 = "34, 211, 238";
  let activeRgb2 = "129, 140, 248";
  let activeRgb3 = "56, 189, 248";

  function parseRgbArr(str, fallback) {
    const parts = (str || "").split(",").map(n => parseFloat(n.trim()));
    if (parts.length === 3 && parts.every(n => !Number.isNaN(n))) return parts;
    return fallback;
  }

  function hexToRgbArr(hex, fallback) {
    if (hex && hex.startsWith("#") && hex.length === 7) {
      return [
        parseInt(hex.slice(1, 3), 16),
        parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16)
      ];
    }
    return fallback;
  }

  function syncThemeColors(snap = false) {
    const styles = getComputedStyle(document.body);
    targetRgb1 = parseRgbArr(styles.getPropertyValue("--canvas-rgb").trim(), [34, 211, 238]);
    targetRgb2 = parseRgbArr(styles.getPropertyValue("--canvas-rgb-2").trim(), [129, 140, 248]);
    targetRgb3 = hexToRgbArr(styles.getPropertyValue("--accent-3").trim(), [56, 189, 248]);
    if (snap) {
      curRgb1 = targetRgb1.slice();
      curRgb2 = targetRgb2.slice();
      curRgb3 = targetRgb3.slice();
    }
  }

  function stepThemeColorLerp() {
    const k = reducedMotion ? 1 : 0.08;
    for (let i = 0; i < 3; i++) {
      curRgb1[i] += (targetRgb1[i] - curRgb1[i]) * k;
      curRgb2[i] += (targetRgb2[i] - curRgb2[i]) * k;
      curRgb3[i] += (targetRgb3[i] - curRgb3[i]) * k;
    }
    activeRgb1 = `${Math.round(curRgb1[0])}, ${Math.round(curRgb1[1])}, ${Math.round(curRgb1[2])}`;
    activeRgb2 = `${Math.round(curRgb2[0])}, ${Math.round(curRgb2[1])}, ${Math.round(curRgb2[2])}`;
    activeRgb3 = `${Math.round(curRgb3[0])}, ${Math.round(curRgb3[1])}, ${Math.round(curRgb3[2])}`;
  }

  function themeLerpLoop() {
    stepThemeColorLerp();
    if (!reducedMotion) requestAnimationFrame(themeLerpLoop);
  }
  themeLerpLoop();

  function applyTheme(themeId, snap = false) {
    const found = themes.find(t => t.id === themeId) || themes[0];
    document.body.dataset.theme = found.id;
    if (themeLabel) themeLabel.textContent = found.label;
    if (themeMeta) themeMeta.setAttribute("content", found.bg);
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", `Change color theme. Current theme: ${found.label}`);
      themeBtn.title = `Theme: ${found.label} (click to switch)`;
    }
    try {
      localStorage.setItem("harish-portfolio-theme", found.id);
    } catch (_) {}
    syncThemeColors(snap);
  }

  try {
    const saved = localStorage.getItem("harish-portfolio-theme");
    applyTheme(saved || "cosmic", true);
  } catch (_) {
    applyTheme("cosmic", true);
  }

  // --- Toast Notification ---
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  const enquiryForm = document.getElementById("enquiryForm");
  const whatsappMessageBtn = document.getElementById("whatsappMessageBtn");
  if (enquiryForm && whatsappMessageBtn) {
    whatsappMessageBtn.addEventListener("click", () => {
      if (!enquiryForm.reportValidity()) return;
      const formData = new FormData(enquiryForm);
      const message = [
        "Portfolio inquiry",
        `Name: ${formData.get("name")}`,
        `Email: ${formData.get("email")}`,
        "",
        String(formData.get("message"))
      ].join("\n");
      const whatsappUrl = `https://wa.me/919629627712?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    });
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = document.body.dataset.theme || "cosmic";
      const idx = themes.findIndex(t => t.id === current);
      const next = themes[(idx + 1) % themes.length];
      applyTheme(next.id, reducedMotion);
      showToast(`Theme switched to ${next.label}`);
    });
  }

  // --- Mobile Navigation ---
  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // --- Scroll Progress & Active Section ---
  const scrollBar = document.getElementById("scrollProgress");
  const sections = document.querySelectorAll("main section[id]");
  const navItems = document.querySelectorAll(".nav-links a");

  function updateScrollBar() {
    if (!scrollBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    scrollBar.style.width = `${pct.toFixed(2)}%`;
  }
  window.addEventListener("scroll", updateScrollBar, { passive: true });
  updateScrollBar();

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navItems.forEach(link => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      }
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  sections.forEach(sec => sectionObserver.observe(sec));

  // --- Reveal on Scroll ---
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  // --- Typewriter Role Rotator ---
  const roleEl = document.getElementById("roleDynamic");
  const roles = [
    "AI & Machine Learning",
    "Data Science & Analytics",
    "Web Application Developer",
    "Python, Java & SQL"
  ];
  if (roleEl && !reducedMotion) {
    let rIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;
    let waitTicks = 18;

    setInterval(() => {
      if (waitTicks > 0) {
        waitTicks--;
        return;
      }
      const word = roles[rIdx];
      if (deleting) {
        charIdx--;
        roleEl.textContent = word.slice(0, Math.max(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
          waitTicks = 4;
        }
      } else {
        charIdx++;
        roleEl.textContent = word.slice(0, charIdx);
        if (charIdx >= word.length) {
          deleting = true;
          waitTicks = 22;
        }
      }
    }, 68);
  }

  // --- Cursor Spotlight, Magnetic Buttons & 3D Tilt ---
  const spotlight = document.getElementById("cursorSpotlight");
  const sharedPointer = { nx: 0, ny: 0, sx: 0, sy: 0, px: -999, py: -999 };

  if (finePointer) {
    window.addEventListener("pointermove", e => {
      sharedPointer.nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      sharedPointer.ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      sharedPointer.px = e.clientX;
      sharedPointer.py = e.clientY;
      if (spotlight && !reducedMotion) {
        spotlight.style.left = `${e.clientX}px`;
        spotlight.style.top = `${e.clientY}px`;
      }
    }, { passive: true });
  }

  if (finePointer && !reducedMotion) {
    const avatarFrameEl = document.getElementById("avatarFrame");
    const tiltTargets = document.querySelectorAll(
      ".profile-card, .skill-card, .project-card, .about-story, .radar-card"
    );
    tiltTargets.forEach(card => {
      card.classList.add("tilt-card");
      card.addEventListener("pointermove", e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        card.style.setProperty("--pointer-x", `${(x * 100).toFixed(2)}%`);
        card.style.setProperty("--pointer-y", `${(y * 100).toFixed(2)}%`);
        card.style.setProperty("--rotate-y", `${((x - 0.5) * 11).toFixed(2)}deg`);
        card.style.setProperty("--rotate-x", `${((0.5 - y) * 11).toFixed(2)}deg`);
        if (card.id === "profileCard" && avatarFrameEl) {
          avatarFrameEl.style.setProperty("--img-x", `${((x - 0.5) * 12).toFixed(2)}px`);
          avatarFrameEl.style.setProperty("--img-y", `${((y - 0.5) * 12).toFixed(2)}px`);
        }
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rotate-x", "0deg");
        card.style.setProperty("--rotate-y", "0deg");
        if (card.id === "profileCard" && avatarFrameEl) {
          avatarFrameEl.style.setProperty("--img-x", "0px");
          avatarFrameEl.style.setProperty("--img-y", "0px");
        }
      });
    });

    document.querySelectorAll(".magnetic").forEach(btn => {
      btn.addEventListener("pointermove", e => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width * 0.5)) * 0.16;
        const dy = (e.clientY - (r.top + r.height * 0.5)) * 0.16;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  // --- Interactive Filters (Skills & Projects) ---
  function bindFilterGroup(barId, itemSelector) {
    const bar = document.getElementById(barId);
    if (!bar) return;
    const buttons = bar.querySelectorAll(".filter-btn");
    const items = document.querySelectorAll(itemSelector);
    buttons.forEach(btn => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        buttons.forEach(b => b.classList.toggle("active", b === btn));
        items.forEach(item => {
          const cats = (item.dataset.category || "").split(" ");
          const show = filter === "all" || cats.includes(filter);
          item.classList.toggle("is-hidden", !show);
        });
      });
    });
  }
  bindFilterGroup("skillFilters", ".skill-card");
  bindFilterGroup("projectFilters", ".project-card");

  // --- Project Case Study Modal ---
  const projectData = {
    ot: {
      code: "PROJECT_01 · FEATURED ARCHITECTURE",
      title: "Intelligent OT Scheduling",
      summary:
        "A scheduling system concept engineered to coordinate operating-room time slots, surgical staff availability, equipment readiness, and emergency priority queues.",
      architecture: [
        "Priority-aware slot allocation separating elective and emergency procedures",
        "Resource constraint checks across rooms, staff rosters, and medical equipment",
        "Conflict detection and timeline visualization via a clean web interface"
      ],
      stack: [
        "Python scheduling logic and constraint handling",
        "Web application front-end for schedule visibility",
        "Structured state modeling for rooms, teams, and equipment"
      ],
      tags: ["Python", "Scheduling", "Web App", "Priority Queue"]
    },
    billing: {
      code: "PROJECT_02 · SYSTEMS & DATA",
      title: "Billing System",
      summary:
        "A structured billing application built to manage product catalog details, compute itemized totals accurately, and present clean, verifiable invoice summaries.",
      architecture: [
        "Product detail entry, lookup, and quantity/unit-price management",
        "Automated line-item calculation and grand-total aggregation",
        "Persistent record storage using foundational database operations"
      ],
      stack: [
        "Core programming logic for arithmetic & validation",
        "Database basics for product and transaction records",
        "Clear tabular output for itemized bill review"
      ],
      tags: ["Programming", "Database Basics", "SQL Concepts"]
    },
    webapp: {
      code: "PROJECT_03 · FRONT-END CRAFT",
      title: "Web-Based Application",
      summary:
        "An interactive web application created to strengthen semantic HTML structure, responsive CSS styling, and client-side JavaScript DOM behavior.",
      architecture: [
        "Semantic document layout designed for clarity and maintainability",
        "Responsive styling adapting smoothly across desktop and mobile viewports",
        "Event-driven JavaScript interactions with immediate visual feedback"
      ],
      stack: [
        "HTML5 semantic landmarks and accessible controls",
        "Modern CSS Grid, Flexbox, and responsive breakpoints",
        "Vanilla JavaScript DOM manipulation and state updates"
      ],
      tags: ["HTML", "CSS", "JavaScript", "Responsive UI"]
    },
    aidata: {
      code: "PROJECT_04 · APPLIED INTELLIGENCE",
      title: "AI & Data Projects",
      summary:
        "Ongoing exploratory builds applying machine learning fundamentals, exploratory data analysis, and visual reporting to real-world datasets.",
      architecture: [
        "Data cleaning, feature inspection, and exploratory visualization",
        "Introductory supervised learning workflows and model evaluation",
        "Insight dashboards turning raw spreadsheets into readable trends"
      ],
      stack: [
        "Python data analysis workflows & ML fundamentals",
        "Power BI and Excel for visual analytics & KPI tracking",
        "SQL querying for structured dataset exploration"
      ],
      tags: ["AI", "Data Science", "Machine Learning", "Power BI"]
    }
  };

  const modalBackdrop = document.getElementById("projectModal");
  const modalClose = document.getElementById("modalClose");
  const modalCode = document.getElementById("modalCode");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummary = document.getElementById("modalSummary");
  const modalArch = document.getElementById("modalArch");
  const modalStack = document.getElementById("modalStack");
  const modalTags = document.getElementById("modalTags");
  let lastFocusedEl = null;

  function openProjectModal(key) {
    const data = projectData[key];
    if (!data || !modalBackdrop) return;
    lastFocusedEl = document.activeElement;
    modalCode.textContent = data.code;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    modalArch.innerHTML = data.architecture.map(item => `<li>${item}</li>`).join("");
    modalStack.innerHTML = data.stack.map(item => `<li>${item}</li>`).join("");
    modalTags.innerHTML = data.tags.map(tag => `<span class="tag">${tag}</span>`).join("");
    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (modalClose) modalClose.focus();
  }

  function closeProjectModal() {
    if (!modalBackdrop || !modalBackdrop.classList.contains("open")) return;
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll(".project-card[data-project]").forEach(card => {
    card.addEventListener("click", () => openProjectModal(card.dataset.project));
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProjectModal(card.dataset.project);
      }
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeProjectModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", e => {
      if (e.target === modalBackdrop) closeProjectModal();
    });
  }
  window.addEventListener("keydown", e => {
    if (e.key === "Escape") closeProjectModal();
  });

  // --- Copy Buttons ---
  document.querySelectorAll(".copy-btn[data-copy]").forEach(btn => {
    btn.addEventListener("click", async e => {
      e.preventDefault();
      e.stopPropagation();
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied: ${val}`);
      } catch (_) {
        showToast(`Ready: ${val}`);
      }
    });
  });

  // --- Footer Year ---
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // =========================================================================
  // 1. WEBGL PROCEDURAL VOLUMETRIC SPACE NEBULA SHADER (#nebula-canvas)
  // =========================================================================
  const nebulaCanvas = document.getElementById("nebula-canvas");
  function initWebGLNebula() {
    if (!nebulaCanvas) return false;
    const gl = nebulaCanvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) return false;

    const vsSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision mediump float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uRes;
      uniform vec2 uMouse;
      uniform float uScroll;
      uniform vec3 uC1;
      uniform vec3 uC2;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.02;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 aspect = vec2(uRes.x / max(1.0, uRes.y), 1.0);
        vec2 p = (vUv - 0.5) * aspect;
        p += uMouse * 0.06;
        p.y -= uScroll * 0.18;

        float t = uTime * 0.055;
        vec2 q = vec2(fbm(p * 1.6 + vec2(t, -t * 0.6)), fbm(p * 1.6 + vec2(3.1, 1.7)));
        float n = fbm(p * 2.1 + q * 1.35 + vec2(-t * 0.4, t * 0.3));

        // Deep cosmic navy base + side nebula clouds + central soft cyan/violet aura
        vec3 deepSpace = vec3(0.008, 0.016, 0.048);
        float leftCloud = smoothstep(0.28, 0.9, n) * smoothstep(1.2, 0.05, length(p - vec2(-0.62, -0.05)));
        float rightCloud = smoothstep(0.26, 0.88, fbm(p * 2.4 - q + t * 0.3)) * smoothstep(1.15, 0.1, length(p - vec2(0.66, 0.02)));
        float centerHalo = exp(-dot(p - vec2(0.0, 0.14), p - vec2(0.0, 0.14)) * 3.8);

        vec3 col = deepSpace;
        col += uC2 * leftCloud * 0.34;
        col += mix(uC1, uC2, 0.45) * rightCloud * 0.32;
        col += mix(uC1, uC2, 0.35) * centerHalo * 0.22;
        col += vec3(0.02, 0.04, 0.10) * smoothstep(0.35, 0.85, n);

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    function makeShader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vs = makeShader(gl.VERTEX_SHADER, vsSrc);
    const fs = makeShader(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return false;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "uTime");
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uScroll = gl.getUniformLocation(prog, "uScroll");
    const uC1 = gl.getUniformLocation(prog, "uC1");
    const uC2 = gl.getUniformLocation(prog, "uC2");

    function resize() {
      const scale = 0.5; // Half-res procedural FBM for ultra-smooth 60+ FPS
      nebulaCanvas.width = Math.max(320, Math.floor(window.innerWidth * scale));
      nebulaCanvas.height = Math.max(240, Math.floor(window.innerHeight * scale));
      gl.viewport(0, 0, nebulaCanvas.width, nebulaCanvas.height);
    }
    window.addEventListener("resize", resize);
    resize();

    gl.useProgram(prog);
    let t = 0;
    let last = performance.now();

    function draw(now = performance.now()) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!reducedMotion) {
        t += dt;
        sharedPointer.sx += (sharedPointer.nx - sharedPointer.sx) * 0.05;
        sharedPointer.sy += (sharedPointer.ny - sharedPointer.sy) * 0.05;
      }

      const scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = window.scrollY / scrollMax;

      gl.uniform1f(uTime, t);
      gl.uniform2f(uRes, nebulaCanvas.width, nebulaCanvas.height);
      gl.uniform2f(uMouse, sharedPointer.sx, -sharedPointer.sy);
      gl.uniform1f(uScroll, scrollRatio);
      gl.uniform3f(uC1, curRgb1[0] / 255, curRgb1[1] / 255, curRgb1[2] / 255);
      gl.uniform3f(uC2, curRgb2[0] / 255, curRgb2[1] / 255, curRgb2[2] / 255);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reducedMotion) requestAnimationFrame(draw);
    }
    draw();
    return true;
  }
  initWebGLNebula();

  // =========================================================================
  // 2. WEBGL 3D SPHERICAL GALAXY & DEEP STARFIELD (#neural-canvas)
  // =========================================================================
  const galaxyCanvas = document.getElementById("neural-canvas");
  function initWebGLSphericalGalaxy() {
    if (!galaxyCanvas) return false;
    const gl = galaxyCanvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: "high-performance"
    });
    if (!gl) return false;

    const vertSrc = `
      attribute vec3 aPos;
      attribute float aSize;
      attribute float aPhase;
      attribute float aSpeed;
      attribute float aColorMix;
      attribute float aType;
      attribute float aSpinFactor;

      uniform float uTime;
      uniform float uAspect;
      uniform float uDpr;
      uniform float uYaw;
      uniform float uPitch;
      uniform float uRoll;
      uniform vec2 uCenterShift;

      varying float vTwinkle;
      varying float vColorMix;
      varying float vType;
      varying float vDepthAlpha;

      mat3 rotY(float a) {
        float c = cos(a), s = sin(a);
        return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
      }
      mat3 rotX(float a) {
        float c = cos(a), s = sin(a);
        return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
      }
      mat3 rotZ(float a) {
        float c = cos(a), s = sin(a);
        return mat3(c, -s, 0.0, s, c, 0.0, 0.0, 0.0, 1.0);
      }

      void main() {
        vec3 p = rotY(uTime * aSpinFactor) * aPos;
        p = rotZ(uRoll) * rotX(uPitch) * rotY(uYaw) * p;

        float camZ = p.z + 6.8;
        float fov = 2.05;
        float invZ = 1.0 / max(0.65, camZ);

        vec2 projected = vec2(
          (p.x * fov * invZ) / max(0.5, uAspect) + uCenterShift.x,
          (p.y * fov * invZ) + uCenterShift.y
        );

        float twinkle = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * aSpeed + aPhase));
        vTwinkle = aType > 0.5 ? (0.7 + 0.3 * sin(uTime * 0.8 + aPhase)) : twinkle;
        vColorMix = aColorMix;
        vType = aType;
        vDepthAlpha = clamp(1.25 - camZ * 0.06, 0.2, 1.0);

        float sizePulse = aType > 0.5 ? 1.0 : (0.8 + 0.35 * twinkle);
        gl_Position = vec4(projected, clamp((camZ - 1.0) / 18.0, -0.99, 0.99), 1.0);
        gl_PointSize = clamp(aSize * uDpr * 5.0 * invZ * sizePulse, 1.0, 96.0);
      }
    `;

    const fragSrc = `
      precision mediump float;
      varying float vTwinkle;
      varying float vColorMix;
      varying float vType;
      varying float vDepthAlpha;

      uniform vec3 uColor1;
      uniform vec3 uColor2;
      uniform vec3 uColor3;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv) * 2.0;
        if (d > 1.0) discard;

        vec3 coreWhite = vec3(1.0, 0.98, 0.96);
        vec3 baseCol;
        if (vColorMix < 0.33) {
          baseCol = mix(coreWhite, uColor1, vColorMix / 0.33);
        } else if (vColorMix < 0.68) {
          baseCol = mix(uColor1, uColor2, (vColorMix - 0.33) / 0.35);
        } else {
          baseCol = mix(uColor2, uColor3, (vColorMix - 0.68) / 0.32);
        }

        if (vType > 0.5) {
          float soft = pow(1.0 - d, 2.8);
          gl_FragColor = vec4(baseCol, soft * 0.06 * vTwinkle * vDepthAlpha);
        } else {
          float core = exp(-d * d * 11.0);
          float halo = pow(1.0 - d, 2.6) * 0.42;
          float spike = exp(-abs(uv.x) * 26.0) * exp(-abs(uv.y) * 5.0)
                      + exp(-abs(uv.y) * 26.0) * exp(-abs(uv.x) * 5.0);
          float alpha = clamp((core + halo + spike * 0.25) * vTwinkle * vDepthAlpha, 0.0, 1.0);
          vec3 finalCol = mix(baseCol, coreWhite, core * 0.72);
          gl_FragColor = vec4(finalCol, alpha);
        }
      }
    `;

    function compileShader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vs = compileShader(gl.VERTEX_SHADER, vertSrc);
    const fs = compileShader(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) return false;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

    const count = 4200;
    const stride = 9;
    const data = new Float32Array(count * stride);

    for (let i = 0; i < count; i++) {
      const idx = i * stride;
      let x = 0, y = 0, z = 0;
      let size = 2.0, colorMix = 0.3, type = 0.0, spinFactor = 0.05;

      if (i < 750) {
        const r = Math.pow(Math.random(), 2.1) * 1.25;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.cos(phi) * 0.88;
        z = r * Math.sin(phi) * Math.sin(theta);
        size = 1.5 + Math.random() * 2.4;
        colorMix = Math.random() * 0.35;
        spinFactor = 0.11 - r * 0.03;
      } else if (i < 2450) {
        const arms = 4;
        const arm = i % arms;
        const dist = 0.45 + Math.pow(Math.random(), 0.78) * 3.1;
        const angle = (arm / arms) * Math.PI * 2 + dist * 1.5 + (Math.random() - 0.5) * (0.45 + dist * 0.18);
        const elev = (Math.random() - 0.5) * Math.PI * 0.5 * Math.exp(-dist * 0.24);
        x = dist * Math.cos(elev) * Math.cos(angle);
        y = dist * Math.sin(elev) * 0.78 + (Math.random() - 0.5) * 0.35;
        z = dist * Math.cos(elev) * Math.sin(angle);
        size = 1.2 + Math.random() * 2.5;
        colorMix = 0.2 + (dist / 3.5) * 0.75;
        spinFactor = 0.085 / (0.65 + dist * 0.35);
      } else if (i < 2620) {
        const r = Math.pow(Math.random(), 0.85) * 2.8;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.cos(phi) * 0.72;
        z = r * Math.sin(phi) * Math.sin(theta);
        size = 24 + Math.random() * 34;
        colorMix = 0.18 + Math.random() * 0.65;
        type = 1.0;
        spinFactor = 0.04;
      } else {
        const r = 4.2 + Math.random() * 8.5;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.cos(phi);
        z = r * Math.sin(phi) * Math.sin(theta);
        size = 1.1 + Math.random() * 2.9;
        colorMix = Math.random() > 0.45 ? 0.04 : 0.7 + Math.random() * 0.3;
        spinFactor = 0.008;
      }

      data[idx] = x;
      data[idx + 1] = y;
      data[idx + 2] = z;
      data[idx + 3] = size;
      data[idx + 4] = Math.random() * Math.PI * 2;
      data[idx + 5] = 0.9 + Math.random() * 2.6;
      data[idx + 6] = Math.min(1, Math.max(0, colorMix));
      data[idx + 7] = type;
      data[idx + 8] = spinFactor;
    }

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

    const bindAttr = (name, size, offset) => {
      const loc = gl.getAttribLocation(prog, name);
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, offset * 4);
      }
    };
    bindAttr("aPos", 3, 0);
    bindAttr("aSize", 1, 3);
    bindAttr("aPhase", 1, 4);
    bindAttr("aSpeed", 1, 5);
    bindAttr("aColorMix", 1, 6);
    bindAttr("aType", 1, 7);
    bindAttr("aSpinFactor", 1, 8);

    const uTime = gl.getUniformLocation(prog, "uTime");
    const uAspect = gl.getUniformLocation(prog, "uAspect");
    const uDpr = gl.getUniformLocation(prog, "uDpr");
    const uYaw = gl.getUniformLocation(prog, "uYaw");
    const uPitch = gl.getUniformLocation(prog, "uPitch");
    const uRoll = gl.getUniformLocation(prog, "uRoll");
    const uCenterShift = gl.getUniformLocation(prog, "uCenterShift");
    const uColor1 = gl.getUniformLocation(prog, "uColor1");
    const uColor2 = gl.getUniformLocation(prog, "uColor2");
    const uColor3 = gl.getUniformLocation(prog, "uColor3");

    let width = 0, height = 0, dpr = 1;
    function resizeGL() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      galaxyCanvas.width = Math.floor(width * dpr);
      galaxyCanvas.height = Math.floor(height * dpr);
      gl.viewport(0, 0, galaxyCanvas.width, galaxyCanvas.height);
    }
    window.addEventListener("resize", resizeGL);
    resizeGL();

    gl.useProgram(prog);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.disable(gl.DEPTH_TEST);

    let time = 0;
    let lastTs = performance.now();

    function renderGL(now = performance.now()) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!reducedMotion) time += dt;

      const scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = window.scrollY / scrollMax;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform1f(uTime, time);
      gl.uniform1f(uAspect, width / Math.max(1, height));
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uYaw, sharedPointer.sx * 0.34 + scrollRatio * 0.75);
      gl.uniform1f(uPitch, 0.38 + sharedPointer.sy * 0.24 + Math.sin(time * 0.14) * 0.05);
      gl.uniform1f(uRoll, -0.2 + scrollRatio * 0.25);
      gl.uniform2f(uCenterShift, 0.0, 0.06 - scrollRatio * 0.14);

      gl.uniform3f(uColor1, curRgb1[0] / 255, curRgb1[1] / 255, curRgb1[2] / 255);
      gl.uniform3f(uColor2, curRgb2[0] / 255, curRgb2[1] / 255, curRgb2[2] / 255);
      gl.uniform3f(uColor3, curRgb3[0] / 255, curRgb3[1] / 255, curRgb3[2] / 255);

      gl.drawArrays(gl.POINTS, 0, count);
      if (!reducedMotion) requestAnimationFrame(renderGL);
    }
    renderGL();
    return true;
  }
  initWebGLSphericalGalaxy();

  // =========================================================================
  // 3. 3D RINGED EXOPLANET, ORBITING MOONS & COSMIC PARALLAX (#planet-canvas)
  // =========================================================================
  const planetCanvas = document.getElementById("planet-canvas");
  if (planetCanvas) {
    const pctx = planetCanvas.getContext("2d");
    let pw = 0, ph = 0, dpr = 1, pTime = 0;

    function resizePlanet() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      pw = window.innerWidth;
      ph = window.innerHeight;
      planetCanvas.width = Math.floor(pw * dpr);
      planetCanvas.height = Math.floor(ph * dpr);
      pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener("resize", resizePlanet);
    resizePlanet();

    function drawRingArc(cx, cy, rx, ry, tilt, startA, endA, color, lw) {
      pctx.save();
      pctx.translate(cx, cy);
      pctx.rotate(tilt);
      pctx.beginPath();
      pctx.ellipse(0, 0, rx, ry, 0, startA, endA);
      pctx.strokeStyle = color;
      pctx.lineWidth = lw;
      pctx.stroke();
      pctx.restore();
    }

    function renderPlanets() {
      if (!reducedMotion) pTime += 0.012;
      pctx.clearRect(0, 0, pw, ph);

      const scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = window.scrollY / scrollMax;

      // Primary 3D Ringed Exoplanet on the right (matching reference aesthetic)
      const isNarrow = pw < 760;
      const baseR = isNarrow ? 34 : Math.min(62, pw * 0.048);
      const px = pw * (isNarrow ? 0.86 : 0.895) - sharedPointer.sx * 24;
      const py = ph * (isNarrow ? 0.19 : 0.24) - scrollRatio * 140 - sharedPointer.sy * 18;
      const tilt = 0.28 + Math.sin(pTime * 0.25) * 0.03;

      // Atmospheric Outer Halo
      const halo = pctx.createRadialGradient(px, py, baseR * 0.85, px, py, baseR * 2.5);
      halo.addColorStop(0, `rgba(${activeRgb2}, 0.24)`);
      halo.addColorStop(0.5, `rgba(${activeRgb1}, 0.08)`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      pctx.fillStyle = halo;
      pctx.beginPath();
      pctx.arc(px, py, baseR * 2.5, 0, Math.PI * 2);
      pctx.fill();

      // Back Half of Planetary Rings (behind planet: PI .. 2PI)
      drawRingArc(px, py, baseR * 2.18, baseR * 0.44, tilt, Math.PI, Math.PI * 2, `rgba(${activeRgb1}, 0.24)`, baseR * 0.22);
      drawRingArc(px, py, baseR * 1.82, baseR * 0.36, tilt, Math.PI, Math.PI * 2, `rgba(${activeRgb2}, 0.32)`, baseR * 0.14);
      drawRingArc(px, py, baseR * 1.54, baseR * 0.30, tilt, Math.PI, Math.PI * 2, `rgba(255, 255, 255, 0.18)`, 1.2);

      // Shaded 3D Planet Sphere
      pctx.save();
      pctx.beginPath();
      pctx.arc(px, py, baseR, 0, Math.PI * 2);
      pctx.clip();

      const sphereGrad = pctx.createRadialGradient(
        px - baseR * 0.36, py - baseR * 0.38, baseR * 0.08,
        px + baseR * 0.2, py + baseR * 0.25, baseR * 1.35
      );
      sphereGrad.addColorStop(0, `rgba(${activeRgb1}, 0.92)`);
      sphereGrad.addColorStop(0.45, `rgba(${activeRgb2}, 0.82)`);
      sphereGrad.addColorStop(0.82, "rgba(18, 12, 48, 0.95)");
      sphereGrad.addColorStop(1, "rgba(4, 6, 18, 0.98)");
      pctx.fillStyle = sphereGrad;
      pctx.fillRect(px - baseR, py - baseR, baseR * 2, baseR * 2);

      // Subtle Atmospheric Cloud Bands
      pctx.globalAlpha = 0.16;
      for (let b = -3; b <= 3; b++) {
        const by = py + b * (baseR * 0.24) + Math.sin(pTime * 0.5 + b) * 2;
        pctx.beginPath();
        pctx.ellipse(px, by, baseR * 1.1, baseR * 0.08, -0.1, 0, Math.PI * 2);
        pctx.fillStyle = b % 2 === 0 ? `rgb(${activeRgb1})` : "#ffffff";
        pctx.fill();
      }
      pctx.globalAlpha = 1;

      // Crescent Rim Highlight
      pctx.strokeStyle = `rgba(${activeRgb1}, 0.55)`;
      pctx.lineWidth = 2.2;
      pctx.beginPath();
      pctx.arc(px, py, baseR - 1, Math.PI * 0.85, Math.PI * 1.65);
      pctx.stroke();
      pctx.restore();

      // Front Half of Planetary Rings (in front of planet: 0 .. PI)
      drawRingArc(px, py, baseR * 2.18, baseR * 0.44, tilt, 0, Math.PI, `rgba(${activeRgb1}, 0.35)`, baseR * 0.22);
      drawRingArc(px, py, baseR * 1.82, baseR * 0.36, tilt, 0, Math.PI, `rgba(${activeRgb2}, 0.45)`, baseR * 0.14);
      drawRingArc(px, py, baseR * 1.54, baseR * 0.30, tilt, 0, Math.PI, `rgba(255, 255, 255, 0.32)`, 1.2);

      // Bright Orbiting Moon (below-left of the ringed planet, orbiting slowly)
      const moonAngle = 1.15 + Math.sin(pTime * 0.35) * 0.25;
      const mx = px + Math.cos(moonAngle) * baseR * 0.65 - baseR * 0.35;
      const my = py + baseR * 1.55 + Math.sin(moonAngle) * 8;
      const mr = Math.max(5.5, baseR * 0.14);

      const moonGlow = pctx.createRadialGradient(mx, my, 1, mx, my, mr * 2.8);
      moonGlow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      moonGlow.addColorStop(0.35, `rgba(${activeRgb1}, 0.45)`);
      moonGlow.addColorStop(1, "rgba(0,0,0,0)");
      pctx.fillStyle = moonGlow;
      pctx.beginPath();
      pctx.arc(mx, my, mr * 2.8, 0, Math.PI * 2);
      pctx.fill();

      const moonBody = pctx.createRadialGradient(mx - mr * 0.35, my - mr * 0.35, 1, mx, my, mr);
      moonBody.addColorStop(0, "#ffffff");
      moonBody.addColorStop(0.7, "#cbd5e1");
      moonBody.addColorStop(1, "#334155");
      pctx.fillStyle = moonBody;
      pctx.beginPath();
      pctx.arc(mx, my, mr, 0, Math.PI * 2);
      pctx.fill();

      // Distant Secondary Dwarf Moon on the left for depth balance
      if (!isNarrow) {
        const lx = pw * 0.08 - sharedPointer.sx * 12;
        const ly = ph * 0.34 - scrollRatio * 80 - sharedPointer.sy * 10;
        const lr = 11;
        const lGlow = pctx.createRadialGradient(lx, ly, 1, lx, ly, lr * 3.4);
        lGlow.addColorStop(0, `rgba(${activeRgb1}, 0.45)`);
        lGlow.addColorStop(1, "rgba(0,0,0,0)");
        pctx.fillStyle = lGlow;
        pctx.beginPath();
        pctx.arc(lx, ly, lr * 3.4, 0, Math.PI * 2);
        pctx.fill();

        const lBody = pctx.createRadialGradient(lx - 3, ly - 3, 1, lx, ly, lr);
        lBody.addColorStop(0, `rgba(${activeRgb1}, 0.9)`);
        lBody.addColorStop(0.6, `rgba(${activeRgb2}, 0.65)`);
        lBody.addColorStop(1, "rgba(8, 12, 32, 0.95)");
        pctx.fillStyle = lBody;
        pctx.beginPath();
        pctx.arc(lx, ly, lr, 0, Math.PI * 2);
        pctx.fill();
      }

      if (!reducedMotion) requestAnimationFrame(renderPlanets);
    }
    renderPlanets();
  }

  // =========================================================================
  // 4. TWINKLING FLARES, SHOOTING STARS & CURSOR RETICLE (#fx-canvas)
  // =========================================================================
  const fxCanvas = document.getElementById("fx-canvas");
  if (fxCanvas) {
    const fctx = fxCanvas.getContext("2d");
    let width = 0, height = 0, dpr = 1, time = 0, nextMeteor = 1.6;
    const heroStars = [];
    const meteors = [];
    const pulses = [];

    function buildHeroStars() {
      heroStars.length = 0;
      const n = Math.max(18, Math.min(38, Math.floor((window.innerWidth * window.innerHeight) / 42000)));
      for (let i = 0; i < n; i++) {
        heroStars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.4 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          speed: 1.0 + Math.random() * 2.2,
          depth: 0.3 + Math.random() * 0.7
        });
      }
    }

    function resizeFX() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      fxCanvas.width = Math.floor(width * dpr);
      fxCanvas.height = Math.floor(height * dpr);
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildHeroStars();
    }
    window.addEventListener("resize", resizeFX);
    resizeFX();

    function spawnMeteor(sx, sy) {
      const x = sx !== undefined ? sx : Math.random() * width * 0.85 + width * 0.08;
      const y = sy !== undefined ? sy : Math.random() * height * 0.34;
      const angle = (Math.PI / 180) * (24 + Math.random() * 22);
      const speed = 12 + Math.random() * 7;
      meteors.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, len: 95 + Math.random() * 70, life: 1 });
    }

    window.addEventListener("click", e => {
      if (reducedMotion) return;
      pulses.push({ x: e.clientX, y: e.clientY, r: 8, alpha: 0.65 });
      if (Math.random() > 0.35) spawnMeteor(e.clientX, e.clientY);
    });

    let lastFx = performance.now();
    function renderFX(now = performance.now()) {
      const dt = Math.min(0.05, (now - lastFx) / 1000);
      lastFx = now;
      if (!reducedMotion) time += dt;

      fctx.clearRect(0, 0, width, height);

      for (let i = 0; i < heroStars.length; i++) {
        const s = heroStars[i];
        const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        const px = s.x - sharedPointer.sx * 16 * s.depth;
        const py = s.y - sharedPointer.sy * 12 * s.depth;
        const flareLen = s.r * (3.2 + tw * 4.0);

        fctx.strokeStyle = `rgba(255, 252, 255, ${(tw * 0.56).toFixed(3)})`;
        fctx.lineWidth = 1;
        fctx.beginPath();
        fctx.moveTo(px - flareLen, py);
        fctx.lineTo(px + flareLen, py);
        fctx.moveTo(px, py - flareLen);
        fctx.lineTo(px, py + flareLen);
        fctx.stroke();

        fctx.beginPath();
        fctx.arc(px, py, s.r * 0.85, 0, Math.PI * 2);
        fctx.fillStyle = `rgba(255, 255, 255, ${(tw * 0.9).toFixed(3)})`;
        fctx.fill();
      }

      if (!reducedMotion && time >= nextMeteor) {
        spawnMeteor();
        nextMeteor = time + 3.0 + Math.random() * 3.0;
      }

      for (let m = meteors.length - 1; m >= 0; m--) {
        const met = meteors[m];
        met.x += met.vx;
        met.y += met.vy;
        met.life -= 0.022;
        const mag = Math.hypot(met.vx, met.vy) || 1;
        const tx = met.x - (met.vx / mag) * met.len;
        const ty = met.y - (met.vy / mag) * met.len;
        const grad = fctx.createLinearGradient(met.x, met.y, tx, ty);
        grad.addColorStop(0, `rgba(255, 255, 255, ${(met.life * 0.96).toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(${activeRgb1}, ${(met.life * 0.6).toFixed(3)})`);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        fctx.strokeStyle = grad;
        fctx.lineWidth = 2.1;
        fctx.beginPath();
        fctx.moveTo(met.x, met.y);
        fctx.lineTo(tx, ty);
        fctx.stroke();
        if (met.life <= 0 || met.x > width + 180 || met.y > height + 180) meteors.splice(m, 1);
      }

      for (let k = pulses.length - 1; k >= 0; k--) {
        const p = pulses[k];
        p.r += 5.5;
        p.alpha *= 0.93;
        fctx.beginPath();
        fctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fctx.strokeStyle = `rgba(${activeRgb1}, ${p.alpha.toFixed(3)})`;
        fctx.lineWidth = 1.5;
        fctx.stroke();
        if (p.alpha < 0.02) pulses.splice(k, 1);
      }

      // Subtle holographic cyan cursor reticle on fine-pointer desktops
      if (finePointer && sharedPointer.px > 0) {
        fctx.save();
        fctx.strokeStyle = `rgba(${activeRgb1}, 0.35)`;
        fctx.lineWidth = 1;
        fctx.beginPath();
        fctx.arc(sharedPointer.px, sharedPointer.py, 11, 0, Math.PI * 2);
        fctx.stroke();
        fctx.fillStyle = `rgba(${activeRgb1}, 0.7)`;
        fctx.beginPath();
        fctx.arc(sharedPointer.px, sharedPointer.py, 1.8, 0, Math.PI * 2);
        fctx.fill();
        fctx.restore();
      }

      if (!reducedMotion) requestAnimationFrame(renderFX);
    }
    renderFX();
  }

  // =========================================================================
  // 5. HERO 3D GEODESIC NEURAL SPHERE WITH SYNAPTIC PULSES (#hero-sphere-canvas)
  // =========================================================================
  const heroSphereCanvas = document.getElementById("hero-sphere-canvas");
  if (heroSphereCanvas) {
    const sctx = heroSphereCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 290;
    heroSphereCanvas.width = size * dpr;
    heroSphereCanvas.height = size * dpr;
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sphereRadius = 118;
    const nodeCount = 72;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const sphereNodes = [];
    for (let i = 0; i < nodeCount; i++) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      sphereNodes.push({
        x: Math.cos(theta) * r * sphereRadius,
        y: y * sphereRadius,
        z: Math.sin(theta) * r * sphereRadius,
        pulse: Math.random() * Math.PI * 2
      });
    }

    const edges = [];
    for (let i = 0; i < sphereNodes.length; i++) {
      for (let j = i + 1; j < sphereNodes.length; j++) {
        const dist = Math.hypot(
          sphereNodes[i].x - sphereNodes[j].x,
          sphereNodes[i].y - sphereNodes[j].y,
          sphereNodes[i].z - sphereNodes[j].z
        );
        if (dist < 56) edges.push([i, j]);
      }
    }

    // Synaptic energy packets racing across edges
    const signals = Array.from({ length: 14 }, (_, idx) => ({
      edgeIdx: (idx * 7) % Math.max(1, edges.length),
      t: Math.random(),
      speed: 0.015 + Math.random() * 0.02
    }));

    let angleY = 0;
    let angleX = 0.25;
    function drawSphere() {
      if (!reducedMotion) {
        angleY += 0.005;
        angleX = 0.25 + sharedPointer.sy * 0.2;
      }
      const yaw = angleY + sharedPointer.sx * 0.35;
      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const cX = Math.cos(angleX), sX = Math.sin(angleX);
      const cx = size * 0.5, cy = size * 0.5;
      const fov = 390;

      sctx.clearRect(0, 0, size, size);

      const projected = sphereNodes.map(n => {
        const x1 = n.x * cY - n.z * sY;
        const z1 = n.x * sY + n.z * cY;
        const y2 = n.y * cX - z1 * sX;
        const z2 = n.y * sX + z1 * cX;
        const scale = fov / (fov + z2 + 60);
        return { x: cx + x1 * scale, y: cy + y2 * scale, z: z2, scale, pulse: n.pulse };
      });

      for (let e = 0; e < edges.length; e++) {
        const a = projected[edges[e][0]];
        const b = projected[edges[e][1]];
        const avgZ = (a.z + b.z) * 0.5;
        const depthNorm = (sphereRadius - avgZ) / (sphereRadius * 2);
        const alpha = 0.04 + Math.max(0, depthNorm) * 0.26;
        sctx.beginPath();
        sctx.moveTo(a.x, a.y);
        sctx.lineTo(b.x, b.y);
        sctx.strokeStyle = `rgba(${avgZ < 0 ? activeRgb1 : activeRgb2}, ${alpha.toFixed(3)})`;
        sctx.lineWidth = avgZ < 0 ? 1.1 : 0.65;
        sctx.stroke();
      }

      // Synaptic data packets
      if (edges.length > 0) {
        signals.forEach(sig => {
          if (!reducedMotion) {
            sig.t += sig.speed;
            if (sig.t >= 1) {
              sig.t = 0;
              sig.edgeIdx = Math.floor(Math.random() * edges.length);
            }
          }
          const [u, v] = edges[sig.edgeIdx];
          const a = projected[u];
          const b = projected[v];
          const sx = a.x + (b.x - a.x) * sig.t;
          const sy = a.y + (b.y - a.y) * sig.t;
          const sz = a.z + (b.z - a.z) * sig.t;
          if (sz < 40) {
            sctx.beginPath();
            sctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
            sctx.fillStyle = `rgba(255, 255, 255, 0.9)`;
            sctx.fill();
          }
        });
      }

      const sorted = projected.slice().sort((a, b) => b.z - a.z);
      const nowSec = performance.now() * 0.002;
      for (let i = 0; i < sorted.length; i++) {
        const p = sorted[i];
        const front = (sphereRadius - p.z) / (sphereRadius * 2);
        const tw = 0.65 + 0.35 * Math.sin(nowSec + p.pulse);
        const alpha = (0.12 + Math.max(0, front) * 0.72) * tw;
        const r = (1.0 + Math.max(0, front) * 1.8) * p.scale;

        sctx.beginPath();
        sctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        sctx.fillStyle = `rgba(${p.z < 0 ? activeRgb1 : activeRgb2}, ${alpha.toFixed(3)})`;
        sctx.fill();
      }

      if (!reducedMotion) requestAnimationFrame(drawSphere);
    }
    drawSphere();
  }

  // =========================================================================
  // 6. 3D PORTRAIT POINT-CLOUD & HOLOGRAPHIC BUST (#portrait-3d-canvas)
  // =========================================================================
  const portraitCanvas = document.getElementById("portrait-3d-canvas");
  const portraitImg = document.getElementById("portraitImg");
  const avatarFrame = document.getElementById("avatarFrame");
  const portraitModeBtn = document.getElementById("portraitModeBtn");
  const portraitModeLabel = document.getElementById("portraitModeLabel");

  if (portraitCanvas && avatarFrame) {
    const pctx = portraitCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = 168;
    const ph = 188;
    portraitCanvas.width = pw * dpr;
    portraitCanvas.height = ph * dpr;
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let meshMode = false;
    let portraitPoints = [];

    function buildHolographicBustFallback() {
      const pts = [];
      // 3D Sculpted Head + Shoulders Point-Cloud Silhouette
      for (let i = 0; i < 620; i++) {
        const phi = Math.acos(1 - 2 * Math.random());
        const theta = Math.random() * Math.PI * 2;
        const radX = 27;
        const radY = 34;
        const radZ = 25;
        pts.push({
          x: radX * Math.sin(phi) * Math.cos(theta),
          y: radY * Math.cos(phi) - 24,
          z: radZ * Math.sin(phi) * Math.sin(theta),
          r: 90,
          g: 220,
          b: 255
        });
      }
      // Neck & Shoulders
      for (let y = 12; y <= 78; y += 4.5) {
        const t = (y - 12) / 66;
        const widthR = 14 + Math.sin(t * Math.PI * 0.5) * 44;
        for (let a = 0; a < Math.PI * 2; a += 0.24) {
          pts.push({
            x: Math.cos(a) * widthR,
            y,
            z: Math.sin(a) * (12 + t * 14),
            r: 130,
            g: 170,
            b: 255
          });
        }
      }
      portraitPoints = pts;
    }

    function samplePortraitTo3D() {
      if (!portraitImg || !portraitImg.complete || !portraitImg.naturalWidth) return;
      try {
        const cols = 52;
        const rows = 60;
        const off = document.createElement("canvas");
        off.width = cols;
        off.height = rows;
        const octx = off.getContext("2d");
        octx.drawImage(portraitImg, 0, 0, cols, rows);
        const imgData = octx.getImageData(0, 0, cols, rows).data;
        const pts = [];

        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const idx = (row * cols + col) * 4;
            const r = imgData[idx];
            const g = imgData[idx + 1];
            const b = imgData[idx + 2];
            const a = imgData[idx + 3];
            if (a < 95) continue;

            const nx = (col / (cols - 1) - 0.5) * 2;
            const ny = (row / (rows - 1) - 0.5) * 2;
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const cylinder = Math.cos(Math.min(1.45, Math.abs(nx) * 1.15)) * 22;
            const facePop = row < rows * 0.68 ? (0.35 + lum * 0.65) * 15 : lum * 7;
            pts.push({
              x: nx * (pw * 0.42),
              y: ny * (ph * 0.45),
              z: cylinder + facePop - 10,
              r, g, b
            });
          }
        }
        if (pts.length > 100) portraitPoints = pts;
        else buildHolographicBustFallback();
      } catch (_) {
        buildHolographicBustFallback();
      }
    }

    if (portraitImg) {
      if (portraitImg.complete && portraitImg.naturalWidth > 0) samplePortraitTo3D();
      else portraitImg.addEventListener("load", samplePortraitTo3D);
    }
    if (portraitPoints.length === 0) buildHolographicBustFallback();

    let pTime = 0;
    function renderPortrait3D() {
      const noPhoto = avatarFrame.classList.contains("no-photo");
      if (meshMode || noPhoto) {
        if (!reducedMotion) pTime += 0.024;
        const yaw = Math.sin(pTime * 0.85) * 0.42 + sharedPointer.sx * 0.35;
        const pitch = Math.cos(pTime * 0.6) * 0.12 + sharedPointer.sy * 0.22;
        const cY = Math.cos(yaw), sY = Math.sin(yaw);
        const cX = Math.cos(pitch), sX = Math.sin(pitch);
        const fov = 320;

        pctx.clearRect(0, 0, pw, ph);

        // 3D Holographic Grid Base
        pctx.strokeStyle = `rgba(${activeRgb1}, 0.16)`;
        pctx.lineWidth = 0.8;
        for (let gx = -54; gx <= 54; gx += 18) {
          pctx.beginPath();
          pctx.moveTo(pw * 0.5 + gx, ph * 0.82);
          pctx.lineTo(pw * 0.5 + gx * 1.4, ph);
          pctx.stroke();
        }

        const projected = [];
        for (let i = 0; i < portraitPoints.length; i++) {
          const pt = portraitPoints[i];
          const x1 = pt.x * cY - pt.z * sY;
          const z1 = pt.x * sY + pt.z * cY;
          const y2 = pt.y * cX - z1 * sX;
          const z2 = pt.y * sX + z1 * cX;
          const scale = fov / (fov + z2 + 40);
          projected.push({
            sx: pw * 0.5 + x1 * scale,
            sy: ph * 0.52 + y2 * scale,
            z: z2,
            scale,
            r: pt.r,
            g: pt.g,
            b: pt.b
          });
        }

        projected.sort((a, b) => b.z - a.z);
        const scanWave = Math.sin(pTime * 2.2) * 65;

        for (let i = 0; i < projected.length; i++) {
          const p = projected[i];
          const blend = noPhoto ? 0.65 : 0.26;
          const rr = Math.round(p.r * (1 - blend) + curRgb1[0] * blend);
          const gg = Math.round(p.g * (1 - blend) + curRgb1[1] * blend);
          const bb = Math.round(p.b * (1 - blend) + curRgb1[2] * blend);
          const waveBoost = Math.abs(p.sy - ph * 0.5 - scanWave) < 9 ? 0.35 : 0;
          const alpha = Math.min(0.98, Math.max(0.28, 0.72 - p.z * 0.009 + waveBoost));
          pctx.fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${alpha.toFixed(2)})`;
          const dotR = Math.max(1.1, 1.55 * p.scale + waveBoost * 1.2);
          pctx.fillRect(p.sx - dotR * 0.5, p.sy - dotR * 0.5, dotR * 1.35, dotR * 1.35);
        }
      }

      if (!reducedMotion) requestAnimationFrame(renderPortrait3D);
    }
    renderPortrait3D();

    if (portraitModeBtn) {
      portraitModeBtn.addEventListener("click", () => {
        meshMode = !meshMode;
        avatarFrame.classList.toggle("mesh-mode", meshMode);
        if (portraitModeLabel) {
          portraitModeLabel.textContent = meshMode ? "3D Photo" : "3D Mesh";
        }
        if (meshMode) {
          if (portraitPoints.length < 150) samplePortraitTo3D();
          showToast("Switched to 3D Holographic Point-Cloud");
        } else {
          showToast("Switched to 3D Depth Portrait");
        }
      });
    }
  }

  // =========================================================================
  // 7. INTERACTIVE 3D SKILLS GALAXY (#ai-core-canvas)
  // =========================================================================
  const aiCoreCanvas = document.getElementById("ai-core-canvas");
  const aboutModelBtn = document.getElementById("aboutModelBtn");
  const aboutModelTitle = document.getElementById("aboutModelTitle");
  const aboutModelLabel = document.getElementById("aboutModelLabel");
  const capabilityRadarSvg = document.getElementById("capabilityRadarSvg");

  if (aboutModelBtn && aiCoreCanvas && capabilityRadarSvg) {
    let showingGalaxy = true;
    aboutModelBtn.addEventListener("click", () => {
      showingGalaxy = !showingGalaxy;
      aiCoreCanvas.classList.toggle("is-hidden", !showingGalaxy);
      capabilityRadarSvg.classList.toggle("is-hidden", showingGalaxy);
      if (aboutModelTitle) aboutModelTitle.textContent = showingGalaxy ? "My Skills in Orbit" : "Capability Matrix";
      if (aboutModelLabel) aboutModelLabel.textContent = showingGalaxy ? "Skill Radar" : "3D Galaxy";
    });
  }

  if (aiCoreCanvas) {
    const actx = aiCoreCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 420;
    const h = 330;
    aiCoreCanvas.width = w * dpr;
    aiCoreCanvas.height = h * dpr;
    actx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const galaxyRadius = 94;

    const skillOrbiters = [
      { label: "Python", angle: 0, tilt: 0.45, radius: 148 },
      { label: "AI / ML", angle: 0.78, tilt: -0.35, radius: 154 },
      { label: "SQL", angle: 1.56, tilt: 0.55, radius: 146 },
      { label: "Web Dev", angle: 2.34, tilt: -0.45, radius: 152 },
      { label: "Power BI", angle: 3.12, tilt: 0.3, radius: 148 },
      { label: "Communication", angle: 3.9, tilt: -0.5, radius: 154 },
      { label: "Problem Solving", angle: 4.68, tilt: 0.42, radius: 146 },
      { label: "Teamwork", angle: 5.46, tilt: -0.3, radius: 152 }
    ];

    // Interactive drag-to-orbit state
    let coreTime = 0;
    let dragYaw = 0;
    let dragPitch = 0;
    let dragging = false;
    let lastDragX = 0;
    let lastDragY = 0;

    aiCoreCanvas.addEventListener("pointerdown", e => {
      dragging = true;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      aiCoreCanvas.setPointerCapture(e.pointerId);
    });
    aiCoreCanvas.addEventListener("pointermove", e => {
      if (!dragging) return;
      dragYaw += (e.clientX - lastDragX) * 0.012;
      dragPitch = Math.max(-1.1, Math.min(1.1, dragPitch + (e.clientY - lastDragY) * 0.012));
      lastDragX = e.clientX;
      lastDragY = e.clientY;
    });
    const endDrag = () => { dragging = false; };
    aiCoreCanvas.addEventListener("pointerup", endDrag);
    aiCoreCanvas.addEventListener("pointercancel", endDrag);

    function rot3D(v, yaw, pitch) {
      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const cX = Math.cos(pitch), sX = Math.sin(pitch);
      const x1 = v.x * cY - v.z * sY;
      const z1 = v.x * sY + v.z * cY;
      const y2 = v.y * cX - z1 * sX;
      const z2 = v.y * sX + z1 * cX;
      const fov = 380;
      const scale = fov / (fov + z2 + 40);
      return { x: w * 0.5 + x1 * scale, y: h * 0.5 + y2 * scale, x3: x1, y3: y2, z: z2, scale };
    }

    function drawAICore() {
      if (!aiCoreCanvas.classList.contains("is-hidden")) {
        if (!reducedMotion && !dragging) coreTime += 0.014;
        const yaw = coreTime + dragYaw + sharedPointer.sx * 0.38;
        const pitch = 0.34 + dragPitch + Math.sin(coreTime * 0.6) * 0.14 + sharedPointer.sy * 0.28;
        const centerX = w * 0.5;
        const centerY = h * 0.5;

        actx.clearRect(0, 0, w, h);

        const coreGlow = actx.createRadialGradient(centerX, centerY, 8, centerX, centerY, 174);
        coreGlow.addColorStop(0, `rgba(${activeRgb1}, 0.34)`);
        coreGlow.addColorStop(0.5, `rgba(${activeRgb2}, 0.14)`);
        coreGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        actx.fillStyle = coreGlow;
        actx.beginPath();
        actx.arc(centerX, centerY, 174, 0, Math.PI * 2);
        actx.fill();

        // Draw the far side of the skills orbit behind the galaxy.
        actx.save();
        actx.translate(centerX, centerY);
        actx.rotate(-0.22 + pitch * 0.12);
        actx.scale(1, 0.43);
        actx.beginPath();
        actx.arc(0, 0, 154, Math.PI, Math.PI * 2);
        actx.strokeStyle = `rgba(${activeRgb1}, 0.3)`;
        actx.lineWidth = 1.2;
        actx.stroke();
        actx.restore();

        actx.save();
        actx.translate(centerX, centerY);
          actx.rotate(yaw * 0.14 + pitch * 0.12);
          actx.scale(1, 0.43);

          const galaxyGradient = actx.createRadialGradient(0, 0, 3, 0, 0, galaxyRadius);
          galaxyGradient.addColorStop(0, `rgba(${activeRgb3}, 0.98)`);
          galaxyGradient.addColorStop(0.18, `rgba(${activeRgb1}, 0.72)`);
          galaxyGradient.addColorStop(0.58, `rgba(${activeRgb2}, 0.28)`);
          galaxyGradient.addColorStop(1, "rgba(7, 13, 30, 0)");
          actx.beginPath();
          actx.arc(0, 0, galaxyRadius, 0, Math.PI * 2);
          actx.fillStyle = galaxyGradient;
          actx.fill();

          for (let arm = 0; arm < 3; arm++) {
            actx.beginPath();
            for (let point = 0; point <= 90; point++) {
              const progress = point / 90;
              const radius = 8 + progress * galaxyRadius * 0.78;
              const angle = progress * Math.PI * 4.2 + arm * (Math.PI * 2 / 3) + yaw * 0.22;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              if (point === 0) actx.moveTo(x, y);
              else actx.lineTo(x, y);
            }
            actx.strokeStyle = `rgba(${arm === 1 ? activeRgb2 : activeRgb1}, 0.76)`;
            actx.lineWidth = 3.2;
          actx.stroke();

            for (let star = 0; star < 18; star++) {
              const progress = (star + 0.5) / 18;
              const radius = 12 + progress * galaxyRadius * 0.72;
              const angle = progress * Math.PI * 4.2 + arm * (Math.PI * 2 / 3) + yaw * 0.22;
              actx.beginPath();
              actx.arc(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.8 + (star % 3) * 0.35, 0, Math.PI * 2);
              actx.fillStyle = `rgba(${star % 2 ? activeRgb3 : "255, 255, 255"}, 0.86)`;
              actx.fill();
            }
          }

          for (let star = 0; star < 32; star++) {
            const angle = star * 2.399 + yaw * 0.04;
            const radius = galaxyRadius + 10 + (star % 6) * 7;
            actx.beginPath();
            actx.arc(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.72, star % 5 === 0 ? 1.35 : 0.75, 0, Math.PI * 2);
            actx.fillStyle = `rgba(${star % 2 ? activeRgb1 : "223, 237, 255"}, 0.72)`;
            actx.fill();
          }
        actx.restore();

          const galaxyCore = actx.createRadialGradient(centerX, centerY, 1, centerX, centerY, 30);
          galaxyCore.addColorStop(0, "rgba(255, 255, 255, 1)");
          galaxyCore.addColorStop(0.12, `rgba(${activeRgb3}, 0.96)`);
          galaxyCore.addColorStop(0.48, `rgba(${activeRgb1}, 0.5)`);
          galaxyCore.addColorStop(1, "rgba(0, 0, 0, 0)");
        actx.beginPath();
          actx.arc(centerX, centerY, 30, 0, Math.PI * 2);
          actx.fillStyle = galaxyCore;
          actx.fill();

          // Skill satellites orbit the galaxy, with depth affecting their brightness.
        const orbProjected = skillOrbiters.map(o => {
          const a = o.angle + coreTime * 0.72;
          const vx = Math.cos(a) * o.radius;
          const vz = Math.sin(a) * o.radius;
          const vy = -Math.sin(a) * 58 + Math.sin(a * 1.5) * 20 * o.tilt;
          const p = rot3D({ x: vx, y: vy, z: vz }, dragYaw + sharedPointer.sx * 0.25, 0.48 + dragPitch * 0.5);
          return { ...p, label: o.label };
        }).sort((a, b) => b.z - a.z);

        orbProjected.forEach(o => {
          const front = Math.max(0.78, Math.min(1, (170 - o.z) / 300));
          actx.save();
          actx.globalAlpha = front;

          actx.beginPath();
          actx.arc(o.x, o.y, 3.8 * o.scale, 0, Math.PI * 2);
          actx.fillStyle = `rgb(${activeRgb3})`;
          actx.fill();

          actx.font = `600 ${Math.round(10 * o.scale)}px "JetBrains Mono", monospace`;
          actx.textAlign = "center";
          const chipWidth = actx.measureText(o.label).width + 16;
          const chipX = o.x - chipWidth * 0.5;
          const chipY = o.y - 26 * o.scale;
          actx.fillStyle = "rgba(8, 15, 31, 0.84)";
          actx.fillRect(chipX, chipY, chipWidth, 20 * o.scale);
          actx.strokeStyle = `rgba(${activeRgb1}, 0.52)`;
          actx.lineWidth = 0.8;
          actx.strokeRect(chipX, chipY, chipWidth, 20 * o.scale);
          actx.fillStyle = "#f3f7ff";
          actx.fillText(o.label, o.x, chipY + 13.5 * o.scale);
          actx.restore();
        });
      }
      if (!reducedMotion) requestAnimationFrame(drawAICore);
    }
    drawAICore();
  }

  // =========================================================================
  // 8. LIVE TELEMETRY CANVASES INSIDE PROJECT CARDS (.project-canvas)
  // =========================================================================
  const projectCanvases = document.querySelectorAll(".project-canvas[data-viz]");
  if (projectCanvases.length > 0) {
    const vizList = [];
    projectCanvases.forEach(canvas => {
      const ctx = canvas.getContext("2d");
      vizList.push({ canvas, ctx, type: canvas.dataset.viz, w: 420, h: 132 });
    });

    function resizeProjectCanvases() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      vizList.forEach(v => {
        const rect = v.canvas.getBoundingClientRect();
        v.w = Math.max(280, rect.width || 420);
        v.h = Math.max(110, rect.height || 132);
        v.canvas.width = Math.floor(v.w * dpr);
        v.canvas.height = Math.floor(v.h * dpr);
        v.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      });
    }
    window.addEventListener("resize", resizeProjectCanvases);
    resizeProjectCanvases();

    let vizTime = 0;
    function renderProjectViz() {
      if (!reducedMotion) vizTime += 0.025;

      vizList.forEach(v => {
        const { ctx, w, h, type } = v;
        ctx.clearRect(0, 0, w, h);

        if (type === "ot") {
          // Animated OT Gantt timeline + live ECG waveform
          ctx.strokeStyle = "rgba(255,255,255,0.08)";
          ctx.strokeRect(6, 8, w - 12, h - 16);
          ctx.font = '600 9px "JetBrains Mono", monospace';
          ctx.fillStyle = "rgba(180,200,235,0.75)";
          ["OT-01", "OT-02", "EMERG"].forEach((lbl, idx) => {
            ctx.fillText(lbl, 16, 33 + idx * 30);
          });

          const slide = (Math.sin(vizTime * 0.9) * 0.5 + 0.5) * 14;
          const bars = [
            { x: 64 + slide, y: 20, bw: 112, c: activeRgb2 },
            { x: 186 + slide, y: 20, bw: 92, c: activeRgb1 },
            { x: 84 - slide * 0.5, y: 50, bw: 145, c: activeRgb1 },
            { x: 242, y: 50, bw: 96, c: activeRgb2 },
            { x: 64, y: 80, bw: 72, c: activeRgb3 }
          ];
          bars.forEach(b => {
            if (b.x + b.bw > w - 14) return;
            ctx.fillStyle = `rgba(${b.c}, 0.28)`;
            ctx.strokeStyle = `rgba(${b.c}, 0.85)`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(b.x, b.y, b.bw, 17, 5);
            ctx.fill();
            ctx.stroke();
          });

          // Live ECG wave
          ctx.beginPath();
          const startX = 148;
          const endX = w - 16;
          for (let x = startX; x <= endX; x += 3) {
            const phase = ((x - startX) * 0.08 - vizTime * 4) % (Math.PI * 2);
            const norm = phase < 0 ? phase + Math.PI * 2 : phase;
            let dy = 0;
            if (norm > 2.6 && norm < 3.0) dy = -11 * Math.sin((norm - 2.6) * 7.8);
            else if (norm >= 3.0 && norm < 3.35) dy = 8 * Math.sin((norm - 3.0) * 9.0);
            const y = 89 + dy;
            if (x === startX) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgb(${activeRgb1})`;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        } else if (type === "billing") {
          // Animated invoice card + streaming DB packets
          const cardW = Math.min(220, w * 0.54);
          ctx.fillStyle = "rgba(255,255,255,0.03)";
          ctx.strokeStyle = "rgba(255,255,255,0.12)";
          ctx.beginPath();
          ctx.roundRect(12, 10, cardW, h - 20, 10);
          ctx.fill();
          ctx.stroke();

          for (let r = 0; r < 4; r++) {
            const ry = 26 + r * 20;
            const pulse = 0.5 + 0.5 * Math.sin(vizTime * 2 - r);
            ctx.fillStyle = r === 3 ? `rgba(${activeRgb1}, 0.75)` : `rgba(255,255,255,${0.16 + pulse * 0.1})`;
            ctx.fillRect(24, ry, cardW * (r === 3 ? 0.35 : 0.52), 6);
            ctx.fillStyle = `rgba(${activeRgb3}, ${0.45 + pulse * 0.45})`;
            ctx.fillRect(cardW - 36, ry, 28, 6);
          }

          // Animated data packet dots flowing to 3D DB stack
          const dbX = w * 0.78;
          const pipeStart = 12 + cardW;
          for (let p = 0; p < 3; p++) {
            const prog = (vizTime * 0.7 + p * 0.33) % 1;
            const px = pipeStart + (dbX - 42 - pipeStart) * prog;
            ctx.beginPath();
            ctx.arc(px, h * 0.5, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgb(${activeRgb1})`;
            ctx.fill();
          }

          ctx.strokeStyle = `rgba(${activeRgb2}, 0.8)`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(dbX, 34, 40, 11, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(dbX - 40, 34);
          ctx.lineTo(dbX - 40, 86);
          ctx.ellipse(dbX, 86, 40, 11, 0, Math.PI, 0, true);
          ctx.lineTo(dbX + 40, 34);
          ctx.stroke();
        } else if (type === "webapp") {
          // 3D Isometric floating UI layers
          ctx.fillStyle = "rgba(255,255,255,0.025)";
          ctx.strokeStyle = "rgba(255,255,255,0.1)";
          ctx.beginPath();
          ctx.roundRect(14, 10, w - 28, h - 20, 10);
          ctx.fill();
          ctx.stroke();

          const colColors = [activeRgb1, activeRgb2, activeRgb3];
          const cw = (w - 76) / 3;
          for (let i = 0; i < 3; i++) {
            const lift = Math.sin(vizTime * 1.8 + i * 1.1) * 4;
            const cx = 28 + i * (cw + 10);
            const cy = 34 + lift;
            ctx.fillStyle = `rgba(${colColors[i]}, 0.08)`;
            ctx.strokeStyle = `rgba(${colColors[i]}, 0.55)`;
            ctx.beginPath();
            ctx.roundRect(cx, cy, cw, 64, 8);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = `rgb(${colColors[i]})`;
            ctx.fillRect(cx + 10, cy + 14, cw * 0.55, 6);
            ctx.fillStyle = "rgba(255,255,255,0.22)";
            ctx.fillRect(cx + 10, cy + 28, cw * 0.72, 4);
            ctx.fillRect(cx + 10, cy + 38, cw * 0.58, 4);
          }
        } else if (type === "aidata") {
          // Live neural network forward pass + training curve
          const layers = [
            [{ x: 34, y: 28 }, { x: 34, y: 66 }, { x: 34, y: 104 }],
            [{ x: 96, y: 22 }, { x: 96, y: 66 }, { x: 96, y: 110 }],
            [{ x: 158, y: 42 }, { x: 158, y: 90 }]
          ];

          for (let l = 0; l < layers.length - 1; l++) {
            layers[l].forEach(a => {
              layers[l + 1].forEach(b => {
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = "rgba(255,255,255,0.14)";
                ctx.lineWidth = 1;
                ctx.stroke();
              });
            });
          }

          // Animated pulse traveling layer 0 -> 1 -> 2
          const step = (vizTime * 0.85) % 1;
          const a = layers[0][1];
          const b = layers[1][0];
          const c = layers[2][0];
          const px = step < 0.5 ? a.x + (b.x - a.x) * (step * 2) : b.x + (c.x - b.x) * ((step - 0.5) * 2);
          const py = step < 0.5 ? a.y + (b.y - a.y) * (step * 2) : b.y + (c.y - b.y) * ((step - 0.5) * 2);
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();

          const lColors = [activeRgb1, activeRgb2, activeRgb3];
          layers.forEach((lay, li) => {
            lay.forEach((n, ni) => {
              const glow = 0.65 + 0.35 * Math.sin(vizTime * 3 - li - ni);
              ctx.beginPath();
              ctx.arc(n.x, n.y, 5.5, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(${lColors[li]}, ${glow.toFixed(2)})`;
              ctx.fill();
            });
          });

          // Right analytics spline curve
          const gx = 196;
          const gw = w - gx - 16;
          ctx.strokeStyle = "rgba(255,255,255,0.1)";
          ctx.beginPath();
          ctx.roundRect(gx, 14, gw, h - 28, 10);
          ctx.stroke();

          ctx.beginPath();
          for (let i = 0; i <= 24; i++) {
            const t = i / 24;
            const x = gx + 12 + t * (gw - 24);
            const y = 96 - Math.pow(t, 0.72) * 56 - Math.sin(t * 7 + vizTime * 2) * 5;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgb(${activeRgb1})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });

      if (!reducedMotion) requestAnimationFrame(renderProjectViz);
    }
    renderProjectViz();
  }
})();
