(function () {
  "use strict";

  var targetWindow =
    window.parent && window.parent !== window ? window.parent : window;
  var targetDocument = targetWindow.document;

  function initJourneyFlow() {
    var root = targetDocument.querySelector("[data-journey-flow-root]");
    if (!root || root.dataset.journeyFlowReady === "true") return;
    root.dataset.journeyFlowReady = "true";

    var path = root.querySelector("[data-journey-flow-glow]");
    var plane = root.querySelector("[data-journey-flow-plane]");
    var cards = Array.prototype.slice.call(
      root.querySelectorAll("[data-journey-flow-step]"),
    );
    var reduceMotion = targetWindow.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    var observer;
    var frameId = 0;
    var runStart = 0;
    var length = 0;
    var inView = false;

    function setActiveStep(step) {
      cards.forEach(function (card) {
        card.classList.toggle(
          "journey-flow-glow-active",
          Number(card.getAttribute("data-journey-flow-step")) === step,
        );
      });
      root.dataset.journeyFlowActiveStep = String(step);
    }

    function settle() {
      if (path) {
        path.style.strokeDashoffset = "0";
        path.style.opacity = reduceMotion ? "0.35" : "0.28";
        path.dataset.journeyFlowProgress = "1";
      }
      setActiveStep(6);
    }

    function render(now) {
      if (!inView || reduceMotion || !path) return;
      if (!runStart) runStart = now;
      var elapsed = now - runStart;
      var cycle = elapsed % 8000;
      var progress = Math.min(1, cycle / 6000);
      var head = Math.min(1, progress * 1.16);
      path.style.strokeDashoffset = String(
        length * (0.16 - head),
      );
      path.dataset.journeyFlowProgress = progress.toFixed(4);

      if (cycle < 6000) {
        path.style.opacity = "0.92";
        setActiveStep(Math.min(6, Math.floor(head / 0.18) + 1));
        if (plane) plane.classList.remove("journey-flow-plane-glow");
      } else if (cycle < 7000) {
        path.style.opacity = "0";
        setActiveStep(6);
        if (plane) plane.classList.add("journey-flow-plane-glow");
      } else {
        path.style.opacity = "0";
        setActiveStep(0);
        if (plane) plane.classList.remove("journey-flow-plane-glow");
      }

      frameId = targetWindow.requestAnimationFrame(render);
    }

    function start() {
      if (reduceMotion || !path || inView) return;
      inView = true;
      root.classList.add("journey-flow-running");
      runStart = 0;
      frameId = targetWindow.requestAnimationFrame(render);
    }

    function stop() {
      inView = false;
      root.classList.remove("journey-flow-running");
      targetWindow.cancelAnimationFrame(frameId);
      frameId = 0;
      settle();
    }

    if (path) {
      length = path.getTotalLength();
      path.style.strokeDasharray = length * 0.16 + " " + length * 1.16;
      path.style.strokeDashoffset = String(length * 0.16);
      path.dataset.journeyFlowProgress = "0";
      path.style.opacity = reduceMotion ? "0.35" : "0.28";
    }

    if (reduceMotion) {
      settle();
      return;
    }

    if ("IntersectionObserver" in targetWindow) {
      observer = new targetWindow.IntersectionObserver(
        function (entries) {
          if (entries[0] && entries[0].isIntersecting) {
            start();
          } else {
            stop();
          }
        },
        { threshold: 0.18 },
      );
      observer.observe(root);
    } else {
      start();
    }
  }

  if (targetDocument.readyState === "loading") {
    targetDocument.addEventListener("DOMContentLoaded", initJourneyFlow);
  } else {
    initJourneyFlow();
  }
})();
