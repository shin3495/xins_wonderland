(function () {
  const content = window.SITE_CONTENT;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lightboxController = null;

  const routes = {
    home: {
      path: "index.html",
      title: "绘画创作者个人网站",
      main: () => `
        <main>
          <section class="hero" id="home" data-section>
            <img class="hero-image" data-hero-image alt="" />
            <div class="hero-shade"></div>
            <div class="hero-content">
              <p class="eyebrow" data-hero-kicker></p>
              <h1 data-hero-title></h1>
              <p data-hero-bio></p>
            </div>
          </section>
        </main>
      `,
    },
    works: {
      path: "works.html",
      title: "个人作品｜绘画创作者个人网站",
      main: () => `
        <main class="page-main">
          <section class="section works-section page-section">
            <div class="section-inner">
              <div class="section-heading">
                <h1>个人作品</h1>
              </div>
              <div class="works-grid" data-works-grid></div>
            </div>
          </section>
        </main>
      `,
      lightbox: () => `
        <div class="lightbox" data-lightbox hidden>
          <button class="lightbox-close" type="button" data-lightbox-close aria-label="关闭预览">X</button>
          <button class="lightbox-arrow lightbox-prev" type="button" data-lightbox-prev aria-label="上一张">
            &lt;
          </button>
          <figure class="lightbox-frame">
            <img data-lightbox-image alt="" />
            <figcaption>
              <strong data-lightbox-title></strong>
              <span data-lightbox-description></span>
            </figcaption>
          </figure>
          <button class="lightbox-arrow lightbox-next" type="button" data-lightbox-next aria-label="下一张">
            &gt;
          </button>
        </div>
      `,
    },
    services: {
      path: "services.html",
      title: "主营业务｜绘画创作者个人网站",
      main: () => `
        <main class="page-main">
          <section class="section services-section page-section">
            <div class="section-inner">
              <div class="section-heading">
                <h1>主营业务</h1>
              </div>
              <div class="status-panel" data-status-panel></div>
              <div class="pricing-grid" data-pricing-grid></div>
            </div>
          </section>
        </main>
      `,
    },
    contact: {
      path: "contact.html",
      title: "联系方式｜绘画创作者个人网站",
      main: () => `
        <main class="page-main">
          <section class="section contact-section page-section">
            <div class="section-inner contact-layout">
              <div>
                <h1>联系方式</h1>
                <p class="contact-copy" data-contact-copy></p>
              </div>
              <div class="contact-panel">
                <div class="contact-line">
                  <span data-contact-email-label>商业合作可随时联系</span>
                  <a data-contact-email></a>
                </div>
                <div class="platform-list" data-platform-list></div>
              </div>
            </div>
          </section>
        </main>
      `,
    },
    fufu: {
      path: "fufu.html",
      title: "家咪fufu｜绘画创作者个人网站",
      main: () => `
        <main class="page-main">
          <section class="section fufu-section page-section">
            <div class="section-inner fufu-layout">
              <div>
                <h1 data-fufu-title></h1>
                <p data-fufu-copy></p>
              </div>
              <img data-fufu-image alt="" />
            </div>
          </section>
        </main>
      `,
    },
  };

  const pageByPath = () => {
    const filename = window.location.pathname.split("/").pop() || "index.html";
    return Object.entries(routes).find(([, route]) => route.path === filename)?.[0] || "home";
  };

  const setText = (selector, text) => {
    const node = document.querySelector(selector);
    if (node) node.textContent = text;
  };

  const renderLogo = () => {
    const logo = document.querySelector("[data-logo]");
    if (!logo) return;
    logo.src = content.logo.src;
    logo.alt = content.logo.alt;
  };

  const renderHero = () => {
    const heroImage = document.querySelector("[data-hero-image]");
    if (!heroImage) return;
    heroImage.src = content.hero.image;
    heroImage.alt = content.hero.imageAlt;
    setText("[data-hero-kicker]", content.hero.kicker);
    setText("[data-hero-title]", content.hero.title);
    setText("[data-hero-bio]", content.hero.bio);
  };

  const renderWorks = () => {
    const worksGrid = document.querySelector("[data-works-grid]");
    if (!worksGrid) return;
    worksGrid.replaceChildren();
    content.works.forEach((work, index) => {
      const button = document.createElement("button");
      button.className = "work-card";
      button.type = "button";
      button.dataset.index = index;
      button.innerHTML = `<img src="${work.image}" alt="${work.title}">`;
      worksGrid.append(button);
    });
    setupLightbox(worksGrid);
  };

  const renderServices = () => {
    const statusPanel = document.querySelector("[data-status-panel]");
    if (statusPanel) {
      statusPanel.innerHTML = `
        <div>
          <p>${content.service.status.title}</p>
          <h3>${content.service.status.state}</h3>
        </div>
        <span>${content.service.status.details}</span>
      `;
    }

    const pricingGrid = document.querySelector("[data-pricing-grid]");
    if (!pricingGrid) return;
    pricingGrid.replaceChildren();
    content.service.prices.forEach((plan) => {
      const article = document.createElement("article");
      article.className = "price-card";
      article.innerHTML = `
        <p>${plan.name}</p>
        <h3>${plan.subtitle}</h3>
        <strong>${plan.price}</strong>
        <ul>
          ${plan.items.map((item) => `<li>${item}</li>`).join("")}
        </ul>
      `;
      pricingGrid.append(article);
    });
  };

  const renderContact = () => {
    setText("[data-contact-copy]", content.contact.copy);
    setText("[data-contact-email-label]", "商业合作可随时联系");
    const email = document.querySelector("[data-contact-email]");
    if (email) {
      email.href = "#";
      email.textContent = content.contact.email;
      email.dataset.copyEmail = content.contact.email;
      email.setAttribute("role", "button");
      email.setAttribute("aria-label", "复制邮箱");
    }

    const platformList = document.querySelector("[data-platform-list]");
    if (!platformList) return;
    platformList.replaceChildren();
    content.contact.platforms.forEach((platform) => {
      const link = document.createElement("a");
      link.className = "platform-link";
      link.href = platform.url;
      link.target = "_self";
      link.rel = "";
      link.innerHTML = `
        <span>${platform.name}</span>
        <strong>${platform.handle}</strong>
      `;
      platformList.append(link);
    });
  };

  const renderFufu = () => {
    const fufuImage = document.querySelector("[data-fufu-image]");
    if (!fufuImage) return;
    fufuImage.src = content.fufu.image;
    fufuImage.alt = content.fufu.imageAlt;
    setText("[data-fufu-title]", content.fufu.title);
    setText("[data-fufu-copy]", content.fufu.copy);
  };

  const renderFloatingContact = () => {
    const existing = document.querySelector("[data-contact-float]");
    if (existing) existing.remove();

    const floatingContact = document.createElement("aside");
    floatingContact.className = "contact-float";
    floatingContact.dataset.contactFloat = "";
    floatingContact.innerHTML = `
      <button
        class="contact-float-tab"
        type="button"
        aria-expanded="true"
        aria-label="收起联系方式"
        data-contact-float-toggle
      >
        <span class="contact-float-tab-icon" aria-hidden="true" data-contact-float-icon>&gt;</span>
      </button>
      <div class="contact-float-panel">
        <div class="contact-float-email">
          <span>商业合作可随时联系</span>
          <a href="#" data-copy-email="${content.contact.email}" role="button" aria-label="复制邮箱">${content.contact.email}</a>
        </div>
        <div class="contact-float-platforms">
          ${content.contact.platforms
            .map(
              (platform) => `
                <a href="${platform.url}" target="_self">
                  <span>${platform.name}</span>
                  <strong>${platform.handle}</strong>
                </a>
              `
            )
            .join("")}
        </div>
      </div>
    `;
    document.body.append(floatingContact);

    const toggle = floatingContact.querySelector("[data-contact-float-toggle]");
    const icon = floatingContact.querySelector("[data-contact-float-icon]");
    const saveState = (isExpanded) => {
      try {
        window.localStorage.setItem("contactFloatExpanded", String(isExpanded));
      } catch (error) {
        return error;
      }
      return null;
    };
    const setExpanded = (isExpanded, shouldSave = true) => {
      floatingContact.classList.toggle("is-collapsed", !isExpanded);
      toggle.setAttribute("aria-expanded", String(isExpanded));
      toggle.setAttribute("aria-label", isExpanded ? "收起联系方式" : "展开联系方式");
      icon.textContent = isExpanded ? ">" : "<";
      if (shouldSave) saveState(isExpanded);
    };

    let savedState = null;
    try {
      savedState = window.localStorage.getItem("contactFloatExpanded");
    } catch (error) {
      savedState = null;
    }
    const defaultExpanded = !window.matchMedia("(max-width: 680px)").matches;
    setExpanded(savedState === null ? defaultExpanded : savedState === "true", false);
    toggle.addEventListener("click", () => {
      setExpanded(floatingContact.classList.contains("is-collapsed"));
    });
  };

  const setupLightbox = (worksGrid) => {
    const lightbox = document.querySelector("[data-lightbox]");
    if (!worksGrid || !lightbox) return;
    lightboxController?.abort();
    lightboxController = new AbortController();
    const { signal } = lightboxController;

    const lightboxImage = document.querySelector("[data-lightbox-image]");
    const lightboxTitle = document.querySelector("[data-lightbox-title]");
    const lightboxDescription = document.querySelector("[data-lightbox-description]");
    const closeButton = document.querySelector("[data-lightbox-close]");
    let activeIndex = 0;

    const renderLightbox = (index) => {
      activeIndex = (index + content.works.length) % content.works.length;
      const work = content.works[activeIndex];
      lightboxImage.src = work.image;
      lightboxImage.alt = work.title;
      lightboxTitle.textContent = "";
      lightboxDescription.textContent = "";
    };

    const openLightbox = (index) => {
      renderLightbox(index);
      lightbox.hidden = false;
      document.body.classList.add("is-locked");
      closeButton.focus();
    };

    const closeLightbox = () => {
      lightbox.hidden = true;
      document.body.classList.remove("is-locked");
    };

    worksGrid.addEventListener("click", (event) => {
      const card = event.target.closest(".work-card");
      if (!card) return;
      openLightbox(Number(card.dataset.index));
    }, { signal });

    closeButton.addEventListener("click", closeLightbox, { signal });
    document.querySelector("[data-lightbox-prev]").addEventListener("click", () => renderLightbox(activeIndex - 1), { signal });
    document.querySelector("[data-lightbox-next]").addEventListener("click", () => renderLightbox(activeIndex + 1), { signal });
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    }, { signal });

    document.addEventListener("keydown", (event) => {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") renderLightbox(activeIndex - 1);
      if (event.key === "ArrowRight") renderLightbox(activeIndex + 1);
    }, { signal });
  };

  const setActiveNav = () => {
    document.querySelectorAll("[data-nav-link]").forEach((link) => {
      link.classList.toggle("is-active", link.dataset.navPage === document.body.dataset.page);
    });
  };

  const hydratePage = () => {
    renderLogo();
    renderHero();
    renderWorks();
    renderServices();
    renderContact();
    renderFufu();
    setActiveNav();
  };

  const refreshSite = () => {
    renderFloatingContact();
    hydratePage();
  };

  const renderRoute = (page, options = {}) => {
    const route = routes[page] || routes.home;
    const main = document.querySelector("main");
    if (!main) return;

    lightboxController?.abort();
    lightboxController = null;
    document.body.dataset.page = page;
    document.title = route.title;
    document.querySelector("[data-lightbox]")?.remove();
    main.outerHTML = route.main();
    if (route.lightbox) {
      document.body.insertAdjacentHTML("beforeend", route.lightbox());
    }

    hydratePage();

    if (options.push !== false) {
      try {
        window.history.pushState({ page }, "", route.path);
      } catch (error) {
        window.location.hash = page === "home" ? "" : page;
      }
    }
    if (options.scroll !== false) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  document.addEventListener("click", (event) => {
    const navLink = event.target.closest("[data-nav-page]");
    const brandLink = event.target.closest(".brand");
    const link = navLink || brandLink;
    if (!link) return;

    const page = navLink?.dataset.navPage || "home";
    if (!routes[page]) return;
    event.preventDefault();
    renderRoute(page);
  });

  document.addEventListener("click", (event) => {
    const emailLink = event.target.closest("[data-copy-email]");
    if (!emailLink) return;
    event.preventDefault();
    copyEmail(emailLink);
  });

  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href) return;
    if (href === "#") {
      event.preventDefault();
      return;
    }
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  window.addEventListener("popstate", () => {
    renderRoute(pageByPath(), { push: false });
  });

  const copyEmail = async (emailLink) => {
    const email = emailLink.dataset.copyEmail;
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
    } catch (error) {
      const input = document.createElement("input");
      input.value = email;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.append(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }

    emailLink.dataset.copyState = "已复制到粘贴板";
    window.clearTimeout(emailLink.copyTimer);
    emailLink.copyTimer = window.setTimeout(() => {
      delete emailLink.dataset.copyState;
    }, 1600);
  };

  document.body.dataset.page = document.body.dataset.page || pageByPath();
  renderFloatingContact();
  hydratePage();
})();
