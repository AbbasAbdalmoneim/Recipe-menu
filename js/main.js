// Sunny Side: navigation, menu filters and table booking

(function () {
  "use strict";

  // ---------- Mobile navigation ----------
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  function setNav(open) {
    header.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
  }

  if (header && toggle && nav) {
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && header.classList.contains("is-open")) {
        setNav(false);
        toggle.focus();
      }
    });
  }

  // ---------- Menu filters ----------
  const chips = document.querySelectorAll(".chip[data-filter]");
  const groups = document.querySelectorAll(".menu-group");
  const menuGrid = document.querySelector(".menu-grid");

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      const filter = chip.dataset.filter;

      chips.forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === chip));
      });

      groups.forEach(function (group) {
        group.hidden = filter !== "all" && group.dataset.category !== filter;
      });

      if (menuGrid) menuGrid.classList.toggle("is-filtered", filter !== "all");
    });
  });

  // ---------- Booking form ----------
  const form = document.getElementById("booking-form");
  const success = document.getElementById("booking-success");
  const summary = document.getElementById("booking-summary");
  const again = document.getElementById("booking-again");

  function todayISO() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  // "10:30 AM" -> minutes since midnight
  function minutesOf(label) {
    const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(label);
    if (!match) return 0;
    let hours = Number(match[1]) % 12;
    if (match[3] === "PM") hours += 12;
    return hours * 60 + Number(match[2]);
  }

  function nowMinutes() {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  }

  function showError(input, message) {
    const error = document.getElementById(input.id + "-error");
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    if (error) {
      if (message) error.textContent = message;
      error.hidden = false;
    }
  }

  function clearError(input) {
    const error = document.getElementById(input.id + "-error");
    input.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
    if (error) error.hidden = true;
  }

  function validate(input) {
    const value = input.value.trim();

    if (input.id === "name" && value.length < 2) {
      showError(input);
      return false;
    }
    if (input.id === "phone" && !/^[0-9+\s-]{8,}$/.test(value)) {
      showError(input);
      return false;
    }
    if (input.id === "date") {
      if (!value) {
        showError(input, "Pick a day.");
        return false;
      }
      if (value < todayISO()) {
        showError(input, "That day has already passed.");
        return false;
      }
    }
    if (input.id === "time") {
      if (!value) {
        showError(input, "Pick a time.");
        return false;
      }
      const day = input.form.elements.date.value;
      if (day === todayISO() && minutesOf(value) <= nowMinutes()) {
        showError(input, "That time has passed today.");
        return false;
      }
    }

    clearError(input);
    return true;
  }

  if (form && success) {
    const date = form.elements.date;
    date.min = todayISO();

    const checked = ["name", "phone", "date", "time"].map(function (id) {
      return form.elements[id];
    });

    checked.forEach(function (input) {
      const eventName = input.tagName === "SELECT" || input.type === "date" ? "change" : "input";
      input.addEventListener(eventName, function () {
        if (input.classList.contains("is-invalid")) validate(input);
        if (input.id === "date" && form.elements.time.classList.contains("is-invalid")) validate(form.elements.time);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const results = checked.map(validate);
      const firstInvalid = checked[results.indexOf(false)];
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const data = new FormData(form);
      const name = String(data.get("name")).trim().split(/\s+/)[0];
      const guests = Number(data.get("guests"));
      const day = new Date(data.get("date") + "T00:00:00").toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
      });

      summary.textContent =
        "Thanks, " + name + ". We'll text " + String(data.get("phone")).trim() +
        " to confirm a table for " + guests + (guests === 1 ? " guest" : " guests") +
        " on " + day + " at " + data.get("time") + ".";

      form.hidden = true;
      success.hidden = false;
      success.focus();
    });

    again.addEventListener("click", function () {
      form.reset();
      checked.forEach(clearError);
      success.hidden = true;
      form.hidden = false;
      form.elements.name.focus();
    });
  }

  // ---------- Footer year ----------
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
