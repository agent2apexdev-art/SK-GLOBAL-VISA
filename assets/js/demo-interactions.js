(function () {
  "use strict";

  var countries = ["USA", "UK", "Australia", "Canada", "China", "Malaysia", "Hungary", "Europe", "Malta", "Cyprus"];

  function initializeCountrySelect() {
    var trigger = Array.prototype.find.call(
      document.querySelectorAll('button[role="combobox"]'),
      function (button) { return button.textContent.indexOf("Select a country") !== -1; }
    );
    if (!trigger || !trigger.parentElement) return;

    var root = trigger.parentElement;
    var select = root.querySelector("select");
    if (!select) return;

    var label = root.querySelector("label") || root.previousElementSibling;
    var listId = "eligibility-country-listbox";
    var list = document.createElement("div");
    var activeIndex = -1;

    root.classList.add("relative");
    trigger.id = "eligibility-country-trigger";
    trigger.setAttribute("aria-controls", listId);
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-label", "Select a country");
    trigger.setAttribute("aria-expanded", "false");
    if (label && label.tagName === "LABEL") label.htmlFor = trigger.id;

    select.name = "country";
    select.required = true;
    var countryOptions = countries.slice();
    Array.prototype.forEach.call(select.options, function (option) {
      var value = option.value || option.textContent.trim();
      if (value && countryOptions.indexOf(value) === -1) countryOptions.push(value);
    });
    select.innerHTML = '<option value="">Select a country</option>';
    countryOptions.forEach(function (country) {
      var option = document.createElement("option");
      option.value = country;
      option.textContent = country;
      select.appendChild(option);
    });

    list.id = listId;
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Countries");
    list.className = "absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-auto rounded-md border border-[#D9D9D9] bg-white p-1 shadow-lg";
    list.hidden = true;

    var options = countryOptions.map(function (country, index) {
      var option = document.createElement("div");
      option.id = "eligibility-country-option-" + index;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");
      option.setAttribute("tabindex", "-1");
      option.className = "cursor-pointer rounded px-3 py-2 text-sm text-[#14213A] hover:bg-slate-100";
      option.textContent = country;
      option.addEventListener("mouseenter", function () { setActive(index); });
      option.addEventListener("click", function () { choose(index); });
      list.appendChild(option);
      return option;
    });

    function setActive(index) {
      activeIndex = (index + options.length) % options.length;
      options.forEach(function (option, optionIndex) {
        option.setAttribute("aria-selected", String(optionIndex === activeIndex));
        option.classList.toggle("bg-slate-100", optionIndex === activeIndex);
      });
      trigger.setAttribute("aria-activedescendant", options[activeIndex].id);
      options[activeIndex].scrollIntoView({ block: "nearest" });
    }

    function open(index) {
      list.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      trigger.setAttribute("data-state", "open");
      if (index >= 0) setActive(index);
    }

    function close(restoreFocus) {
      list.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      trigger.setAttribute("data-state", "closed");
      trigger.removeAttribute("aria-activedescendant");
      options.forEach(function (option) {
        option.setAttribute("aria-selected", "false");
        option.classList.remove("bg-slate-100");
      });
      activeIndex = -1;
      if (restoreFocus) trigger.focus();
    }

    function choose(index) {
      var value = countryOptions[index];
      select.value = value;
      var text = trigger.querySelector("span");
      if (text) text.textContent = value;
      trigger.removeAttribute("data-placeholder");
      select.dispatchEvent(new Event("change", { bubbles: true }));
      close(true);
    }

    trigger.addEventListener("click", function () {
      if (list.hidden) open(-1);
      else close(false);
    });
    trigger.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (list.hidden) open(event.key === "ArrowDown" ? 0 : options.length - 1);
        else setActive(activeIndex + (event.key === "ArrowDown" ? 1 : -1));
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (list.hidden) open(0);
        else if (activeIndex >= 0) choose(activeIndex);
      } else if (event.key === "Escape" && !list.hidden) {
        event.preventDefault();
        close(true);
      } else if (event.key === "Home" && !list.hidden) {
        event.preventDefault();
        setActive(0);
      } else if (event.key === "End" && !list.hidden) {
        event.preventDefault();
        setActive(options.length - 1);
      } else if (event.key === "Tab") {
        close(false);
      }
    });
    document.addEventListener("pointerdown", function (event) {
      if (!root.contains(event.target) && !list.hidden) close(false);
    });
    root.appendChild(list);
  }

  initializeCountrySelect();
})();
