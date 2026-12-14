/*
 * inline-reveal.js
 *
 * The pages were exported from a React/Next.js app. Elements that were meant to
 * animate in on scroll (framer-motion "whileInView") were saved with their
 * starting state baked into the HTML, e.g.  style="opacity:0;transform:translateY(30px)".
 * The React runtime that would normally flip them to visible is not part of the
 * static export, so they stayed invisible forever (hero text, headings, cards).
 *
 * This script does that job with plain JavaScript: it finds every element that
 * starts hidden through an inline style and fades/slides it in when it scrolls
 * into view. No dependencies, works on any static host (GitHub Pages included).
 */
(function () {
  "use strict";

  var EASE = "cubic-bezier(.22,.61,.36,1)";
  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function startsHidden(el) {
    var style = el.getAttribute("style") || "";
    return /(?:^|;)\s*opacity\s*:\s*0(?:\.0+)?\s*(?:;|$)/i.test(style);
  }

  function reveal(el, delay, animate) {
    var hadTransform = /(?:^|;)\s*transform\s*:/i.test(el.getAttribute("style") || "");
    if (animate && !reduceMotion) {
      el.style.transition =
        "opacity 700ms " + EASE + " " + delay + "ms, transform 700ms " + EASE + " " + delay + "ms";
    } else {
      el.style.transition = "none";
    }
    el.style.opacity = "1";
    if (hadTransform) el.style.transform = "none";
    el.setAttribute("data-inline-revealed", "true");
  }

  // Headings are animated by reference_motion.js (word/letter wave). If their
  // wrapper faded in on top of that, the wave would play unseen, so wrappers
  // that contain a heading (and the heading itself) appear instantly instead.
  function isHeadingRelated(el) {
    return el.tagName === "H1" || !!el.querySelector("h1") || !!el.closest("h1");
  }

  function init() {
    var targets = Array.prototype.filter.call(
      document.querySelectorAll('[style*="opacity"]'),
      startsHidden
    );
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (el) { reveal(el, 0, false); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      var visible = entries
        .filter(function (e) { return e.isIntersecting; })
        .map(function (e) { return e.target; })
        .sort(function (a, b) {
          return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
        });
      visible.forEach(function (el, i) {
        observer.unobserve(el);
        if (isHeadingRelated(el)) {
          reveal(el, 0, false);
        } else {
          reveal(el, Math.min(i * 110, 550), true);
        }
      });
    }, { threshold: 0, rootMargin: "0px 0px -6% 0px" });

    targets.forEach(function (el) { observer.observe(el); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
