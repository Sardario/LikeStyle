(() => {
  const qs = (s, root = document) => root.querySelector(s);
  const qsa = (s, root = document) => Array.from(root.querySelectorAll(s));


  const yearEl = qs("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();


  const themeToggle = qs("#themeToggle");
  const savedTheme = localStorage.getItem("ls_theme");
  if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);

  const setThemeIcon = () => {
    const icon = qs("#themeToggle .icon");
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (icon) icon.textContent = isLight ? "☀" : "☾";
  };
  setThemeIcon();

  themeToggle?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "light" ? "" : "light";
    if (next) document.documentElement.setAttribute("data-theme", next);
    else document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("ls_theme", next || "");
    setThemeIcon();
  });

  // Mobile nav
  const navToggle = qs("#navToggle");
  const navList = qs("#navList");
  const closeNav = () => {
    navList?.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  };
  navToggle?.addEventListener("click", () => {
    const open = navList?.classList.toggle("is-open");
    navToggle?.setAttribute("aria-expanded", open ? "true" : "false");
  });
  qsa(".nav__link").forEach(a => a.addEventListener("click", closeNav));
  document.addEventListener("click", (e) => {
    if (!navList || !navToggle) return;
    const inside = navList.contains(e.target) || navToggle.contains(e.target);
    if (!inside) closeNav();
  });

  // Tabs
  qsa("[data-tabs]").forEach(tabs => {
    const btns = qsa("[data-tab]", tabs);
    const panes = qsa("[data-pane]", tabs);

    const activate = (name) => {
      btns.forEach(b => {
        const on = b.dataset.tab === name;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      panes.forEach(p => p.classList.toggle("is-active", p.dataset.pane === name));
    };

    btns.forEach(b => b.addEventListener("click", () => activate(b.dataset.tab)));
  });

  // Modal (Enroll)
  const modal = qs("#modal");
  const courseInput = qs("#courseInput");
  const openButtons = [qs("#openEnroll"), qs("#openEnroll2"), ...qsa("[data-open-enroll]")].filter(Boolean);

  const openModal = (course = "") => {
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (courseInput) courseInput.value = course || "Запись / консультация";
    setTimeout(() => qs("#enrollForm input[name='name']")?.focus(), 0);
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  openButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const course = btn.dataset.course || btn.getAttribute("data-course") || btn.dataset.openEnroll || "";
      // If button is like data-open-enroll on cards:
      const attrCourse = btn.dataset.course || btn.getAttribute("data-course") || btn.getAttribute("data-course");
      openModal(attrCourse || course || "Запись / консультация");
    });
  });

  qsa("[data-close]").forEach(el => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeLightbox();
    }
  });

  // Toast helper
  const showToast = (el, text, ok = true) => {
    if (!el) return;
    el.textContent = text;
    el.style.display = "block";
    el.style.borderColor = ok ? "rgba(60,230,208,.26)" : "rgba(255,79,216,.30)";
    el.style.background = ok ? "rgba(60,230,208,.12)" : "rgba(255,79,216,.14)";
    setTimeout(() => { el.style.display = "none"; }, 3200);
  };

  // Simple phone normalize
  const normalizePhone = (val) => (val || "").replace(/[^\d+]/g, "").trim();

  // Lead form (Contacts)
  const leadForm = qs("#leadForm");
  leadForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(leadForm);
    const name = (data.get("name") || "").toString().trim();
    const phone = normalizePhone((data.get("phone") || "").toString());
    const topic = (data.get("topic") || "").toString().trim();

    if (name.length < 2) return showToast(qs("#toast"), "Введите имя (минимум 2 символа).", false);
    if (phone.length < 8) return showToast(qs("#toast"), "Введите корректный телефон.", false);
    if (!topic) return showToast(qs("#toast"), "Выберите тему обращения.", false);

    // Здесь можно подключить реальную отправку (Telegram bot / email / CRM).
    // Сейчас — демо.
    leadForm.reset();
    showToast(qs("#toast"), "Заявка отправлена ✅ Мы скоро свяжемся с вами.");
  });

  // Enroll form (Modal)
  const enrollForm = qs("#enrollForm");
  enrollForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(enrollForm);
    const course = (data.get("course") || "").toString().trim();
    const name = (data.get("name") || "").toString().trim();
    const phone = normalizePhone((data.get("phone") || "").toString());

    if (!course) return showToast(qs("#toast2"), "Укажите курс/услугу.", false);
    if (name.length < 2) return showToast(qs("#toast2"), "Введите имя (минимум 2 символа).", false);
    if (phone.length < 8) return showToast(qs("#toast2"), "Введите корректный телефон.", false);

    enrollForm.reset();
    showToast(qs("#toast2"), "Готово ✅ Заявка отправлена.");
    setTimeout(closeModal, 900);
  });

  // Gallery lightbox
  const lightbox = qs("#lightbox");
  const lightboxImg = qs("#lightboxImg");

  const openLightbox = (src) => {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    lightboxImg.src = src;
  };

  function closeLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  qsa("[data-gallery] .gItem").forEach(btn => {
    btn.addEventListener("click", () => openLightbox(btn.dataset.src));
  });
  qsa("[data-lightbox-close]").forEach(el => el.addEventListener("click", closeLightbox));

  const headerOffset = () => {
    const topbar = qs(".topbar");
    const header = qs(".header");
    const h1 = topbar ? topbar.getBoundingClientRect().height : 0;
    const h2 = header ? header.getBoundingClientRect().height : 0;
    return Math.round(h1 + h2 + 10);
  };

  qsa('a[href^="#"]').forEach(a => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const target = qs(id);
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - headerOffset();
      window.scrollTo({ top: y, behavior: "smooth" });
    });
  });

})();
