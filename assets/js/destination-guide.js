(function () {
  "use strict";

  var targetWindow =
    window.parent && window.parent !== window ? window.parent : window;
  var targetDocument = targetWindow.document;

  function initDestinationGuide() {
    var root = targetDocument.querySelector("[data-destination-guide]");
    if (!root || root.dataset.destinationGuideReady === "true") return;
    root.dataset.destinationGuideReady = "true";

    var header = targetDocument.querySelector("header");
    var chips = root.querySelector("[data-destination-guide-chips]");
    var chipLinks = Array.prototype.slice.call(
      root.querySelectorAll("[data-destination-guide-chip]"),
    );
    var sections = Array.prototype.slice.call(
      root.querySelectorAll("[data-destination-guide-section]"),
    );
    var pinnedSectionId = null;
    var alignmentTimer = null;

    function setOffsets() {
      var headerHeight = header ? Math.round(header.getBoundingClientRect().height) : 0;
      var chipHeight = chips ? Math.round(chips.getBoundingClientRect().height) : 64;
      targetDocument.documentElement.style.setProperty(
        "--destination-guide-header-height",
        headerHeight + "px",
      );
      targetDocument.documentElement.style.setProperty(
        "--destination-guide-chip-height",
        chipHeight + "px",
      );
      root.style.setProperty("--destination-guide-header-height", headerHeight + "px");
      root.style.setProperty("--destination-guide-chip-height", chipHeight + "px");
    }

    function setActive(id) {
      chipLinks.forEach(function (link) {
        var active = link.getAttribute("href") === "#" + id;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    function visibleSections() {
      return sections.filter(function (section) {
        return !section.hidden && getComputedStyle(section).display !== "none";
      });
    }

    function syncHiddenChips() {
      chipLinks.forEach(function (link) {
        var id = link.getAttribute("href").slice(1);
        var section = targetDocument.getElementById(id);
        link.hidden = !section || section.hidden || getComputedStyle(section).display === "none";
      });
    }

    function sectionOffset(section) {
      setOffsets();
      var headerHeight =
        parseFloat(
          targetWindow.getComputedStyle(targetDocument.documentElement).getPropertyValue(
            "--destination-guide-header-height",
          ),
        ) || 0;
      var chipHeight =
        parseFloat(
          targetWindow.getComputedStyle(targetDocument.documentElement).getPropertyValue(
            "--destination-guide-chip-height",
          ),
        ) || 64;
      return (
        section.getBoundingClientRect().top +
        targetWindow.scrollY -
        headerHeight -
        chipHeight -
        16
      );
    }

    function sectionAtPosition() {
      var visible = visibleSections();
      if (!visible.length) return null;
      setOffsets();
      var headerHeight =
        parseFloat(
          targetWindow.getComputedStyle(targetDocument.documentElement).getPropertyValue(
            "--destination-guide-header-height",
          ),
        ) || 0;
      var chipHeight =
        parseFloat(
          targetWindow.getComputedStyle(targetDocument.documentElement).getPropertyValue(
            "--destination-guide-chip-height",
          ),
        ) || 64;
      var boundary = targetWindow.scrollY + headerHeight + chipHeight + 16;
      var active = visible[0];
      visible.forEach(function (section) {
        if (section.getBoundingClientRect().top + targetWindow.scrollY <= boundary) {
          active = section;
        }
      });
      return active;
    }

    function updateActiveFromPosition() {
      var active = sectionAtPosition();
      if (active) setActive(active.id);
    }

    function alignPinnedSection() {
      if (!pinnedSectionId) return;
      var target = targetDocument.getElementById(pinnedSectionId);
      if (!target) return;
      var top = Math.max(0, sectionOffset(target));
      if (Math.abs(targetWindow.scrollY - top) > 1) {
        targetWindow.scrollTo({ top: top, behavior: "instant" });
      }
    }

    function handleScroll() {
      if (pinnedSectionId) {
        setActive(pinnedSectionId);
        targetWindow.clearTimeout(alignmentTimer);
        alignmentTimer = targetWindow.setTimeout(alignPinnedSection, 180);
        return;
      }
      updateActiveFromPosition();
    }

    function releasePin() {
      if (!pinnedSectionId) return;
      pinnedSectionId = null;
      targetWindow.clearTimeout(alignmentTimer);
      updateActiveFromPosition();
    }

    function jumpToSection(event) {
      var link = event.currentTarget;
      if (link.hidden) return;
      event.preventDefault();
      var id = link.getAttribute("href").slice(1);
      var target = targetDocument.getElementById(id);
      if (!target) return;
      var top = sectionOffset(target);
      var reduceMotion = targetWindow
        .matchMedia("(prefers-reduced-motion: reduce)")
        .matches;
      pinnedSectionId = id;
      setActive(id);
      targetWindow.scrollTo({
        top: Math.max(0, top),
        behavior: reduceMotion ? "auto" : "smooth",
      });
      if (targetWindow.history.replaceState)
        targetWindow.history.replaceState(null, "", "#" + id);
    }

    syncHiddenChips();
    setOffsets();
    updateActiveFromPosition();

    chipLinks.forEach(function (link) {
      link.addEventListener("click", jumpToSection);
    });

    targetWindow.addEventListener("scroll", handleScroll, { passive: true });
    targetWindow.addEventListener("wheel", releasePin, { passive: true });
    targetWindow.addEventListener("touchstart", releasePin, { passive: true });
    targetDocument.addEventListener("pointerdown", releasePin, { passive: true });
    targetDocument.addEventListener("keydown", function (event) {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
        releasePin();
      }
    });

    targetWindow.addEventListener("resize", function () {
      setOffsets();
      updateActiveFromPosition();
    });

    targetWindow.addEventListener("load", function () {
      setOffsets();
      updateActiveFromPosition();
    });
  }

  if (targetDocument.readyState === "loading") {
    targetDocument.addEventListener("DOMContentLoaded", initDestinationGuide);
  } else {
    initDestinationGuide();
  }
})();
