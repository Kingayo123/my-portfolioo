/* ==========================================================================
   Portfolio Interactive Features
   - Mobile navigation menu
   - Smooth scrolling & active link highlighting
   - Subtle scroll reveal animations
   - Basic contact form validation
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const header = document.querySelector("header");
  const menuToggle = document.querySelector(".menu-toggle");
  const navMenu = document.querySelector("#nav-menu");
  const navLinks = navMenu ? navMenu.querySelectorAll('a[href^="#"]') : [];

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const setMenuOpen = (isOpen) => {
    if (!menuToggle || !navMenu) return;
    menuToggle.classList.toggle("is-open", isOpen);
    navMenu.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  };

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.contains("is-open");
      setMenuOpen(!isOpen);
    });

    // Close menu when clicking outside the header
    document.addEventListener("click", (event) => {
      if (
        navMenu.classList.contains("is-open") &&
        header &&
        !header.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    // Close menu on Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    // Reset menu state when resizing back to desktop
    window.addEventListener("resize", () => {
      if (window.innerWidth > 640 && navMenu.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Smooth Scrolling (with sticky header offset)
     ------------------------------------------------------------------------ */
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");

      // Prevent placeholder "#" links from jumping back to the top
      if (href === "#") {
        event.preventDefault();
        return;
      }

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();

      // Subtract open mobile dropdown height so scroll lands cleanly under the bar
      const wasMenuOpen = navMenu && navMenu.classList.contains("is-open");
      const menuHeight = wasMenuOpen ? navMenu.offsetHeight : 0;
      const headerHeight = (header ? header.offsetHeight : 0) - menuHeight;

      setMenuOpen(false);

      const targetTop =
        target.getBoundingClientRect().top + window.scrollY - headerHeight + 1;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });

      // Keep URL hash updated without forcing a sudden jump
      if (history.pushState) {
        history.pushState(null, "", href);
      }
    });
  });

  // Highlight the current section in the navigation bar
  const sections = document.querySelectorAll("main section[id]");

  const updateActiveNavLink = () => {
    if (!sections.length || !navLinks.length) return;

    const scrollPosition =
      window.scrollY + (header ? header.offsetHeight : 0) + 120;
    let activeId = sections[0].id;

    sections.forEach((section) => {
      if (section.offsetTop <= scrollPosition) {
        activeId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("is-active", isActive);
    });
  };

  window.addEventListener("scroll", updateActiveNavLink, { passive: true });
  updateActiveNavLink();

  /* ------------------------------------------------------------------------
     3. Subtle Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealTargets = [
    ...document.querySelectorAll("section:not(#hero) > h2"),
    ...document.querySelectorAll("#about > p"),
    ...document.querySelectorAll("#skills > div"),
    ...document.querySelectorAll("#projects article"),
    ...document.querySelectorAll("#contact > p, #contact form, #contact address"),
  ];

  // Add subtle stagger delays for sibling cards
  const staggerGroups = [
    document.querySelectorAll("#skills > div"),
    document.querySelectorAll("#projects article"),
  ];

  staggerGroups.forEach((group) => {
    group.forEach((item, index) => {
      item.style.setProperty("--reveal-delay", `${index * 60}ms`);
    });
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  } else {
    revealTargets.forEach((el) => el.classList.add("reveal"));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.classList.add("is-visible");
            observer.unobserve(el);

            // Remove reveal classes after entry so card hover transitions stay instant
            el.addEventListener(
              "transitionend",
              (event) => {
                if (event.propertyName === "opacity") {
                  el.classList.remove("reveal", "is-visible");
                  el.style.removeProperty("--reveal-delay");
                }
              },
              { once: true }
            );
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -24px 0px",
      }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. Basic Contact Form Validation
     ------------------------------------------------------------------------ */
  const contactForm = document.querySelector("#contact form");

  if (contactForm) {
    // Use custom validation messages while keeping HTML "required" as fallback
    contactForm.setAttribute("novalidate", "");

    const nameInput = contactForm.querySelector("#name");
    const emailInput = contactForm.querySelector("#email");
    const messageInput = contactForm.querySelector("#message");
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Create a single status message area at the bottom of the form
    const statusBox = document.createElement("p");
    statusBox.className = "form-status";
    statusBox.setAttribute("role", "status");
    statusBox.setAttribute("aria-live", "polite");
    statusBox.hidden = true;
    contactForm.appendChild(statusBox);

    const showStatus = (message, type) => {
      statusBox.textContent = message;
      statusBox.className = `form-status is-${type}`;
      statusBox.hidden = false;
    };

    const clearStatus = () => {
      statusBox.hidden = true;
      statusBox.textContent = "";
    };

    const setFieldError = (input, message) => {
      const group = input.parentElement;
      if (!group) return;

      let errorEl = group.querySelector(".form-error");

      if (message) {
        input.classList.add("is-invalid");
        input.setAttribute("aria-invalid", "true");

        if (!errorEl) {
          errorEl = document.createElement("small");
          errorEl.className = "form-error";
          errorEl.setAttribute("role", "alert");
          group.appendChild(errorEl);
        }

        errorEl.textContent = message;
      } else {
        input.classList.remove("is-invalid");
        input.removeAttribute("aria-invalid");
        if (errorEl) errorEl.remove();
      }
    };

    const validateField = (input) => {
      const value = input.value.trim();

      if (input === nameInput) {
        if (!value) return "Please enter your name.";
        if (value.length < 2) return "Name must be at least 2 characters.";
      }

      if (input === emailInput) {
        if (!value) return "Please enter your email address.";
        if (!emailPattern.test(value)) return "Please enter a valid email address.";
      }

      if (input === messageInput) {
        if (!value) return "Please enter a message.";
        if (value.length < 10) return "Message must be at least 10 characters.";
      }

      return "";
    };

    const fields = [nameInput, emailInput, messageInput].filter(Boolean);

    // Clear or update inline errors as the user types
    fields.forEach((field) => {
      field.addEventListener("input", () => {
        if (field.classList.contains("is-invalid")) {
          setFieldError(field, validateField(field));
        }
        clearStatus();
      });
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearStatus();

      let firstInvalidField = null;

      fields.forEach((field) => {
        const errorMessage = validateField(field);
        setFieldError(field, errorMessage);

        if (errorMessage && !firstInvalidField) {
          firstInvalidField = field;
        }
      });

      if (firstInvalidField) {
        showStatus("Please fix the highlighted fields before sending.", "error");
        firstInvalidField.focus();
        return;
      }

      showStatus(
        "Validation passed! Your message is ready to send (connect a backend or form service to deliver emails).",
        "success"
      );
      contactForm.reset();
    });
  }
});
