(() => {
  "use strict";

  const doc = document;
  const root = doc.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pendingReveals = new Map();
  const motionPreferenceHandlers = new Set();
  let revealObserver;

  root.classList.add("reference-motion-ready");

  function markMissingImage(image) {
    if (image.dataset.referenceImageFallback) return;
    image.dataset.referenceImageFallback = "true";
    image.classList.add("reference-image-missing");

    const frame = image.parentElement;
    if (frame) frame.classList.add("reference-image-missing-frame");

    const rect = image.getBoundingClientRect();
    const style = window.getComputedStyle(image);
    const width = rect.width || parseFloat(style.width) ||
      Number(image.getAttribute("width")) || 0;
    const height = rect.height || parseFloat(style.height) ||
      Number(image.getAttribute("height")) || 0;
    if (height < 1) image.style.minHeight = "8rem";
    if (width < 1) {
      const minimumWidth = Math.max(height, 96);
      image.style.minWidth = `${minimumWidth}px`;
      if (frame && frame.getBoundingClientRect().width < 1) {
        frame.style.minWidth = `${minimumWidth}px`;
      }
    }
  }

  doc.addEventListener("error", (event) => {
    if (event.target instanceof window.HTMLImageElement) {
      markMissingImage(event.target);
    }
  }, true);

  const activationFallback = window.setTimeout(() => {
    if (!root.classList.contains("reference-motion-active")) {
      root.classList.remove("reference-motion-ready");
    }
  }, 5000);

  function onMotionPreferenceChange(handler) {
    motionPreferenceHandlers.add(handler);
  }

  function observeOnce(element, callback) {
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      callback();
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            revealObserver.unobserve(entry.target);
            const reveal = pendingReveals.get(entry.target);
            pendingReveals.delete(entry.target);
            if (reveal) reveal();
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
      );
    }

    pendingReveals.set(element, callback);
    revealObserver.observe(element);
  }

  function prepareReveal(element, kind, delay) {
    if (!element || element.dataset.referenceReveal) return;
    element.dataset.referenceReveal = kind;
    element.style.setProperty("--reference-reveal-delay", `${delay}ms`);
    observeOnce(element, () => element.classList.add("reference-is-visible"));
  }

  function waveHeading(heading) {
    if (
      !heading ||
      heading.dataset.referenceWave ||
      heading.children.length ||
      !heading.textContent.trim()
    ) {
      return;
    }

    const text = heading.textContent;
    const fragment = doc.createDocumentFragment();
    let index = 0;
    heading.setAttribute("aria-label", heading.getAttribute("aria-label") || text);

    text.split(/(\s+)/).forEach((part) => {
      if (/^\s+$/.test(part)) {
        fragment.appendChild(doc.createTextNode(part));
        return;
      }

      const word = doc.createElement("span");
      word.className = "reference-wave-word";
      word.setAttribute("aria-hidden", "true");
      Array.from(part).forEach((character) => {
        const span = doc.createElement("span");
        span.className = "reference-wave-char";
        span.setAttribute("aria-hidden", "true");
        span.style.setProperty("--reference-wave-index", index);
        span.textContent = character;
        word.appendChild(span);
        index += 1;
      });
      fragment.appendChild(word);
    });

    heading.dataset.referenceWave = "true";
    heading.replaceChildren(fragment);
  }

  function initHero() {
    const main = doc.querySelector("main");
    const hero = main && Array.from(main.querySelectorAll("section")).find((section) =>
      section.querySelector("h1"),
    );
    if (!hero) return;

    const heading = hero.querySelector("h1");
    if (heading) {
      heading.classList.add("reference-hero-heading");
      waveHeading(heading);
    }

    const copy = Array.from(hero.querySelectorAll("p")).find((paragraph) =>
      paragraph.textContent.trim(),
    );
    if (copy) copy.classList.add("reference-hero-copy");

    const action = hero.querySelector("a[href]");
    if (action) action.classList.add("reference-hero-action");
  }

  function initReveals() {
    const main = doc.querySelector("main");
    if (!main) return;

    main.querySelectorAll("section").forEach((section) => {
      const heading = Array.from(section.querySelectorAll("h2, h3")).find(
        (candidate) =>
          !candidate.closest(".swiper-slide, article, .group"),
      );
      if (heading) {
        prepareReveal(heading, "heading", 200);
      }

      const copy = Array.from(section.querySelectorAll("p")).find((paragraph) => {
        if (paragraph.closest(".swiper-slide, article, [role='tablist']")) return false;
        return paragraph.textContent.trim().length > 35;
      });
      if (copy) prepareReveal(copy, "copy", 500);

      section.querySelectorAll("img[alt]").forEach((image) => {
        const alt = image.getAttribute("alt").toLowerCase();
        if (
          !alt.trim() ||
          /logo|icon|avatar|flag|badge/.test(alt) ||
          image.closest(".marquee, .swiper-slide")
        ) {
          return;
        }
        prepareReveal(image, "image", 120);
      });
    });

    const refreshReveals = () => {
      pendingReveals.forEach((reveal, element) => {
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.06) {
          if (revealObserver) revealObserver.unobserve(element);
          pendingReveals.delete(element);
          reveal();
        }
      });
    };

    let revealRefreshScheduled = false;
    const scheduleRevealRefresh = () => {
      if (revealRefreshScheduled) return;
      revealRefreshScheduled = true;
      window.requestAnimationFrame(() => {
        revealRefreshScheduled = false;
        refreshReveals();
      });
    };
    window.addEventListener("scroll", scheduleRevealRefresh, { passive: true });
    window.addEventListener("resize", scheduleRevealRefresh);
    window.addEventListener("load", scheduleRevealRefresh, { once: true });
    scheduleRevealRefresh();
  }

  function animateCounter(element, target, suffix) {
    if (element.dataset.referenceCounterStarted) return;
    element.dataset.referenceCounterStarted = "true";

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      element.textContent = `${target.toLocaleString("en-US")}${suffix}`;
      motionPreferenceHandlers.delete(preferenceHandler);
    };
    const preferenceHandler = (reduced) => {
      if (reduced) finish();
    };
    if (reduceMotion.matches) return finish();
    onMotionPreferenceChange(preferenceHandler);

    const duration = 2150;
    const start = performance.now();
    const update = (now) => {
      if (finished) return;
      if (reduceMotion.matches) return finish();
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      const value = Math.round(target * eased);
      element.textContent = `${value.toLocaleString("en-US")}${suffix}`;
      if (progress < 1) window.requestAnimationFrame(update);
      else finish();
    };
    window.requestAnimationFrame(update);
  }

  function initCounters() {
    const main = doc.querySelector("main");
    if (!main) return;

    const valuesByLabel = new Map([
      ["years of experience", [23, ""]],
      ["countries served", [15, "+"]],
      ["partner universities", [500, "+"]],
      ["visa success", [6000, "+"]],
    ]);

    main.querySelectorAll("h3").forEach((counter) => {
      if (counter.hasAttribute("data-counter-target")) {
        const target = Number(counter.getAttribute("data-counter-target"));
        if (!Number.isFinite(target)) return;
        const suffix = counter.getAttribute("data-counter-suffix") || "";
        observeOnce(counter, () => animateCounter(counter, target, suffix));
        return;
      }

      if (!/^0\+?$/.test(counter.textContent.trim())) return;
      const icon = counter.parentElement && counter.parentElement.querySelector("img[alt]");
      const label = icon && icon.getAttribute("alt").trim().toLowerCase();
      const value = label && valuesByLabel.get(label);
      if (!value) return;

      observeOnce(counter, () => animateCounter(counter, value[0], value[1]));
    });
  }

  function initTypewriter() {
    const header = doc.querySelector("header");
    if (!header) return;
    const appointmentLink = header.querySelector('a[href*="book-an-appointment"]');
    const action =
      (appointmentLink && appointmentLink.querySelector("button")) || appointmentLink;
    if (!action) return;

    const label = "Book Appointment";
    action.setAttribute("aria-label", label);
    const textTarget = action.querySelector("span") || action;
    const caret = textTarget === action ? null : textTarget.nextElementSibling;
    textTarget.classList.add("reference-typewriter-text");
    if (caret) caret.classList.add("reference-typewriter-caret");
    else action.classList.add("reference-typewriter");
    textTarget.textContent = reduceMotion.matches ? label : "";
    let cursor = 0;
    let deleting = false;
    let timer;
    let pausedForPreference = reduceMotion.matches;

    const tick = () => {
      if (!action.isConnected || reduceMotion.matches) return;
      if (!deleting) {
        cursor = Math.min(label.length, cursor + 1);
        textTarget.textContent = label.slice(0, cursor);
        if (cursor === label.length) {
          deleting = true;
          timer = window.setTimeout(tick, 2000);
          return;
        }
        timer = window.setTimeout(tick, 100);
        return;
      }

      cursor = Math.max(0, cursor - 1);
      textTarget.textContent = label.slice(0, cursor);
      if (cursor === 0) {
        deleting = false;
        timer = window.setTimeout(tick, 100);
        return;
      }
      timer = window.setTimeout(tick, 45);
    };

    if (!reduceMotion.matches) timer = window.setTimeout(tick, 600);
    onMotionPreferenceChange((reduced) => {
      window.clearTimeout(timer);
      if (reduced) {
        pausedForPreference = true;
        textTarget.textContent = label;
        return;
      }
      if (pausedForPreference) {
        pausedForPreference = false;
        cursor = 0;
        deleting = false;
        textTarget.textContent = "";
        timer = window.setTimeout(tick, 600);
      }
    });
  }

  function initDropdowns() {
    const nav = doc.querySelector("header nav");
    if (!nav) return;

    Array.from(nav.children).forEach((item) => {
      const links = item.querySelectorAll("a[href]");
      if (links.length < 2) return;

      const panel = Array.from(item.querySelectorAll("div")).find((element) =>
        element.querySelectorAll("a[href]").length > 1,
      );
      if (!panel) return;

      item.dataset.referenceDropdown = "true";
      item.dataset.referenceOpen = "false";
      panel.dataset.referenceDropdownPanel = "true";
      const topLink = item.querySelector(":scope > a, :scope > div > a") || links[0];
      if (topLink) {
        topLink.setAttribute("aria-haspopup", "true");
        topLink.setAttribute("aria-expanded", "false");
      }

      const setOpen = (open) => {
        item.dataset.referenceOpen = String(open);
        if (topLink) topLink.setAttribute("aria-expanded", String(open));
      };

      item.addEventListener("mouseenter", () => setOpen(true));
      item.addEventListener("mouseleave", () => setOpen(false));
      item.addEventListener("focusin", () => setOpen(true));
      item.addEventListener("focusout", (event) => {
        if (!item.contains(event.relatedTarget)) setOpen(false);
      });
      item.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          setOpen(false);
          topLink && topLink.focus();
        }
      });
    });
  }

  function makeDrawerLink(anchor) {
    const copy = doc.createElement("a");
    copy.href = anchor.href;
    copy.textContent = anchor.textContent.trim() || "Open page";
    copy.className = "reference-drawer-link";
    return copy;
  }

  function initMobileMenu() {
    const header = doc.querySelector("header");
    const sourceNav = header && header.querySelector("nav");
    if (!header || !sourceNav || doc.querySelector(".reference-drawer")) return;

    const sourceIcon = header.querySelector('svg[aria-haspopup="dialog"]');
    const trigger = doc.createElement("button");
    trigger.type = "button";
    trigger.className = "reference-menu-trigger";
    trigger.setAttribute("aria-label", "Open navigation");
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");

    if (sourceIcon) {
      const icon = sourceIcon.cloneNode(true);
      icon.removeAttribute("aria-expanded");
      icon.removeAttribute("aria-haspopup");
      icon.removeAttribute("type");
      icon.setAttribute("aria-hidden", "true");
      trigger.appendChild(icon);
      sourceIcon.replaceWith(trigger);
    } else {
      trigger.textContent = "Menu";
      sourceNav.parentElement.insertBefore(trigger, sourceNav);
    }

    const backdrop = doc.createElement("button");
    backdrop.type = "button";
    backdrop.className = "reference-drawer-backdrop";
    backdrop.setAttribute("aria-label", "Close navigation");
    backdrop.hidden = true;

    const drawer = doc.createElement("aside");
    drawer.className = "reference-drawer";
    drawer.hidden = true;
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-label", "Site navigation");
    drawer.setAttribute("aria-hidden", "true");

    const drawerHeader = doc.createElement("div");
    drawerHeader.className = "reference-drawer-header";
    const title = doc.createElement("span");
    title.textContent = "Navigation";
    const close = doc.createElement("button");
    close.type = "button";
    close.className = "reference-drawer-close";
    close.textContent = "Close";
    close.setAttribute("aria-label", "Close navigation");
    drawerHeader.append(title, close);

    const drawerNav = doc.createElement("nav");
    drawerNav.setAttribute("aria-label", "Mobile navigation");
    const list = doc.createElement("ul");
    list.className = "reference-drawer-list";

    Array.from(sourceNav.children).forEach((item, index) => {
      const links = item.matches("a[href]")
        ? [item, ...item.querySelectorAll("a[href]")]
        : Array.from(item.querySelectorAll("a[href]"));
      if (!links.length) return;

      const topLink = item.matches("a[href]") ? item : links[0];
      const subLinks = links.filter((link) => link !== topLink);
      const listItem = doc.createElement("li");
      listItem.className = "reference-drawer-item";
      listItem.appendChild(makeDrawerLink(topLink));

      if (subLinks.length) {
        const group = doc.createElement("div");
        group.className = "reference-drawer-subgroup";
        const toggle = doc.createElement("button");
        const panel = doc.createElement("ul");
        const panelId = `reference-submenu-${index}`;
        toggle.type = "button";
        toggle.className = "reference-drawer-submenu-toggle";
        toggle.textContent = `More ${topLink.textContent.trim() || "links"}`;
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-controls", panelId);
        panel.id = panelId;
        panel.className = "reference-drawer-submenu";
        panel.hidden = true;

        subLinks.forEach((link) => {
          const subItem = doc.createElement("li");
          subItem.appendChild(makeDrawerLink(link));
          panel.appendChild(subItem);
        });

        toggle.addEventListener("click", () => {
          const expanded = toggle.getAttribute("aria-expanded") === "true";
          toggle.setAttribute("aria-expanded", String(!expanded));
          panel.hidden = expanded;
        });
        group.append(toggle, panel);
        listItem.appendChild(group);
      }

      list.appendChild(listItem);
    });

    drawerNav.appendChild(list);
    drawer.append(drawerHeader, drawerNav);
    doc.body.append(backdrop, drawer);

    let previousOverflow = "";
    let closeTimer;

    const closeDrawer = (restoreFocus = true) => {
      if (drawer.hidden) return;
      trigger.setAttribute("aria-expanded", "false");
      trigger.setAttribute("aria-label", "Open navigation");
      drawer.setAttribute("aria-hidden", "true");
      drawer.classList.remove("reference-drawer-open");
      backdrop.classList.remove("reference-backdrop-open");
      doc.body.style.overflow = previousOverflow;
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        drawer.hidden = true;
        backdrop.hidden = true;
      }, reduceMotion.matches ? 0 : 240);
      if (restoreFocus && trigger.isConnected) trigger.focus();
    };

    const openDrawer = () => {
      window.clearTimeout(closeTimer);
      previousOverflow = doc.body.style.overflow;
      drawer.hidden = false;
      backdrop.hidden = false;
      drawer.setAttribute("aria-hidden", "false");
      trigger.setAttribute("aria-expanded", "true");
      trigger.setAttribute("aria-label", "Close navigation");
      doc.body.style.overflow = "hidden";
      window.requestAnimationFrame(() => {
        drawer.classList.add("reference-drawer-open");
        backdrop.classList.add("reference-backdrop-open");
      });
      close.focus();
    };

    trigger.addEventListener("click", () => {
      if (trigger.getAttribute("aria-expanded") === "true") closeDrawer();
      else openDrawer();
    });
    close.addEventListener("click", () => closeDrawer());
    backdrop.addEventListener("click", () => closeDrawer());
    drawer.addEventListener("click", (event) => {
      if (event.target.closest("a[href]")) closeDrawer(false);
    });
    drawer.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeDrawer();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        drawer.querySelectorAll('a[href], button:not([disabled])'),
      ).filter((element) => !element.closest("[hidden]"));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && doc.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && doc.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth >= 1024 && !drawer.hidden) closeDrawer(false);
    });
  }

  function initSwiperCarousels() {
    const main = doc.querySelector("main");
    if (!main) return;

    main.querySelectorAll(".swiper").forEach((carousel) => {
      if (carousel.dataset.referenceCarousel) return;
      const section = carousel.closest("section") || carousel.parentElement;
      const wrapper = carousel.querySelector(".swiper-wrapper") || carousel;
      const slides = Array.from(wrapper.children).filter((slide) =>
        slide.classList.contains("swiper-slide"),
      );
      if (slides.length < 2) return;

      const controls = Array.from(section.querySelectorAll("button[aria-label]"));
      const previousButtons = controls.filter((button) =>
        /previous|prev/i.test(button.getAttribute("aria-label")),
      );
      const nextButtons = controls.filter((button) =>
        /next/i.test(button.getAttribute("aria-label")),
      );
      if (!previousButtons.length || !nextButtons.length) return;

      carousel.dataset.referenceCarousel = "true";
      wrapper.classList.add("reference-carousel-track");
      carousel.setAttribute("role", "region");
      carousel.setAttribute("aria-roledescription", "carousel");
      if (!carousel.getAttribute("aria-label")) {
        const heading = section.querySelector("h2");
        const controlLabel = nextButtons[0].getAttribute("aria-label") || "Content";
        const name = heading
          ? heading.textContent.trim()
          : controlLabel.replace(/^next\s+/i, "");
        carousel.setAttribute("aria-label", `${name} carousel`);
      }

      const isTestimonial = /testimonial/i.test(
        `${previousButtons[0].getAttribute("aria-label")} ${nextButtons[0].getAttribute("aria-label")}`,
      );
      let index = 0;
      let timer;
      let hoverPaused = false;
      let focusPaused = false;
      let categoryPaused = false;

      const metrics = () => {
        const first = slides[0].getBoundingClientRect();
        const second = slides[1].getBoundingClientRect();
        const step = Math.max(1, second.left - first.left);
        const maxIndex = Math.max(
          0,
          Math.ceil((wrapper.scrollWidth - carousel.clientWidth) / step),
        );
        return { step, maxIndex };
      };

      const update = () => {
        const { step, maxIndex } = metrics();
        if (isTestimonial) index = ((index % slides.length) + slides.length) % slides.length;
        else index = Math.min(index, maxIndex);
        const offset = Math.min(index * step, Math.max(0, wrapper.scrollWidth - carousel.clientWidth));
        wrapper.style.transform = `translate3d(${-offset}px, 0, 0)`;
        carousel.dataset.referenceIndex = String(index);
        previousButtons.forEach((button) => {
          button.disabled = !isTestimonial && index <= 0;
        });
        nextButtons.forEach((button) => {
          button.disabled = !isTestimonial && index >= maxIndex;
        });
      };

      const move = (direction) => {
        const { maxIndex } = metrics();
        index += direction;
        if (isTestimonial) {
          index = (index + slides.length) % slides.length;
        } else {
          index = Math.max(0, Math.min(index, maxIndex));
        }
        update();
      };

      previousButtons.forEach((button) => button.addEventListener("click", () => move(-1)));
      nextButtons.forEach((button) => button.addEventListener("click", () => move(1)));
      carousel.addEventListener("mouseenter", () => {
        hoverPaused = true;
        window.clearInterval(timer);
      });
      carousel.addEventListener("mouseleave", () => {
        hoverPaused = false;
        startAutoplay();
      });
      carousel.addEventListener("focusin", () => {
        focusPaused = true;
        window.clearInterval(timer);
      });
      carousel.addEventListener("focusout", (event) => {
        if (!carousel.contains(event.relatedTarget)) {
          focusPaused = false;
          startAutoplay();
        }
      });
      window.addEventListener("resize", update);

      function startAutoplay() {
        window.clearInterval(timer);
        if (
          !isTestimonial ||
          reduceMotion.matches ||
          hoverPaused ||
          focusPaused ||
          categoryPaused
        ) {
          return;
        }
        timer = window.setInterval(() => move(1), 4500);
      }

      carousel.addEventListener("reference-carousel-pause", () => {
        categoryPaused = true;
        window.clearInterval(timer);
      });
      carousel.addEventListener("reference-carousel-resume", () => {
        categoryPaused = false;
        startAutoplay();
      });
      carousel.addEventListener("reference-carousel-reset", () => {
        index = 0;
        update();
      });
      onMotionPreferenceChange(() => startAutoplay());
      update();
      startAutoplay();
    });
  }

  function initTestimonialTabs() {
    const main = doc.querySelector("main");
    if (!main) return;

    const markedSection = Array.from(main.querySelectorAll("section[data-testimonial-tabs]")).find(
      (candidate) =>
        candidate.querySelector('button[data-testimonial-tab="students"]') &&
        candidate.querySelector('button[data-testimonial-tab="alumni"]'),
    );
    const section = markedSection || Array.from(main.querySelectorAll("section")).find((candidate) => {
      const labels = Array.from(candidate.querySelectorAll("button")).map((button) =>
        button.textContent.trim(),
      );
      return (
        labels.includes("New Student Testimonials") &&
        labels.includes("Star of Pinnacle (Alumni)")
      );
    });
    if (!section) return;

    const buttons = Array.from(section.querySelectorAll("button"));
    const students = markedSection
      ? section.querySelector('button[data-testimonial-tab="students"]')
      : buttons.find((button) => button.textContent.trim() === "New Student Testimonials");
    const alumni = markedSection
      ? section.querySelector('button[data-testimonial-tab="alumni"]')
      : buttons.find((button) => button.textContent.trim() === "Star of Pinnacle (Alumni)");
    const carousel = section.querySelector(".swiper");
    if (!students || !alumni || !carousel) return;

    const controls = Array.from(section.querySelectorAll("button[aria-label]")).filter((button) =>
      /testimonial/i.test(button.getAttribute("aria-label")),
    );
    const empty = doc.createElement("div");
    empty.className = "reference-testimonial-empty";
    empty.setAttribute("role", "status");
    empty.setAttribute("aria-live", "polite");
    empty.hidden = true;
    const title = doc.createElement("p");
    title.className = "reference-testimonial-empty-title";
    title.textContent = "No Alumni Testimonials Yet";
    const message = doc.createElement("p");
    message.textContent = "Testimonials in this category will appear here once published.";
    empty.append(title, message);
    carousel.insertAdjacentElement("afterend", empty);

    const setActiveButton = (active, inactive, isActive) => {
      active.setAttribute("aria-pressed", String(isActive));
      inactive.setAttribute("aria-pressed", String(!isActive));
      ["bg-brand", "text-white", "shadow-xs"].forEach((name) =>
        active.classList.add(name),
      );
      ["text-slate-600", "hover:text-slate-900", "hover:bg-slate-50"].forEach((name) =>
        active.classList.remove(name),
      );
      ["bg-brand", "text-white", "shadow-xs"].forEach((name) =>
        inactive.classList.remove(name),
      );
      ["text-slate-600", "hover:text-slate-900", "hover:bg-slate-50"].forEach((name) =>
        inactive.classList.add(name),
      );
    };

    students.setAttribute("aria-pressed", "true");
    alumni.setAttribute("aria-pressed", "false");
    students.addEventListener("click", () => {
      setActiveButton(students, alumni, true);
      carousel.classList.remove("reference-category-hidden");
      controls.forEach((button) => button.classList.remove("reference-category-hidden"));
      empty.hidden = true;
      carousel.dispatchEvent(new Event("reference-carousel-reset"));
      carousel.dispatchEvent(new Event("reference-carousel-resume"));
    });
    alumni.addEventListener("click", () => {
      setActiveButton(alumni, students, true);
      carousel.classList.add("reference-category-hidden");
      controls.forEach((button) => button.classList.add("reference-category-hidden"));
      empty.hidden = false;
      carousel.dispatchEvent(new Event("reference-carousel-pause"));
    });
  }

  function initEventListingCarousel() {
    if (!/(?:^|\/)events(?:\.html|\/)?$/i.test(location.pathname)) return;
    const main = doc.querySelector("main");
    if (!main) return;

    const eventLinks = Array.from(main.querySelectorAll("a[href]")).filter((link) =>
      /(?:^|\/)events_[^/]+\.html(?:$|[?#])/i.test(link.getAttribute("href") || ""),
    );
    const cards = Array.from(
      new Set(
        eventLinks
          .map((link) => link.closest(".group.h-full") || link.closest("article") || link.parentElement)
          .filter(Boolean),
      ),
    );
    if (cards.length < 2) return;

    const track = cards[0].parentElement;
    if (!track || !cards.every((card) => card.parentElement === track)) return;

    const viewport = doc.createElement("div");
    viewport.className = "reference-event-viewport";
    viewport.setAttribute("role", "region");
    viewport.setAttribute("aria-label", "Past events carousel");
    const controls = doc.createElement("div");
    controls.className = "reference-event-controls";

    const previous = doc.createElement("button");
    previous.type = "button";
    previous.className = "reference-carousel-button";
    previous.textContent = "Previous";
    previous.setAttribute("aria-label", "Previous event");
    const next = doc.createElement("button");
    next.type = "button";
    next.className = "reference-carousel-button";
    next.textContent = "Next";
    next.setAttribute("aria-label", "Next event");
    controls.append(previous, next);

    track.parentNode.insertBefore(controls, track);
    track.parentNode.insertBefore(viewport, track);
    viewport.appendChild(track);
    track.classList.add("reference-event-track");

    let index = 0;
    let timer;
    let hoverPaused = false;
    let focusPaused = false;

    const perView = () => {
      if (window.innerWidth >= 1280) return 3;
      if (window.innerWidth >= 768) return 2;
      return 1;
    };

    const update = () => {
      const visible = perView();
      const gap = window.innerWidth >= 768 ? 24 : 16;
      const width = Math.max(1, viewport.clientWidth);
      const cardWidth = (width - gap * (visible - 1)) / visible;
      cards.forEach((card) => {
        card.style.flexBasis = `${cardWidth}px`;
      });
      const maxIndex = Math.max(0, cards.length - visible);
      index = Math.max(0, Math.min(index, maxIndex));
      track.style.transform = `translate3d(${-index * (cardWidth + gap)}px, 0, 0)`;
      viewport.dataset.referenceIndex = String(index);
      previous.disabled = index === 0;
      next.disabled = index >= maxIndex;
    };

    const move = (direction) => {
      const visible = perView();
      const maxIndex = Math.max(0, cards.length - visible);
      index = Math.max(0, Math.min(index + direction, maxIndex));
      update();
    };

    const startAutoplay = () => {
      window.clearInterval(timer);
      if (reduceMotion.matches || hoverPaused || focusPaused) return;
      timer = window.setInterval(() => {
        const maxIndex = Math.max(0, cards.length - perView());
        index = index >= maxIndex ? 0 : index + 1;
        update();
      }, 4000);
    };

    previous.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));
    viewport.addEventListener("mouseenter", () => {
      hoverPaused = true;
      window.clearInterval(timer);
    });
    viewport.addEventListener("mouseleave", () => {
      hoverPaused = false;
      startAutoplay();
    });
    viewport.addEventListener("focusin", () => {
      focusPaused = true;
      window.clearInterval(timer);
    });
    viewport.addEventListener("focusout", (event) => {
      if (!viewport.contains(event.relatedTarget)) {
        focusPaused = false;
        startAutoplay();
      }
    });
    window.addEventListener("resize", update);
    onMotionPreferenceChange(() => startAutoplay());
    update();
    startAutoplay();
  }

  function initMarquees() {
    const main = doc.querySelector("main");
    if (!main) return;

    main.querySelectorAll(".marquee").forEach((marquee, index) => {
      marquee.classList.add("reference-marquee");
      marquee.style.setProperty("--reference-marquee-duration", "18.6875s");
      let userPaused = false;
      const control = doc.createElement("button");
      control.type = "button";
      control.className = "reference-marquee-toggle";
      control.textContent = "Pause logo motion";
      control.setAttribute("aria-pressed", "false");
      control.setAttribute("aria-label", `Pause logo motion ${index + 1}`);
      const applyMotionPreference = (reduced) => {
        control.disabled = reduced;
        if (reduced) {
          marquee.classList.add("reference-marquee-paused");
          control.textContent = "Motion paused (reduced motion)";
          control.setAttribute("aria-pressed", "true");
          return;
        }
        if (!userPaused) marquee.classList.remove("reference-marquee-paused");
        const paused = marquee.classList.contains("reference-marquee-paused");
        control.textContent = paused ? "Resume logo motion" : "Pause logo motion";
        control.setAttribute("aria-pressed", String(paused));
      };
      if (reduceMotion.matches) {
        marquee.classList.add("reference-marquee-paused");
        control.setAttribute("aria-pressed", "true");
      }
      control.addEventListener("click", () => {
        userPaused = !marquee.classList.contains("reference-marquee-paused");
        const paused = marquee.classList.toggle("reference-marquee-paused");
        control.textContent = paused ? "Resume logo motion" : "Pause logo motion";
        control.setAttribute("aria-pressed", String(paused));
      });
      onMotionPreferenceChange(applyMotionPreference);
      applyMotionPreference(reduceMotion.matches);
      const container = marquee.parentElement;
      if (container) container.insertAdjacentElement("afterend", control);
    });
  }

  function initCursorBlink() {
    doc.querySelectorAll("span").forEach((span) => {
      const rect = span.getBoundingClientRect();
      const style = window.getComputedStyle(span);
      if (
        rect.width >= 1 &&
        rect.width <= 3 &&
        rect.height >= 8 &&
        rect.height <= 30 &&
        /red|rgb\((?:[1-9]\d{2}|2[0-9]{2}),\s*(?:0|[1-9])/.test(style.color)
      ) {
        span.classList.add("reference-cursor-blink");
      }
    });
  }

  function initBackToTop() {
    doc.querySelectorAll('button[aria-label="Back to top"], a[aria-label="Back to top"]').forEach((control) => {
      if (control.dataset.referenceBackToTop) return;
      control.dataset.referenceBackToTop = "true";
      const updateVisibility = () => {
        const visible = window.scrollY > 300;
        control.classList.toggle("reference-back-to-top-visible", visible);
        control.setAttribute("aria-hidden", String(!visible));
        control.tabIndex = visible ? 0 : -1;
      };
      window.addEventListener("scroll", updateVisibility, { passive: true });
      updateVisibility();
      control.addEventListener("click", (event) => {
        event.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: reduceMotion.matches ? "auto" : "smooth",
        });
      });
    });
  }

  function initAwardViewer() {
    const triggers = Array.from(doc.querySelectorAll('button[aria-label], a[aria-label]')).filter((control) =>
      /^View award \d+ full screen$/i.test(control.getAttribute("aria-label") || ""),
    );
    if (!triggers.length || doc.querySelector(".reference-award-viewer")) return;

    const backdrop = doc.createElement("div");
    backdrop.className = "reference-award-viewer";
    backdrop.hidden = true;
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Award certificate viewer");

    const close = doc.createElement("button");
    close.type = "button";
    close.className = "reference-award-close";
    close.textContent = "Close";
    close.setAttribute("aria-label", "Close award viewer");

    const counter = doc.createElement("div");
    counter.className = "reference-award-counter";

    const image = doc.createElement("img");
    image.className = "reference-award-image";
    image.alt = "";

    const thumbnails = doc.createElement("div");
    thumbnails.className = "reference-award-thumbnails";

    backdrop.append(close, counter, image, thumbnails);
    doc.body.appendChild(backdrop);

    const sources = [];
    triggers.forEach((trigger) => {
      const card = trigger.closest(".group") || trigger.closest("section") || trigger.parentElement;
      const candidates = card ? Array.from(card.querySelectorAll("img")) : [];
      candidates.forEach((candidate) => {
        const source = candidate.currentSrc || candidate.src || candidate.getAttribute("src");
        if (source) sources.push(source);
      });
    });
    const uniqueSources = Array.from(new Set(sources));
    let index = 0;
    let previousOverflow = "";
    let opener = null;

    const show = (nextIndex) => {
      if (!uniqueSources.length) return;
      index = (nextIndex + uniqueSources.length) % uniqueSources.length;
      image.src = uniqueSources[index];
      image.alt = `Award certificate ${index + 1} of ${uniqueSources.length}`;
      counter.textContent = `${index + 1} / ${uniqueSources.length}`;
      Array.from(thumbnails.children).forEach((button, buttonIndex) => {
        button.classList.toggle("reference-award-thumbnail-active", buttonIndex === index);
      });
    };

    uniqueSources.forEach((source, sourceIndex) => {
      const thumbnail = doc.createElement("button");
      thumbnail.type = "button";
      thumbnail.className = "reference-award-thumbnail";
      thumbnail.setAttribute("aria-label", `View award ${sourceIndex + 1}`);
      const thumbImage = doc.createElement("img");
      thumbImage.src = source;
      thumbImage.alt = "";
      thumbnail.appendChild(thumbImage);
      thumbnail.addEventListener("click", () => show(sourceIndex));
      thumbnails.appendChild(thumbnail);
    });

    const closeViewer = () => {
      if (backdrop.hidden) return;
      backdrop.hidden = true;
      backdrop.classList.remove("reference-award-viewer-open");
      doc.body.style.overflow = previousOverflow;
      if (opener && opener.isConnected) opener.focus();
    };

    const openViewer = (trigger) => {
      const match = (trigger.getAttribute("aria-label") || "").match(/(\d+)/);
      opener = trigger;
      previousOverflow = doc.body.style.overflow;
      backdrop.hidden = false;
      doc.body.style.overflow = "hidden";
      show(match ? Number(match[1]) - 1 : 0);
      window.requestAnimationFrame(() => backdrop.classList.add("reference-award-viewer-open"));
      close.focus();
    };

    triggers.forEach((trigger) => trigger.addEventListener("click", () => openViewer(trigger)));
    close.addEventListener("click", closeViewer);
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) closeViewer();
    });
    backdrop.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeViewer();
      if (event.key === "ArrowLeft") show(index - 1);
      if (event.key === "ArrowRight") show(index + 1);
    });
  }

  function initStudentJourney() {
    const journey = Array.from(doc.querySelectorAll("main section")).find((section) =>
      /STEP 1/i.test(section.textContent) &&
      /Comprehensive support for your International Education journey/i.test(section.textContent),
    );
    if (!journey) return;

    const headings = Array.from(journey.querySelectorAll("h3")).filter((heading) =>
      heading.closest(".absolute.z-10") || heading.closest(".flex.items-start"),
    );
    const stepOrder = new Map();
    headings.forEach((heading) => {
      const card = heading.closest(".absolute.z-10") ||
        heading.closest(".flex.items-start");
      const title = heading.textContent.trim();
      if (!card || !title) return;
      if (!stepOrder.has(title)) stepOrder.set(title, stepOrder.size);
      const step = stepOrder.get(title);
      card.dataset.referenceJourneyStep = String(step + 1);
      card.classList.add("reference-journey-step");
      card.setAttribute("role", "button");
      card.setAttribute("aria-pressed", "false");
      card.setAttribute("aria-label", `${title}, step ${step + 1}`);
      card.tabIndex = 0;
    });
    const cards = Array.from(journey.querySelectorAll("[data-reference-journey-step]"));
    if (stepOrder.size !== 6 || !cards.length) return;

    const connectorPaths = Array.from(journey.querySelectorAll("svg path")).filter((path) =>
      path.getAttribute("d") === "M 0 380 C 370 210, 960 360, 1200 180",
    );
    connectorPaths.forEach((path) => {
      const length = path.getTotalLength();
      path.dataset.referenceJourneyConnector = "true";
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = `${length}`;
    });

    let activeStep = 0;
    const activateStep = (step) => {
      activeStep = Math.max(0, Math.min(5, step));
      cards.forEach((card) => {
        const active = Number(card.dataset.referenceJourneyStep) === activeStep + 1;
        card.classList.toggle("reference-journey-step-active", active);
        card.setAttribute("aria-pressed", String(active));
      });
      connectorPaths.forEach((path) => {
        const length = path.getTotalLength();
        path.style.strokeDashoffset = `${length * (1 - (activeStep + 1) / 6)}`;
      });
      journey.dataset.referenceJourneyActive = String(activeStep + 1);
    };

    cards.forEach((card) => {
      const step = Number(card.dataset.referenceJourneyStep) - 1;
      card.addEventListener("click", () => activateStep(step));
      card.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        activateStep(step);
      });
    });

    let scrollScheduled = false;
    window.addEventListener("scroll", () => {
      if (scrollScheduled) return;
      scrollScheduled = true;
      window.requestAnimationFrame(() => {
        scrollScheduled = false;
        const rect = journey.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
        const progress = Math.max(
          0,
          Math.min(0.999, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)),
        );
        activateStep(Math.floor(progress * 6));
      });
    }, { passive: true });

    activateStep(0);
  }

  function initCredentialHover() {
    const headings = Array.from(doc.querySelectorAll("main h1, main h2, main h3")).filter((heading) =>
      /affiliation|accreditation/i.test(heading.textContent),
    );
    const visited = new Set();
    const makeFocusable = (element, label) => {
      if (!element || visited.has(element)) return;
      visited.add(element);
      element.classList.add("reference-credential-logo");
      element.tabIndex = 0;
      element.setAttribute("role", "group");
      if (label) element.setAttribute("aria-label", label);
    };

    headings.forEach((heading) => {
      let container = heading.parentElement;
      while (
        container &&
        container !== doc.querySelector("main") &&
        !container.querySelector("img[alt], iframe[title]")
      ) {
        container = container.parentElement;
      }
      if (!container) return;
      container.querySelectorAll("img[alt]").forEach((image) =>
        makeFocusable(image.parentElement, image.alt.trim()),
      );
      container.querySelectorAll("iframe[title]").forEach((frame) => {
        makeFocusable(frame.parentElement, frame.title.trim());
        frame.tabIndex = -1;
        frame.setAttribute("aria-hidden", "true");
      });
    });
  }

  function initVideoCards() {
    doc.querySelectorAll("iframe[title]").forEach((frame) => {
      if (!/video|youtube/i.test(frame.title) || frame.dataset.referenceVideoReady) return;
      const card = frame.parentElement;
      if (!card) return;
      frame.dataset.referenceVideoReady = "true";
      frame.tabIndex = -1;
      frame.setAttribute("aria-hidden", "true");
      card.classList.add("reference-video-frame");
      card.tabIndex = 0;
      card.setAttribute("role", "group");
      card.setAttribute(
        "aria-label",
        `${frame.title}: Video unavailable in local preview`,
      );
      const status = doc.createElement("div");
      status.className = "reference-video-unavailable";
      status.setAttribute("role", "status");
      status.textContent = "Video unavailable in local preview";
      card.appendChild(status);
    });
  }

  function initLocalForms() {
    doc.querySelectorAll("form").forEach((form, formIndex) => {
      if (form.dataset.referenceLocalForm) return;
      form.dataset.referenceLocalForm = "true";
      form.noValidate = true;

      const controls = Array.from(form.querySelectorAll("input, select, textarea"))
        .filter((control) => !["button", "submit", "reset"].includes(control.type));
      const fields = controls.map((control, fieldIndex) => {
        const labelText = Array.from(control.labels || [])
          .map((label) => label.textContent.trim())
          .join(" ");
        let required = control.required || control.getAttribute("aria-required") === "true" ||
          /\*/.test(labelText);
        if (!required && control.tagName === "SELECT") {
          const fieldLabel = control.closest(".space-y-2");
          required = /\*/.test((fieldLabel && fieldLabel.innerText) || "");
        }
        control.dataset.referenceRequired = String(required);
        const error = doc.createElement("span");
        error.className = "reference-form-error";
        error.id = `reference-form-${formIndex}-error-${fieldIndex}`;
        error.hidden = true;
        error.setAttribute("aria-live", "polite");
        const field = control.closest(".space-y-2") || control.parentElement || form;
        field.appendChild(error);
        const describedBy = (control.getAttribute("aria-describedby") || "")
          .split(/\s+/).filter(Boolean);
        describedBy.push(error.id);
        control.setAttribute("aria-describedby", Array.from(new Set(describedBy)).join(" "));
        const selectTrigger = control.tagName === "SELECT" &&
          control.parentElement.querySelector("button");
        return { control, error, required, focusTarget: selectTrigger || control };
      });

      const success = doc.createElement("p");
      success.className = "reference-form-success";
      success.hidden = true;
      success.setAttribute("role", "status");
      success.textContent = "Submission received locally. No information was sent.";
      const note = doc.createElement("p");
      note.className = "reference-form-preview-note";
      note.textContent = "Submissions are disabled in this preview.";
      form.append(success, note);

      const messageFor = ({ control, required }) => {
        const value = control.value.trim();
        if (required && !value) {
          return control.tagName === "SELECT" ? "Select an option." : "This field is required.";
        }
        if (!value) return "";
        if (control.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return "Enter a valid email address.";
        }
        if (control.type === "tel") {
          const digits = value.replace(/[+\s().-]/g, "");
          if (!/^\d{7,15}$/.test(digits)) return "Enter a valid phone number.";
        }
        return "";
      };
      const updateError = (field) => {
        const message = messageFor(field);
        field.error.textContent = message;
        field.error.hidden = !message;
        field.control.setAttribute("aria-invalid", String(Boolean(message)));
        return message;
      };

      fields.forEach((field) => {
        field.control.addEventListener("input", () => {
          if (!field.error.hidden) updateError(field);
        });
        field.control.addEventListener("change", () => {
          if (!field.error.hidden) updateError(field);
        });
      });
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        success.hidden = true;
        const invalidFields = fields.filter((field) => updateError(field));
        if (invalidFields.length) {
          invalidFields[0].focusTarget.focus();
          return;
        }
        success.hidden = false;
      });
    });
  }

  function updateOfficeMapPlaceholder(panel, address) {
    const frame = panel.querySelector('iframe[title*="map" i]');
    if (!frame) return;
    let placeholder = frame.parentElement.querySelector("[data-reference-office-map-placeholder]");
    if (!placeholder) {
      placeholder = doc.createElement("div");
      placeholder.className = "reference-office-map-placeholder";
      placeholder.dataset.referenceOfficeMapPlaceholder = "true";
      placeholder.setAttribute("role", "region");
      placeholder.setAttribute("aria-label", "Office address");
      placeholder.setAttribute("aria-live", "polite");
      const label = doc.createElement("span");
      label.className = "reference-office-map-label";
      label.textContent = panel.querySelector("dt")?.textContent.trim() || "";
      const value = doc.createElement("span");
      value.dataset.referenceOfficeAddress = "true";
      placeholder.append(label, value);
      frame.parentElement.appendChild(placeholder);
      frame.tabIndex = -1;
      frame.setAttribute("aria-hidden", "true");
      frame.hidden = true;
    }
    const value = placeholder.querySelector("[data-reference-office-address]");
    if (value) value.textContent = address;
  }

  function initOfficeTabs() {
    const roleTabs = Array.from(doc.querySelectorAll('[role="tab"]')).filter((tab) =>
      /office/i.test(tab.textContent || ""),
    );
    const cardTabs = Array.from(doc.querySelectorAll("h3")).filter((heading) =>
      /Office$/i.test((heading.textContent || "").trim()),
    ).map((heading) => heading.closest("div.p-4") || heading.parentElement).filter(Boolean);
    const tabs = roleTabs.length ? roleTabs : cardTabs;
    if (tabs.length < 2) return;
    const addresses = new Map();
    doc.querySelectorAll("footer span.font-semibold").forEach((label) => {
      const office = label.textContent.trim();
      const address = label.parentElement &&
        label.parentElement.querySelector("a p");
      if (/Office$/i.test(office) && address && address.textContent.trim()) {
        addresses.set(office, address.textContent.trim());
      }
    });
    const initialPanel = doc.querySelector('[role="tabpanel"]');
    const initialAddress = initialPanel && initialPanel.querySelector("dd");
    if (initialPanel && initialAddress) {
      updateOfficeMapPlaceholder(initialPanel, initialAddress.textContent.trim());
    }

    tabs.forEach((tab, tabIndex) => {
      if (tab.dataset.referenceOfficeTab) return;
      tab.dataset.referenceOfficeTab = "true";
      tab.setAttribute("role", "tab");
      const activeInitially = tab.getAttribute("aria-selected") === "true" ||
        (!tabs.some((candidate) => candidate.getAttribute("aria-selected") === "true") && tabIndex === 0);
      tab.setAttribute("aria-selected", String(activeInitially));
      tab.tabIndex = activeInitially ? 0 : -1;
      tab.addEventListener("click", () => {
        tabs.forEach((candidate, candidateIndex) => {
          const active = candidateIndex === tabIndex;
          candidate.setAttribute("aria-selected", String(active));
          candidate.tabIndex = active ? 0 : -1;
          if (!candidate.hasAttribute("role")) candidate.setAttribute("role", "tab");
          candidate.classList.toggle("bg-rose-50", active);
          candidate.classList.toggle("bg-slate-50", !active);
        });

        const tablist = tab.closest('[role="tablist"]');
        const panels = tablist
          ? Array.from(tablist.parentElement.querySelectorAll('[role="tabpanel"]'))
          : Array.from(doc.querySelectorAll('[role="tabpanel"]'));
        if (panels.length === tabs.length) {
          panels.forEach((panel, panelIndex) => {
            panel.hidden = panelIndex !== tabIndex;
          });
        } else {
          panels.forEach((panel) => {
            panel.hidden = false;
          });
          const panel = panels[0];
          const office = tab.textContent.trim();
          const address = addresses.get(office);
          if (panel && address) {
            const heading = panel.querySelector("h3");
            const addressField = panel.querySelector("dd");
            if (heading) heading.textContent = office;
            if (addressField) addressField.textContent = address;
            updateOfficeMapPlaceholder(panel, address);
            const directions = Array.from(panel.querySelectorAll('a[href]')).find((link) =>
              /maps\/search/i.test(link.href),
            );
            if (directions) {
              const target = new URL(directions.href);
              target.searchParams.set("query", address);
              directions.href = target.toString();
            }
          }
        }
      });
    });
  }

  function initDisclosures() {
    doc.querySelectorAll("details").forEach((disclosure) => {
      disclosure.classList.add("reference-disclosure");
    });

    doc.querySelectorAll("button[aria-controls][aria-expanded]").forEach((trigger) => {
      const panel = doc.getElementById(trigger.getAttribute("aria-controls"));
      if (
        !panel ||
        trigger.getAttribute("role") === "combobox" ||
        trigger.classList.contains("reference-drawer-submenu-toggle")
      ) {
        return;
      }
      if (trigger.dataset.referenceDisclosure) return;
      trigger.dataset.referenceDisclosure = "true";
      trigger.addEventListener("click", () => {
        const expanded = trigger.getAttribute("aria-expanded") === "true";
        trigger.setAttribute("aria-expanded", String(!expanded));
        panel.hidden = expanded;
      });
    });
  }

  function initHoverFeedback() {
    doc.querySelectorAll("main a[href], main button").forEach((element) => {
      element.classList.add("reference-hover-target");
      const card = element.closest(".group");
      if (card && card.contains(element)) card.classList.add("reference-hover-card");
    });
  }

  function activate() {
    initHero();
    initReveals();
    initCounters();
    initTypewriter();
    initDropdowns();
    initMobileMenu();
    initSwiperCarousels();
    initTestimonialTabs();
    initEventListingCarousel();
    initMarquees();
    initCursorBlink();
    initBackToTop();
    initAwardViewer();
    initStudentJourney();
    initCredentialHover();
    initVideoCards();
    initLocalForms();
    initOfficeTabs();
    initDisclosures();
    initHoverFeedback();
    root.classList.add("reference-motion-active");
    window.clearTimeout(activationFallback);
  }

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", activate, { once: true });
  } else {
    activate();
  }

  reduceMotion.addEventListener("change", (event) => {
    if (event.matches) {
      pendingReveals.forEach((reveal, element) => {
        if (revealObserver) revealObserver.unobserve(element);
        reveal();
      });
      pendingReveals.clear();
    }
    motionPreferenceHandlers.forEach((handler) => handler(event.matches));
  });
})();
