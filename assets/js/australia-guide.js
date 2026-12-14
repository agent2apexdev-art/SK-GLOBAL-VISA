(function () {
  "use strict";

  function initializeAustraliaGuide() {
    var page = document.querySelector("main.australia-guide-page");
    if (!page || page.dataset.australiaGuideReady === "true") return;
    page.dataset.australiaGuideReady = "true";
    var destinationCountry = page.getAttribute("data-destination-country") || "Australia";

    var chipBar = page.querySelector(".destination-guide-chips");
    var contactSection = page.querySelector("#australia-contact");

    function updateChipBarVisibility() {
      if (!chipBar || !contactSection) return;
      var header = document.querySelector("header");
      var stickyOffset =
        (header ? header.getBoundingClientRect().height : 0) +
        chipBar.getBoundingClientRect().height;
      chipBar.classList.toggle(
        "is-after-guide",
        contactSection.getBoundingClientRect().top <= stickyOffset,
      );
    }

    window.addEventListener("scroll", updateChipBarVisibility, { passive: true });
    window.addEventListener("resize", updateChipBarVisibility);
    updateChipBarVisibility();

    var inquiryForm = page.querySelector(".australia-inquiry-form");
    var previewMessage = page.querySelector("[data-australia-preview-message]");
    var previewSubmit = page.querySelector("[data-australia-preview-submit]");

    function showInquiryPreview(event) {
      event.preventDefault();
      previewMessage.textContent = "Preview only; your information has not been sent.";
    }

    if (inquiryForm && previewMessage && previewSubmit) {
      inquiryForm.addEventListener("submit", showInquiryPreview);
      previewSubmit.addEventListener("click", showInquiryPreview);
    }

    var eventTrack = page.querySelector("[data-australia-event-track]");
    var eventCards = eventTrack
      ? Array.prototype.slice.call(eventTrack.children)
      : [];
    var eventIndex = 0;

    function moveEvent(direction) {
      if (!eventTrack || eventCards.length < 2) return;
      eventIndex = (eventIndex + direction + eventCards.length) % eventCards.length;
      var card = eventCards[0];
      var cardWidth = card.getBoundingClientRect().width + parseFloat(getComputedStyle(card).marginRight || "0");
      eventTrack.style.transform = "translateX(" + -eventIndex * cardWidth + "px)";
      eventCards.forEach(function (item, index) {
        item.setAttribute("aria-hidden", index < eventIndex ? "true" : "false");
      });
    }

    page.querySelectorAll("[data-australia-event-direction]").forEach(function (button) {
      button.addEventListener("click", function () {
        moveEvent(Number(button.getAttribute("data-australia-event-direction")));
      });
    });

    var testimonials = {
      students: [
        {
          quote: "Sample testimonial: Clear guidance and steady support made each step of my study planning easier to understand.",
          name: "Sample Student",
          institution: "University not specified",
          country: destinationCountry,
          initials: "SS"
        },
        {
          quote: "Sample testimonial: The information was explained in a helpful way, and I knew what documents to prepare next.",
          name: "Sample Student",
          institution: "University not specified",
          country: destinationCountry,
          initials: "SS"
        },
        {
          quote: "Sample testimonial: I appreciated having a clear overview of course options and the application process.",
          name: "Sample Student",
          institution: "University not specified",
          country: destinationCountry,
          initials: "SS"
        }
      ],
      alumni: [
        {
          quote: "Sample alumni testimonial: Support with planning helped me understand the study pathway and important next steps.",
          name: "Sample Alumni",
          institution: "University not specified",
          country: destinationCountry,
          initials: "SA"
        },
        {
          quote: "Sample alumni testimonial: I received practical guidance while preparing to move forward with my education plans.",
          name: "Sample Alumni",
          institution: "University not specified",
          country: destinationCountry,
          initials: "SA"
        },
        {
          quote: "Sample alumni testimonial: The process felt easier to follow once I had a checklist and a clear timeline.",
          name: "Sample Alumni",
          institution: "University not specified",
          country: destinationCountry,
          initials: "SA"
        }
      ]
    };
    var testimonialIndex = 0;
    var testimonialCategory = "students";
    var testimonialCard = page.querySelector("[data-australia-testimonial-card]");

    function renderTestimonial() {
      if (!testimonialCard) return;
      var item = testimonials[testimonialCategory][testimonialIndex];
      testimonialCard.querySelector("[data-testimonial-quote]").textContent = item.quote;
      testimonialCard.querySelector("[data-testimonial-name]").textContent = item.name;
      testimonialCard.querySelector("[data-testimonial-institution]").textContent = item.institution;
      testimonialCard.querySelector("[data-testimonial-country]").textContent = item.country;
      testimonialCard.querySelector("[data-testimonial-initials]").textContent = item.initials;
      testimonialCard.setAttribute("aria-label", "Sample " + (testimonialIndex + 1) + " of 3");
    }

    page.querySelectorAll("[data-testimonial-category]").forEach(function (button) {
      button.addEventListener("click", function () {
        testimonialCategory = button.getAttribute("data-testimonial-category");
        testimonialIndex = 0;
        page.querySelectorAll("[data-testimonial-category]").forEach(function (tab) {
          tab.setAttribute("aria-pressed", String(tab === button));
        });
        renderTestimonial();
      });
    });

    page.querySelectorAll("[data-testimonial-direction]").forEach(function (button) {
      button.addEventListener("click", function () {
        testimonialIndex =
          (testimonialIndex + Number(button.getAttribute("data-testimonial-direction")) + 3) % 3;
        renderTestimonial();
      });
    });
    renderTestimonial();

    var countryPicker = page.querySelector("[data-country-picker]");
    if (countryPicker) {
      var countrySelect = countryPicker.querySelector("select");
      var countryButton = countryPicker.querySelector("[data-country-trigger]");
      var countryChip = countryPicker.querySelector("[data-country-chip]");
      var countryOptions = countryPicker.querySelector("[data-country-options]");
      var countryRemove = countryPicker.querySelector("[data-country-remove]");

      function setCountry(value) {
        countrySelect.value = value;
        countryChip.hidden = !value;
        countryPicker.querySelector("[data-country-placeholder]").hidden = Boolean(value);
        countryOptions.hidden = true;
        countryButton.setAttribute("aria-expanded", "false");
        countryButton.setAttribute(
          "aria-label",
          value ? "Selected country: " + value + ". Choose a country" : "Choose a country",
        );
        countrySelect.dispatchEvent(new Event("change", { bubbles: true }));
      }

      countryButton.addEventListener("click", function () {
        countryOptions.hidden = !countryOptions.hidden;
        countryButton.setAttribute("aria-expanded", String(!countryOptions.hidden));
      });
      countryOptions.querySelectorAll("button[data-country-value]").forEach(function (option) {
        option.addEventListener("click", function () {
          setCountry(option.getAttribute("data-country-value"));
          countryButton.focus();
        });
      });
      countryRemove.addEventListener("click", function (event) {
        event.stopPropagation();
        setCountry("");
      });
      document.addEventListener("pointerdown", function (event) {
        if (!countryPicker.contains(event.target) && !countryOptions.hidden) {
          countryOptions.hidden = true;
          countryButton.setAttribute("aria-expanded", "false");
        }
      });
      countryButton.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          countryOptions.hidden = true;
          countryButton.setAttribute("aria-expanded", "false");
        } else if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
          event.preventDefault();
          countryOptions.hidden = false;
          countryButton.setAttribute("aria-expanded", "true");
        }
      });
      countryRemove.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setCountry("");
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeAustraliaGuide);
  } else {
    initializeAustraliaGuide();
  }
})();
