(function () {
  "use strict";

  var targetWindow =
    window.parent && window.parent !== window ? window.parent : window;
  var targetDocument = targetWindow.document;
  var initialized = false;

  var mapSources = {
    bangladesh:
      "https://www.google.com/maps?q=23.8851655,90.3901282&output=embed&hl=en&z=15",
    cyprus:
      "https://www.google.com/maps?q=25th%20Martiou%2C%20Paleometocho%202682%2C%20Nicosia%2C%20Cyprus&output=embed&hl=en&z=15",
  };

  function getOffice(text) {
    if (/Cyprus Office/i.test(text || "")) return "cyprus";
    if (/Bangladesh Office/i.test(text || "")) return "bangladesh";
    return null;
  }

  function createMapTarget(host, tabs, isContact) {
    if (!host || !tabs.length || host.querySelector(".sk-office-map-wrap")) return;

    host.classList.add(
      isContact ? "sk-office-map-contact-host" : "sk-office-map-home-host",
    );

    var wrapper = targetDocument.createElement("div");
    wrapper.className =
      "sk-office-map-wrap" + (isContact ? " sk-office-map-wrap-contact" : "");
    host.appendChild(wrapper);

    var activeTab = tabs.find(function (tab) {
      return tab.getAttribute("aria-selected") === "true";
    });
    var activeOffice = getOffice(
      activeTab ? activeTab.textContent : tabs[0].textContent,
    );
    if (!activeOffice) activeOffice = "bangladesh";

    function renderMap(office, forceReplace) {
      var bounds = wrapper.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      var current = wrapper.querySelector("#sk-office-map");
      if (
        !forceReplace &&
        current &&
        current.getAttribute("src") === mapSources[office]
      ) {
        return;
      }

      if (current) current.remove();

      var frame = targetDocument.createElement("iframe");
      frame.id = "sk-office-map";
      frame.className = "sk-office-map-frame";
      frame.title =
        office === "cyprus"
          ? "Map of the Cyprus office"
          : "Map of the Bangladesh office";
      frame.setAttribute("loading", "eager");
      frame.setAttribute("referrerpolicy", "no-referrer-when-downgrade");
      frame.setAttribute("allowfullscreen", "");
      wrapper.appendChild(frame);
      frame.src = mapSources[office];
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var office = getOffice(tab.textContent);
        if (!office) return;
        activeOffice = office;
        renderMap(activeOffice, true);
      });
    });

    renderMap(activeOffice, true);

    var mapWindow = wrapper.ownerDocument.defaultView;
    if (mapWindow && typeof mapWindow.ResizeObserver === "function") {
      var resizeObserver = new mapWindow.ResizeObserver(function () {
        renderMap(activeOffice, false);
      });
      resizeObserver.observe(wrapper);
    } else {
      targetWindow.addEventListener("load", function () {
        renderMap(activeOffice, false);
      });
      targetWindow.addEventListener("resize", function () {
        renderMap(activeOffice, false);
      });
    }
  }

  function initializeOfficeMaps() {
    if (initialized) return;

    var branchPanel = targetDocument.getElementById("branch-panel");
    if (branchPanel && branchPanel.children.length > 1) {
      var branchTabs = Array.prototype.slice.call(
        targetDocument.querySelectorAll("#branch-tab-0, #branch-tab-1"),
      );
      createMapTarget(branchPanel.children[1], branchTabs, false);
    }

    var officeHeadings = Array.prototype.slice
      .call(targetDocument.querySelectorAll("h3"))
      .filter(function (heading) {
        return /^(Bangladesh|Cyprus) Office$/i.test(
          heading.textContent.trim(),
        );
      });
    if (officeHeadings.length >= 2) {
      var firstCard = officeHeadings[0].closest(".p-4");
      var officeCards = firstCard && firstCard.parentElement;
      var contactArea = officeCards && officeCards.parentElement;
      var contactMap = contactArea && contactArea.children[1];
      var contactTabs = officeHeadings
        .map(function (heading) {
          return heading.closest(".p-4") || heading.parentElement;
        })
        .filter(Boolean);

      if (contactMap && contactMap.querySelector("iframe")) {
        createMapTarget(contactMap, contactTabs, true);
      }
    }

    initialized = true;
  }

  function waitForReferenceMotion() {
    if (
      targetDocument.documentElement.classList.contains(
        "reference-motion-active",
      )
    ) {
      initializeOfficeMaps();
      return;
    }

    var observer = new targetWindow.MutationObserver(function () {
      if (
        targetDocument.documentElement.classList.contains(
          "reference-motion-active",
        )
      ) {
        observer.disconnect();
        initializeOfficeMaps();
      }
    });
    observer.observe(targetDocument.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    if (targetDocument.readyState === "complete") {
      observer.disconnect();
      initializeOfficeMaps();
    } else {
      targetWindow.addEventListener(
        "load",
        function () {
          observer.disconnect();
          initializeOfficeMaps();
        },
        { once: true },
      );
    }
  }

  waitForReferenceMotion();
})();
