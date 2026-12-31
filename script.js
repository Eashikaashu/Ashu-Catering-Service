/* Keep addresses clean: /about instead of /about.html */
if (/\.html$/.test(location.pathname)) {
  history.replaceState(null, "", location.pathname.replace(/(index)?\.html$/, "") + location.search + location.hash);
}

/* Show clean addresses: /about instead of /about.html */
if (/\.html$/.test(location.pathname) && location.protocol.startsWith("http")) {
  history.replaceState(null, "", location.pathname.replace(/(index)?\.html$/, "") + location.search + location.hash);
}

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    primaryNav.classList.toggle("open", !isOpen);
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      primaryNav.classList.remove("open");
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      primaryNav.classList.remove("open");
      menuToggle.focus();
    }
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const sections = document.querySelectorAll("main section[id], main section.hero");
const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

if ("IntersectionObserver" in window && sections.length && navLinks.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id || "top";
      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === (id === "top" ? "#top" : `#${id}`);
        link.classList.toggle("active", active);
      });
    });
  }, { rootMargin: "-35% 0px -55% 0px" });

  sections.forEach((section) => observer.observe(section));
}


/* Hero food-photo slideshow */
const heroSlides = Array.from(document.querySelectorAll(".hero-slide"));
const slideDots = Array.from(document.querySelectorAll(".slide-dot"));
const previousSlide = document.querySelector(".slide-prev");
const nextSlide = document.querySelector(".slide-next");
const heroSlideshow = document.querySelector(".hero-slideshow");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentSlide = 0;
let slideshowTimer;

/* Load the other hero photos only after the page is ready. */
window.addEventListener("load", () => {
  document.querySelectorAll(".hero-slide[data-image]").forEach((slide) => {
    slide.style.setProperty("--slide-image", `url('${slide.dataset.image}')`);
  });
});

function showHeroSlide(index) {
  if (!heroSlides.length) return;
  currentSlide = (index + heroSlides.length) % heroSlides.length;
  heroSlides.forEach((slide, i) => slide.classList.toggle("is-active", i === currentSlide));
  slideDots.forEach((dot, i) => {
    dot.classList.toggle("is-active", i === currentSlide);
    dot.setAttribute("aria-pressed", String(i === currentSlide));
  });
}

function stopHeroSlideshow() {
  window.clearInterval(slideshowTimer);
}

function startHeroSlideshow() {
  stopHeroSlideshow();
  if (heroSlides.length > 1 && !reduceMotion.matches && !document.hidden) {
    slideshowTimer = window.setInterval(() => showHeroSlide(currentSlide + 1), 5500);
  }
}

if (heroSlides.length) {
  slideDots.forEach((dot, i) => dot.addEventListener("click", () => {
    showHeroSlide(i);
    startHeroSlideshow();
  }));
  previousSlide?.addEventListener("click", () => {
    showHeroSlide(currentSlide - 1);
    startHeroSlideshow();
  });
  nextSlide?.addEventListener("click", () => {
    showHeroSlide(currentSlide + 1);
    startHeroSlideshow();
  });
  heroSlideshow?.addEventListener("mouseenter", stopHeroSlideshow);
  heroSlideshow?.addEventListener("mouseleave", startHeroSlideshow);
  heroSlideshow?.addEventListener("focusin", stopHeroSlideshow);
  heroSlideshow?.addEventListener("focusout", startHeroSlideshow);
  document.addEventListener("visibilitychange", startHeroSlideshow);
  reduceMotion.addEventListener?.("change", startHeroSlideshow);
  startHeroSlideshow();
}

/* Reveal content as sections enter the viewport. */
if ("IntersectionObserver" in window && !reduceMotion.matches) {
  const revealTargets = document.querySelectorAll(
    ".service-card, .experience-image, .experience-copy, .occasion-heading, .occasion-card, .standards-intro, .standard-item, .standards-signoff, .faq-section h2, .faq-list details, .gallery-photo, .menu-preview-card, .menu-item, .promise-grid article, .contact-card, .facebook-gallery-callout"
  );
  revealTargets.forEach((item) => {
    const siblings = [...item.parentElement.children].filter((el) => el.className === item.className);
    item.style.setProperty("--reveal-delay", `${(siblings.indexOf(item) % 4) * 90}ms`);
    item.classList.add("reveal-ready");
  });
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  revealTargets.forEach((item) => revealObserver.observe(item));
}





// Gallery lightbox: open an image for a larger view and close with Escape/backdrop.
(() => {
  const dialog = document.querySelector(".gallery-lightbox");
  if (!dialog) return;
  const dialogImage = dialog.querySelector("img");
  const closeButton = dialog.querySelector(".lightbox-close");
  document.querySelectorAll(".gallery-photo").forEach((button) => {
    button.addEventListener("click", () => {
      const image = button.querySelector("img");
      if (!image) return;
      dialogImage.src = image.currentSrc || image.src;
      dialogImage.alt = image.alt;
      if (typeof dialog.showModal === "function") dialog.showModal();
    });
  });
  closeButton?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();

// Build a user-reviewed WhatsApp enquiry from the contact form.
(() => {
  const form = document.querySelector("#enquiry-form");
  if (!form) return;
  const dateField = form.querySelector("#event-date");
  if (dateField) {
    const now = new Date();
    dateField.min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const lines = [
      "Hello Ashu Catering Service! I'd like to enquire about an event.",
      "",
      "Name: " + (values.get("customerName") || "Not specified"),
      "Event: " + (values.get("eventType") || "Not specified"),
      "Preferred date: " + (values.get("eventDate") || "Flexible / not specified"),
      "Time: " + (values.get("eventTime") || "Not specified"),
      "Venue / area: " + (values.get("eventLocation") || "Not specified"),
      "Estimated guests: " + (values.get("guestCount") || "Not specified"),
      "Services needed: " + (values.getAll("services").join(", ") || "Would like to discuss"),
      "Details: " + (values.get("menuNeeds") || "Would like to discuss")
    ];
    window.open("https://wa.me/94775878800?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener,noreferrer");
  });
})();
