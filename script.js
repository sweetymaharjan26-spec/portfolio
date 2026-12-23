/* Portfolio behaviour: theme switch, mobile menu, current-section marker.
   The page reads fine without any of it. */

(function () {
  "use strict";

  var root = document.documentElement;

  /* ── Theme ─────────────────────────────────────────────────────────── */

  var themeButton = document.getElementById("theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

  function activeTheme() {
    var set = root.getAttribute("data-theme");
    if (set === "light" || set === "dark") return set;
    return prefersDark.matches ? "dark" : "light";
  }

  function syncTheme() {
    var theme = activeTheme();
    if (themeButton) {
      themeButton.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    }
    if (themeMeta) {
      themeMeta.setAttribute(
        "content",
        getComputedStyle(root).getPropertyValue("--paper").trim()
      );
    }
  }

  if (themeButton) {
    themeButton.addEventListener("click", function () {
      var next = activeTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {
        /* Storage is unavailable: the choice lasts for this visit only. */
      }
      syncTheme();
    });
  }

  if (prefersDark.addEventListener) {
    prefersDark.addEventListener("change", syncTheme);
  }
  syncTheme();

  /* ── Mobile menu ───────────────────────────────────────────────────── */

  var menuButton = document.getElementById("menu-toggle");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    if (!menuButton || !nav) return;
    nav.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.textContent = open ? "Close" : "Menu";
  }

  if (menuButton && nav) {
    menuButton.addEventListener("click", function () {
      setMenu(!nav.classList.contains("is-open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        menuButton.focus();
      }
    });
  }

  /* ── Mark the section being read in the nav ────────────────────────── */

  var links = nav ? nav.querySelectorAll('a[href^="#"]') : [];
  var linkFor = {};
  var sections = [];

  Array.prototype.forEach.call(links, function (link) {
    var id = link.getAttribute("href").slice(1);
    var section = document.getElementById(id);
    if (section) {
      linkFor[id] = link;
      sections.push(section);
    }
  });

  if (sections.length && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          Object.keys(linkFor).forEach(function (id) {
            if (id === entry.target.id) {
              linkFor[id].setAttribute("aria-current", "true");
            } else {
              linkFor[id].removeAttribute("aria-current");
            }
          });
        });
      },
      /* A thin band a third of the way down the viewport decides which section is current. */
      { rootMargin: "-35% 0px -60% 0px" }
    );
    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ── Footer year ───────────────────────────────────────────────────── */

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
