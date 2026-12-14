(function () {
  "use strict";

  var targetWindow = window.parent && window.parent !== window ? window.parent : window;
  var targetDocument = targetWindow.document;
  var pendingClass = "scroll-reveal-pending";
  var revealedClass = "scroll-reveal-revealed";
  var sectionClass = "scroll-reveal-section";

  function childrenOf(element) {
    return Array.prototype.slice.call(element.children || []);
  }

  function classText(element) {
    if (typeof element.className === "string") {
      return element.className;
    }
    return element.getAttribute("class") || "";
  }

  function hasReferenceClass(element) {
    var classes = classText(element).split(/\s+/);
    for (var i = 0; i < classes.length; i += 1) {
      if (classes[i].indexOf("reference-") === 0) {
        return true;
      }
    }
    return false;
  }

  function hasCounterMarker(element) {
    var classes = classText(element).split(/\s+/);
    for (var i = 0; i < classes.length; i += 1) {
      if (/^(counter|count-up|countdown)(-|$)/i.test(classes[i])) {
        return true;
      }
    }
    return element.hasAttribute("data-counter") ||
      element.hasAttribute("data-count") ||
      element.hasAttribute("data-count-to") ||
      element.hasAttribute("data-counter-target");
  }

  function hasMapMarker(element) {
    if (element.tagName === "IFRAME" ||
        element.hasAttribute("data-map") ||
        element.hasAttribute("data-map-wrapper")) {
      return true;
    }
    var label = element.id + " " + classText(element);
    return /(^|[\s_-])maps?([\s_-]|$)/i.test(label);
  }

  function hasSliderMarker(element) {
    if (element.hasAttribute("data-swiper") ||
        element.hasAttribute("data-slider") ||
        element.hasAttribute("data-hero-home-slider")) {
      return true;
    }
    return /(^|[\s_-])(swiper(?:-[\w-]+)?|hero-home-slider)([\s_-]|$)/i.test(
      element.id + " " + classText(element)
    );
  }

  function hasMotionStyle(element) {
    var style = element.getAttribute("style") || "";
    return /(?:^|;)\s*(?:opacity|transform)\s*:/i.test(style);
  }

  function isForbiddenElement(element) {
    return element.tagName === "HEADER" ||
      element.tagName === "FOOTER" ||
      element.hasAttribute("data-journey-flow-root") ||
      element.hasAttribute("data-destination-guide") ||
      element.hasAttribute("data-destination-guide-chips") ||
      element.hasAttribute("data-destination-guide-section") ||
      hasReferenceClass(element) ||
      hasCounterMarker(element) ||
      hasMapMarker(element) ||
      hasSliderMarker(element) ||
      hasMotionStyle(element);
  }

  function isUnsafe(element, main) {
    var current = element;
    while (current && current.nodeType === 1) {
      if (isForbiddenElement(current) || current.hidden) {
        return true;
      }
      var style = targetWindow.getComputedStyle(current);
      if (style.display === "none" || style.visibility === "hidden") {
        return true;
      }
      if (current === main) {
        break;
      }
      current = current.parentElement;
    }

    var descendants = element.querySelectorAll("*");
    for (var i = 0; i < descendants.length; i += 1) {
      var descendant = descendants[i];
      if (isForbiddenElement(descendant)) {
        return true;
      }
    }

    var computed = targetWindow.getComputedStyle(element);
    return computed.opacity !== "1" || computed.transform !== "none";
  }

  function isFormControl(element) {
    return /^(INPUT|SELECT|TEXTAREA|BUTTON|OPTION)$/i.test(element.tagName);
  }

  function isForm(element) {
    return element.tagName === "FORM";
  }

  function isLayoutContainer(element) {
    var display = targetWindow.getComputedStyle(element).display;
    return display === "grid" || display === "flex" || display === "inline-flex";
  }

  function addUnit(units, element, group, groupIndex, hero) {
    if (element === hero) {
      return;
    }
    if (isForm(element)) {
      units.push({
        element: element,
        group: null,
        groupIndex: 0,
        directionIndex: units.length,
        kind: "form"
      });
      return;
    }
    units.push({
      element: element,
      group: group,
      groupIndex: groupIndex,
      directionIndex: group ? groupIndex : units.length,
      kind: "block"
    });
  }

  function addGroupUnits(units, group, hero) {
    if (group.hasAttribute("data-counter-target") ||
        group.querySelector("[data-counter-target], [data-counter], [data-count], [data-count-to]")) {
      return;
    }
    var cards = childrenOf(group);
    for (var i = 0; i < cards.length; i += 1) {
      if (cards[i] === hero) {
        continue;
      }
      if (isForm(cards[i]) || cards[i].querySelector("form")) {
        collectUnits(cards[i], units, hero);
      } else {
        addUnit(units, cards[i], group, i, hero);
      }
    }
  }

  function collectUnits(container, units, hero) {
    if (container === hero) {
      return;
    }
    if (isForm(container)) {
      addUnit(units, container, null, 0, hero);
      return;
    }

    var children = childrenOf(container);
    if (children.length === 0) {
      addUnit(units, container, null, 0, hero);
      return;
    }

    if (children.length > 1 && isLayoutContainer(container)) {
      addGroupUnits(units, container, hero);
      return;
    }

    if (children.length === 1 &&
        /^(DIV|SECTION|ARTICLE)$/.test(children[0].tagName)) {
      collectUnits(children[0], units, hero);
      return;
    }

    var layoutWrappers = [];
    for (var i = 0; i < children.length; i += 1) {
      if (childrenOf(children[i]).length > 1 && isLayoutContainer(children[i])) {
        layoutWrappers.push(children[i]);
      }
    }

    if (layoutWrappers.length === 1) {
      var wrapper = layoutWrappers[0];
      for (var j = 0; j < children.length; j += 1) {
        var child = children[j];
        if (child === hero) {
          continue;
        }
        if (child === wrapper) {
          addGroupUnits(units, wrapper, hero);
        } else if (isForm(child) || child.querySelector("form")) {
          collectUnits(child, units, hero);
        } else {
          addUnit(units, child, null, 0, hero);
        }
      }
      return;
    }

    for (var k = 0; k < children.length; k += 1) {
      var item = children[k];
      if (item === hero) {
        continue;
      }
      if (isForm(item) || item.querySelector("form")) {
        collectUnits(item, units, hero);
      } else {
        addUnit(units, item, null, 0, hero);
      }
    }
  }

  function contentContainer(block) {
    var children = childrenOf(block);
    var contentCandidates = [];
    for (var i = 0; i < children.length; i += 1) {
      var classes = " " + classText(children[i]) + " ";
      if (/(^|\s)container(\s|$)/.test(classes) ||
          /(^|\s)max-w-[^\s]+(\s|$)/.test(classes)) {
        contentCandidates.push(children[i]);
      }
    }
    if (contentCandidates.length === 1) {
      return contentCandidates[0];
    }
    if (children.length === 1) {
      return children[0];
    }
    return block;
  }

  function sectionFor(element, main) {
    var current = element;
    while (current && current !== main) {
      if (current.tagName === "SECTION") {
        return current;
      }
      if (current.parentElement === main) {
        return current;
      }
      current = current.parentElement;
    }
    return element;
  }

  function isHeroSection(section) {
    if (!section) {
      return false;
    }
    if (section.querySelector("h1")) {
      return true;
    }
    return /(^|[\s_-])hero([\s_-]|$)/i.test(section.id + " " + classText(section));
  }

  function getUnits(main) {
    var blocks = childrenOf(main);
    var units = [];
    var hero = blocks.length > 0 && blocks[0].tagName === "HEADER"
      ? blocks[0]
      : isHeroSection(main.querySelector("section")) ? main.querySelector("section") : null;
    for (var i = 0; i < blocks.length; i += 1) {
      var block = blocks[i];
      if (block === hero) {
        continue;
      }
      if (isForbiddenElement(block)) {
        continue;
      }
      collectUnits(contentContainer(block), units, hero);
    }
    return units;
  }

  function isBelowViewport(element) {
    var rect = element.getBoundingClientRect();
    return rect.top >= targetWindow.innerHeight;
  }

  function sectionStateFor(states, section) {
    for (var i = 0; i < states.length; i += 1) {
      if (states[i].element === section) {
        return states[i];
      }
    }
    var state = {
      element: section,
      addedClass: !section.classList.contains(sectionClass),
      records: []
    };
    states.push(state);
    return state;
  }

  function rememberInlineStyle(element, property) {
    return {
      value: element.style.getPropertyValue(property),
      priority: element.style.getPropertyPriority(property)
    };
  }

  function restoreInlineStyle(element, property, snapshot) {
    if (snapshot.value) {
      element.style.setProperty(property, snapshot.value, snapshot.priority);
    } else {
      element.style.removeProperty(property);
    }
  }

  function restoreRecordStyles(record) {
    record.element.classList.remove(pendingClass, revealedClass);
    restoreInlineStyle(record.element, "--scroll-reveal-x", record.styleSnapshot.x);
    restoreInlineStyle(record.element, "--scroll-reveal-y", record.styleSnapshot.y);
    restoreInlineStyle(record.element, "--scroll-reveal-delay", record.styleSnapshot.delay);
    if (record.handler) {
      record.element.removeEventListener("transitionend", record.handler);
    }
  }

  function clearRecord(record) {
    if (record.finished) {
      return;
    }
    record.finished = true;
    if (record.timer) {
      targetWindow.clearTimeout(record.timer);
    }
    restoreRecordStyles(record);

    var sectionState = record.sectionState;
    for (var i = 0; i < sectionState.records.length; i += 1) {
      if (!sectionState.records[i].finished) {
        return;
      }
    }
    if (sectionState.addedClass) {
      sectionState.element.classList.remove(sectionClass);
    }
  }

  function reveal(record, observer) {
    if (record.finished || !record.element.classList.contains(pendingClass)) {
      return;
    }
    observer.unobserve(record.element);
    record.element.classList.add(revealedClass);
    record.element.classList.remove(pendingClass);
    record.handler = function (event) {
      if (event.target === record.element && event.propertyName === "opacity") {
        clearRecord(record);
      }
    };
    record.element.addEventListener("transitionend", record.handler);
    record.timer = targetWindow.setTimeout(function () {
      clearRecord(record);
    }, 1200);
  }

  function failSafe(records, states, observer, error) {
    if (observer) {
      observer.disconnect();
    }
    for (var i = 0; i < records.length; i += 1) {
      var record = records[i];
      if (record.timer) {
        targetWindow.clearTimeout(record.timer);
      }
      record.finished = true;
      restoreRecordStyles(record);
    }
    for (var j = 0; j < states.length; j += 1) {
      if (states[j].addedClass) {
        states[j].element.classList.remove(sectionClass);
      }
    }
    if (targetWindow.console && targetWindow.console.error) {
      targetWindow.console.error("Scroll reveal initialization failed.", error);
    }
  }

  function initialize() {
    if (!targetWindow.matchMedia ||
        targetWindow.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !targetWindow.IntersectionObserver) {
      return;
    }

    var main = targetDocument.querySelector("main");
    if (!main) {
      return;
    }

    var units = getUnits(main);
    var candidates = [];
    for (var i = 0; i < units.length; i += 1) {
      var unit = units[i];
      if (isFormControl(unit.element) || isUnsafe(unit.element, main) ||
          !isBelowViewport(unit.element)) {
        continue;
      }
      unit.section = sectionFor(unit.element, main);
      candidates.push(unit);
    }
    if (candidates.length === 0) {
      return;
    }

    var records = [];
    var states = [];
    var observer = null;
    try {
      for (var j = 0; j < candidates.length; j += 1) {
        var candidate = candidates[j];
        var sectionState = sectionStateFor(states, candidate.section);
        var record = {
          element: candidate.element,
          group: candidate.group,
          groupIndex: candidate.groupIndex,
          directionIndex: candidate.directionIndex,
          kind: candidate.kind,
          sectionState: sectionState,
          styleSnapshot: {
            x: rememberInlineStyle(candidate.element, "--scroll-reveal-x"),
            y: rememberInlineStyle(candidate.element, "--scroll-reveal-y"),
            delay: rememberInlineStyle(candidate.element, "--scroll-reveal-delay")
          },
          finished: false,
          timer: null,
          handler: null
        };
        records.push(record);
        sectionState.records.push(record);
      }

      observer = new targetWindow.IntersectionObserver(function (entries) {
        try {
          for (var k = 0; k < entries.length; k += 1) {
            if (entries[k].isIntersecting && entries[k].intersectionRatio >= 0.12) {
              for (var n = 0; n < records.length; n += 1) {
                if (records[n].element === entries[k].target) {
                  reveal(records[n], observer);
                  break;
                }
              }
            }
          }
        } catch (error) {
          failSafe(records, states, observer, error);
        }
      }, {
        threshold: 0.12,
        rootMargin: "0px 0px -8% 0px"
      });

      for (var m = 0; m < records.length; m += 1) {
        observer.observe(records[m].element);
      }

      var viewportWidth = targetWindow.innerWidth;
      var smallOffset = viewportWidth < 768;
      var xOffset = smallOffset ? 24 : 48;
      var yOffset = smallOffset ? 24 : 32;
      for (var p = 0; p < records.length; p += 1) {
        var activeRecord = records[p];
        if (activeRecord.sectionState.addedClass) {
          activeRecord.sectionState.element.classList.add(sectionClass);
        }
        var rect = activeRecord.element.getBoundingClientRect();
        var parentRect = (activeRecord.group || activeRecord.element.parentElement)
          .getBoundingClientRect();
        var fullWidth = rect.width >= parentRect.width * 0.9;
        var offsetX = 0;
        var offsetY = 0;
        if (activeRecord.kind === "form" || (activeRecord.group === null && fullWidth)) {
          offsetY = yOffset;
        } else {
          offsetX = activeRecord.directionIndex % 2 === 0 ? -xOffset : xOffset;
        }
        activeRecord.element.style.setProperty("--scroll-reveal-x", offsetX + "px");
        activeRecord.element.style.setProperty("--scroll-reveal-y", offsetY + "px");
        activeRecord.element.style.setProperty(
          "--scroll-reveal-delay",
          activeRecord.group && activeRecord.groupIndex < 6
            ? activeRecord.groupIndex * 80 + "ms"
            : "0ms"
        );
        activeRecord.element.classList.add(pendingClass);
      }
    } catch (error) {
      failSafe(records, states, observer, error);
    }
  }

  try {
    if (targetDocument.readyState === "loading") {
      targetDocument.addEventListener("DOMContentLoaded", initialize, { once: true });
    } else {
      initialize();
    }
  } catch (error) {
    if (targetWindow.console && targetWindow.console.error) {
      targetWindow.console.error("Scroll reveal could not start.", error);
    }
  }
}());
