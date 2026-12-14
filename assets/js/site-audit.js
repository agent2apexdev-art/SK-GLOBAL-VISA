(function () {
  "use strict";

  var destinationOptions = [
    "USA",
    "UK",
    "Australia",
    "Canada",
    "China",
    "Malaysia",
    "Hungary",
    "Europe",
    "Malta",
    "Cyprus"
  ];

  function prepareAboutMenus(root) {
    Array.prototype.forEach.call(root.querySelectorAll("nav div.relative.group"), function (menu) {
      var trigger = Array.prototype.find.call(menu.children, function (child) {
        return child.tagName === "A" && /about/i.test(child.textContent);
      });
      var panel = Array.prototype.find.call(menu.children, function (child) {
        return child !== trigger && child.querySelector("a[href]");
      });

      if (!trigger || !panel) return;
      menu.setAttribute("data-site-about-menu", "");
      menu.classList.add("site-about-menu");
      trigger.setAttribute("data-site-about-trigger", "");
      trigger.setAttribute("aria-haspopup", "true");
      if (!trigger.hasAttribute("aria-expanded")) trigger.setAttribute("aria-expanded", "false");
      panel.setAttribute("data-site-about-panel", "");
    });
  }

  function initializeAboutMenuEvents() {
    if (document.documentElement.getAttribute("data-site-about-events") === "true") return;
    document.documentElement.setAttribute("data-site-about-events", "true");

    function findMenu(target) {
      return target && target.closest ? target.closest("[data-site-about-menu]") : null;
    }

    function openMenu(menu) {
      if (!menu) return;
      window.clearTimeout(menu.siteAboutCloseTimer);
      menu.siteAboutCloseTimer = null;
      menu.classList.add("site-about-open");
      menu.setAttribute("data-reference-open", "true");
      var trigger = menu.querySelector("[data-site-about-trigger]");
      if (trigger) trigger.setAttribute("aria-expanded", "true");
    }

    function closeMenu(menu) {
      if (!menu) return;
      window.clearTimeout(menu.siteAboutCloseTimer);
      menu.siteAboutCloseTimer = window.setTimeout(function () {
        menu.classList.remove("site-about-open");
        menu.setAttribute("data-reference-open", "false");
        var trigger = menu.querySelector("[data-site-about-trigger]");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      }, 160);
    }

    document.addEventListener("pointerover", function (event) {
      var menu = findMenu(event.target);
      if (menu && !menu.contains(event.relatedTarget)) openMenu(menu);
    });
    document.addEventListener("pointerout", function (event) {
      var menu = findMenu(event.target);
      if (menu && !menu.contains(event.relatedTarget)) closeMenu(menu);
    });
    document.addEventListener("focusin", function (event) {
      openMenu(findMenu(event.target));
    });
    document.addEventListener("focusout", function (event) {
      var menu = findMenu(event.target);
      if (menu && !menu.contains(event.relatedTarget)) closeMenu(menu);
    });
    document.addEventListener("keydown", function (event) {
      var trigger = event.target.closest && event.target.closest("[data-site-about-trigger]");
      var menu = findMenu(event.target);
      if (trigger && (event.key === "ArrowDown" || event.key === " ")) {
        event.preventDefault();
        openMenu(menu);
        var firstLink = menu.querySelector("[data-site-about-panel] a[href]");
        if (firstLink) firstLink.focus();
      } else if (menu && event.key === "Escape") {
        event.preventDefault();
        menu.classList.remove("site-about-open");
        menu.setAttribute("data-reference-open", "false");
        var topLink = menu.querySelector("[data-site-about-trigger]");
        if (topLink) {
          topLink.setAttribute("aria-expanded", "false");
          topLink.focus();
        }
      }
    });
  }

  function initializeMobileNavigation() {
    var header = document.querySelector("header");
    if (!header) return;
    header.classList.add("site-audit-header");
    prepareAboutMenus(header);
    initializeAboutMenuEvents();
    if ("MutationObserver" in window) {
      var observer = new MutationObserver(function () {
        var currentHeader = document.querySelector("header");
        if (currentHeader) prepareAboutMenus(currentHeader);
      });
      observer.observe(header, { childList: true, subtree: true });
    }
  }

  function initializeAssistAnimations() {
    var sections = Array.prototype.filter.call(document.querySelectorAll("section"), function (section) {
      return Array.prototype.some.call(section.querySelectorAll("h1, h2, h3"), function (heading) {
        return /let us assist you/i.test(heading.textContent);
      });
    });
    if (!sections.length) return;

    sections.forEach(function (section) {
      section.classList.add("site-assist-reveal-ready");

      function getTextNodes(container) {
        if (!container) return [];
        return container.matches("h1, h2, h3, h4, p")
          ? [container]
          : Array.prototype.slice.call(container.querySelectorAll("h1, h2, h3, h4, p"));
      }

      function decorate(container) {
        var textNodes = getTextNodes(container);
        textNodes.forEach(function (node, index) {
          var isNew = !node.classList.contains("site-assist-text");
          node.classList.add("site-assist-text");
          node.style.setProperty("--site-assist-delay", index * 75 + "ms");
          if (isNew) {
            var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            node.style.setProperty(
              "transition",
              reducedMotion
                ? "none"
                : "opacity 520ms cubic-bezier(0.22, 0.61, 0.36, 1), transform 520ms cubic-bezier(0.22, 0.61, 0.36, 1)",
              "important"
            );
            node.style.setProperty("transition-delay", index * 75 + "ms", "important");
            node.style.setProperty("opacity", "0", "important");
            node.style.setProperty(
              "transform",
              window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "none" : "translateY(12px)",
              "important"
            );
          }
        });
        return textNodes;
      }

      function reveal(container) {
        var textNodes = decorate(container);
        if (!textNodes.length || textNodes.every(function (node) {
          return node.classList.contains("site-assist-visible");
        })) return;
        window.requestAnimationFrame(function () {
          textNodes.forEach(function (node) {
            node.classList.add("site-assist-visible");
            node.style.setProperty("opacity", "1", "important");
            node.style.setProperty(
              "transform",
              window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "none" : "translateY(0)",
              "important"
            );
          });
        });
      }

      function prepareCards() {
        var cards = Array.prototype.map.call(section.querySelectorAll("h4"), function (heading) {
          return heading.closest(".flex.items-start");
        }).filter(Boolean);
        cards = cards.concat(Array.prototype.slice.call(section.querySelectorAll("[role='tabpanel']")));
        cards = cards.filter(function (card, index) {
          return cards.indexOf(card) === index;
        });
        cards.forEach(function (card) {
          card.classList.add("site-assist-card");
          decorate(card);
        });
        return cards;
      }

      var cards = prepareCards();
      function revealVisibleCards() {
        cards.forEach(function (card) {
          var bounds = card.getBoundingClientRect();
          if (bounds.top < window.innerHeight * 0.9 && bounds.bottom > 0) reveal(card);
        });
      }
      window.addEventListener("scroll", revealVisibleCards, { passive: true });
      window.addEventListener("resize", revealVisibleCards);
      revealVisibleCards();

      section.addEventListener("click", function (event) {
        var tab = event.target.closest("[role='tab'], [aria-selected='true']");
        if (tab && section.contains(tab)) {
          var panel = tab.getAttribute("aria-controls")
            ? document.getElementById(tab.getAttribute("aria-controls"))
            : tab.closest("[role='tabpanel']");
          if (panel) reveal(panel);
        }
        var card = event.target.closest(".site-assist-card");
        if (card && section.contains(card)) {
          var textNodes = decorate(card);
          textNodes.forEach(function (node) {
            node.classList.remove("site-assist-visible");
            node.style.setProperty("opacity", "0", "important");
            node.style.setProperty(
              "transform",
              window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "none" : "translateY(12px)",
              "important"
            );
          });
          void card.offsetWidth;
          window.requestAnimationFrame(function () {
            textNodes.forEach(function (node) {
              node.classList.add("site-assist-visible");
              node.style.setProperty("opacity", "1", "important");
              node.style.setProperty(
                "transform",
                window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "none" : "translateY(0)",
                "important"
              );
            });
          });
        }
      });
    });
  }

  function optionsFor(type, existing) {
    var options;
    if (type === "country") {
      options = destinationOptions.slice();
    } else if (type === "english") {
      options = ["IELTS", "TOEFL iBT", "PTE Academic", "Duolingo", "Medium of Instruction", "Not taken yet"];
    } else {
      options = ["SSC / O-Level", "HSC / A-Level", "Diploma", "Bachelor's", "Master's", "Other"];
    }
    existing.forEach(function (value) {
      if (value && options.indexOf(value) === -1) options.push(value);
    });
    return options;
  }

  function initializeDropdown(trigger, type) {
    if (trigger.getAttribute("data-site-dropdown-ready") === "true") return;
    var root = trigger.closest(".space-y-2") || trigger.parentElement;
    if (!root) return;
    var label = root.querySelector("label");
    var select = root.querySelector("select");
    if (!select) {
      select = document.createElement("select");
      select.className = "site-native-select";
      select.tabIndex = -1;
      select.setAttribute("aria-hidden", "true");
      root.appendChild(select);
    }
    var existingValues = Array.prototype.map.call(select.options, function (option) {
      return option.value || option.textContent.trim();
    }).filter(function (value) {
      return value && !/^(select|choose)/i.test(value);
    });
    var options = optionsFor(type, existingValues);
    var placeholder = type === "country" ? "Select a country" : "Select an option";
    select.innerHTML = '<option value="">' + placeholder + "</option>";
    options.forEach(function (value) {
      var option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
    select.required = true;
    select.name = type === "country" ? "country" : type === "english" ? "englishProficiency" : "lastEducation";
    if (label && label.tagName === "LABEL") label.htmlFor = select.id || (select.id = "site-" + select.name + "-" + Math.random().toString(36).slice(2, 8));

    root.classList.add("site-dropdown-field");
    trigger.setAttribute("data-site-dropdown-ready", "true");
    trigger.setAttribute("role", "combobox");
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-autocomplete", "none");
    trigger.tabIndex = 0;
    var id = trigger.id || "site-" + select.name + "-trigger";
    trigger.id = id;
    var list = document.createElement("div");
    list.className = "site-dropdown-listbox";
    list.id = id + "-options";
    list.setAttribute("role", "listbox");
    list.hidden = true;
    trigger.setAttribute("aria-controls", list.id);

    var buttons = [];
    var activeIndex = -1;
    options.forEach(function (value, index) {
      var optionButton = document.createElement("button");
      optionButton.type = "button";
      optionButton.className = "site-dropdown-option";
      optionButton.id = id + "-option-" + index;
      optionButton.setAttribute("role", "option");
      optionButton.setAttribute("aria-selected", "false");
      optionButton.dataset.value = value;
      optionButton.textContent = value;
      optionButton.addEventListener("click", function () {
        select.value = value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        var valueNode = trigger.querySelector("span");
        if (valueNode) valueNode.textContent = value;
        else trigger.textContent = value;
        list.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        trigger.setAttribute("aria-invalid", "false");
        activeIndex = -1;
        trigger.removeAttribute("aria-activedescendant");
        buttons.forEach(function (button) {
          button.setAttribute("aria-selected", button === optionButton ? "true" : "false");
        });
        trigger.focus();
      });
      buttons.push(optionButton);
      list.appendChild(optionButton);
    });
    root.appendChild(list);

    function setOpen(open, index) {
      list.hidden = !open;
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && buttons.length) {
        var selectedIndex = options.indexOf(select.value);
        activeIndex = typeof index === "number" ? index : selectedIndex >= 0 ? selectedIndex : 0;
        activeIndex = Math.max(0, Math.min(activeIndex, buttons.length - 1));
        buttons.forEach(function (button) {
          button.classList.remove("site-dropdown-active");
        });
        buttons[activeIndex].classList.add("site-dropdown-active");
        trigger.setAttribute("aria-activedescendant", buttons[activeIndex].id);
        buttons[activeIndex].scrollIntoView({ block: "nearest" });
      } else {
        activeIndex = -1;
        trigger.removeAttribute("aria-activedescendant");
      }
    }

    trigger.addEventListener("click", function () {
      setOpen(list.hidden);
    });
    trigger.addEventListener("keydown", function (event) {
      var selectedIndex = options.indexOf(select.value);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        var baseIndex = activeIndex >= 0 ? activeIndex : selectedIndex >= 0 ? selectedIndex : 0;
        var next = (baseIndex + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
        setOpen(true, next);
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        setOpen(true, event.key === "Home" ? 0 : options.length - 1);
      } else if (event.key === "Enter" || event.key === " ") {
        if (list.hidden) {
          event.preventDefault();
          setOpen(true);
        } else {
          event.preventDefault();
          var active = list.querySelector(".site-dropdown-active");
          if (active) active.click();
        }
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    });
    list.addEventListener("keydown", function (event) {
      var selectedIndex = options.indexOf(select.value);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        var baseIndex = activeIndex >= 0 ? activeIndex : selectedIndex >= 0 ? selectedIndex : 0;
        setOpen(true, (baseIndex + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
      } else if (event.key === "Enter" && activeIndex >= 0) {
        event.preventDefault();
        buttons[activeIndex].click();
      } else if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        trigger.focus();
      }
    });
    document.addEventListener("pointerdown", function (event) {
      if (!root.contains(event.target)) setOpen(false);
    });
  }

  function initializeFormDropdowns() {
    Array.prototype.forEach.call(document.querySelectorAll("button[role='combobox']"), function (trigger) {
      if (trigger.getAttribute("data-site-dropdown-ready") === "true") return;
      var label = (trigger.closest(".space-y-2") || trigger.parentElement).querySelector("label");
      var text = label ? label.textContent : "";
      var type = /country/i.test(text) ? "country"
        : /english proficiency/i.test(text) ? "english"
          : /last education/i.test(text) ? "education" : null;
      if (!type) return;
      if (type === "country" && trigger.id === "eligibility-country-trigger") return;
      initializeDropdown(trigger, type);
    });
  }

  function initializePreviewForms() {
    Array.prototype.forEach.call(document.querySelectorAll("form"), function (form) {
      if (form.getAttribute("data-site-preview-ready") === "true") return;
      form.setAttribute("data-site-preview-ready", "true");
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var status = form.querySelector(".site-preview-status");
        if (!status) {
          status = document.createElement("p");
          status.className = "site-preview-status";
          status.setAttribute("role", "status");
          status.setAttribute("aria-live", "polite");
          form.appendChild(status);
        }
        status.textContent = "Preview only — your information has not been sent.";
      });
    });
  }

  function initialize() {
    initializeMobileNavigation();
    initializeAssistAnimations();
    initializeFormDropdowns();
    initializePreviewForms();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
