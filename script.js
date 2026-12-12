/*
  G2F Fitness Studio: site configuration and behaviour.

  Edit CONFIG to change contact details, plans, services or the offer.
  Empty lists and blank values hide the matching part of the site.
  Contact buttons with a blank value are hidden, never left broken.
*/

const CONFIG = {
  name: "G2F Fitness Studio",
  area: "Villivakkam, Chennai",
  address: "No 5, Janakiram Reddy Colony, Teachers Guild Colony, Villivakkam, Chennai, Tamil Nadu 600049",
  hours: "5:00 AM to 10:00 PM",

  phone: "+919941066960",            // E.164 format. "" hides all Call buttons.
  whatsapp: "919941066960",          // Digits only, with country code. "" hides WhatsApp buttons.
  whatsappGreeting: "Hi G2F Fitness Studio, I'd like to enquire about memberships.",
  directionsUrl: "https://www.google.com/maps/place/G2F+Fitness+studio/@13.1184025,80.2055032,807m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3a5266c8d2cd1d65:0x2fa44c157dbf1067!8m2!3d13.1183973!4d80.2080781!16s%2Fg%2F11f111krl_?entry=ttu&g_ep=EgoyMDI2MTIwOC4wIKXMDSoASAFQAw%3D%3D",
  instagram: "https://www.instagram.com/g2ffitnessstudio/?hl=en",

  // Shown only when text AND expires (YYYY-MM-DD, IST) are set and the date has not passed.
  // Example: { text: "New joiners: first week free", expires: "2026-12-31" }
  offer: { text: "Special joining prices", expires: "" }, // Set expires (YYYY-MM-DD) to activate the offer.

  // Membership plans. Empty list = Memberships section stays hidden.
  // priceINR: a number in rupees, or null to show "Ask for Pricing".
  // Example:
  // { name: "Monthly", duration: "1 month", priceINR: null,
  //   inclusions: ["Gym floor access"], terms: "Terms to confirm with the studio." }
  plans: [
    { name: "Monthly", duration: "1 month", priceINR: 1750, regularPriceINR: 2000,
      inclusions: ["Full gym access", "Cardio and strength zone", "Locker and shower facility", "Certified trainer support"],
      terms: "" },
    { name: "Quarterly", duration: "3 months", priceINR: 3999, regularPriceINR: 5250,
      inclusions: ["Full gym access", "Cardio and strength zone", "Locker and shower facility", "Certified trainer support"],
      terms: "" },
    { name: "Half Yearly", duration: "6 months", priceINR: 5999, regularPriceINR: 8000,
      inclusions: ["Full gym access", "Cardio and strength zone", "Locker and shower facility", "Certified trainer support"],
      terms: "" },
    { name: "Yearly", duration: "12 months", priceINR: 9999, regularPriceINR: 14000, featured: true,
      inclusions: ["Full gym access", "Cardio and strength zone", "Locker and shower facility", "Certified trainer support"],
      terms: "" },
  ],

  // Services and facilities cards. Empty list = section stays hidden.
  // Example: { title: "Strength floor", description: "Free weights and machines." }
  services: [],
};

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[c]);

  const formatINR = (n) => "₹" + Number(n).toLocaleString("en-IN");

  // +919941066960 -> +91 99410 66960
  const formatPhone = (p) => p.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");

  const waLink = (message) =>
    CONFIG.whatsapp ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}` : "";

  const telLink = () => (CONFIG.phone ? `tel:${CONFIG.phone}` : "");

  // Sets an href, or hides the element when there is nothing to link to.
  function setLink(el, href) {
    if (href) {
      el.setAttribute("href", href);
      el.hidden = false;
    } else {
      el.removeAttribute("href");
      el.hidden = true;
    }
  }

  // Hides the list item wrapping a link, so no empty bullet is left behind.
  function setShown(el, show) {
    const target = el.closest("li") || el;
    target.hidden = !show;
  }

  function fillText() {
    const values = {
      name: CONFIG.name,
      area: CONFIG.area,
      address: CONFIG.address,
      hours: CONFIG.hours,
      phone: CONFIG.phone ? formatPhone(CONFIG.phone) : "",
    };
    $$("[data-config]").forEach((el) => {
      const key = el.dataset.config;
      if (key in values) el.textContent = values[key];
    });
  }

  function offerActive() {
    const o = CONFIG.offer;
    if (!o || !o.text || !o.expires) return false;
    const end = new Date(`${o.expires}T23:59:59+05:30`);
    return !Number.isNaN(end.getTime()) && end >= new Date();
  }

  function renderOffer() {
    const o = CONFIG.offer;
    if (!offerActive()) return;
    const end = new Date(`${o.expires}T23:59:59+05:30`);
    const ends = end.toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
    });
    $("#offer-text").textContent = `${o.text} · Ends ${ends}`;
    $("#offer-banner").hidden = false;
  }

  function renderServices() {
    const services = CONFIG.services;
    const hasServices = services.length > 0;
    $("#facilities").hidden = !hasServices;
    $$('[data-needs="services"]').forEach((el) => setShown(el, hasServices));
    if (!hasServices) return;
    $("#service-grid").innerHTML = services
      .map((s) => `<article class="card"><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p></article>`)
      .join("");
  }

  function renderPlans() {
    const plans = CONFIG.plans;
    const hasPlans = plans.length > 0;
    $("#memberships").hidden = !hasPlans;
    $$('[data-needs="plans"]').forEach((el) => setShown(el, hasPlans));
    $$('[data-when="no-plans"]').forEach((el) => (el.hidden = hasPlans));
    if (!hasPlans) return;

    // Regular prices are shown crossed out only while a valid offer is active.
    const special = offerActive();

    $("#plan-grid").innerHTML = plans
      .map((p) => {
        const hasPrice = typeof p.priceINR === "number" && p.priceINR >= 0;
        const showRegular = special && typeof p.regularPriceINR === "number";

        const badge = p.featured ? `<span class="plan-badge">Best value</span>` : "";
        const regular = showRegular
          ? `<p class="plan-regular">Regular price <s>${formatINR(p.regularPriceINR)}</s></p>`
          : "";
        const price = hasPrice
          ? `<p class="plan-price"><span class="plan-label">${special ? "Special price" : "Price"}</span>${formatINR(p.priceINR)}</p>`
          : `<p class="plan-price plan-price--ask">Ask for Pricing</p>`;

        const href = hasPrice
          ? waLink(`Hi G2F Fitness Studio, I'd like to enquire about the ${p.name} membership.`)
          : waLink(`Hi G2F Fitness Studio, please share the pricing for the ${p.name} membership.`);
        const fallback = href || telLink();
        const button = fallback
          ? `<a class="btn btn-primary btn-block" href="${esc(fallback)}" aria-label="${esc(hasPrice ? `Enquire about ${p.name}` : `Ask for pricing on ${p.name}`)}">${hasPrice ? "Enquire now" : "Ask for Pricing"}</a>`
          : "";

        const inclusions = (p.inclusions || []).map((i) => `<li>${esc(i)}</li>`).join("");

        return `<article class="plan${p.featured ? " plan--featured" : ""}">
          ${badge}
          <h3>${esc(p.name)}</h3>
          ${p.duration ? `<p class="plan-duration">${esc(p.duration)}</p>` : ""}
          ${regular}
          ${price}
          ${inclusions ? `<ul class="plan-list">${inclusions}</ul>` : ""}
          ${p.terms ? `<p class="plan-terms">${esc(p.terms)}</p>` : ""}
          ${button}
        </article>`;
      })
      .join("");
  }

  function wireContactLinks() {
    const wa = waLink(CONFIG.whatsappGreeting);
    const tel = telLink();
    $$("[data-enquire-whatsapp], [data-whatsapp-link]").forEach((el) => setLink(el, wa));
    $$("[data-phone-link]").forEach((el) => setLink(el, tel));
    $$("[data-directions-link]").forEach((el) => setLink(el, CONFIG.directionsUrl));
    $$("[data-instagram-link]").forEach((el) => setLink(el, CONFIG.instagram));

    // Show the mobile contact bar only if it has at least one working action.
    const bar = $(".mobile-cta");
    bar.hidden = $$(".mobile-cta a:not([hidden])").length === 0;
  }

  function wireMenu() {
    const toggle = $(".menu-toggle");
    const nav = $("#site-nav");
    const label = $(".menu-label", toggle);

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      label.textContent = open ? "Close" : "Menu";
      nav.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Close after choosing a link.
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });

    // Escape closes the menu and returns focus to its button.
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    // Reset when the layout switches to desktop.
    window.matchMedia("(min-width: 760px)").addEventListener("change", () => setOpen(false));
  }

  // Adds a shadow to the header once the page has been scrolled.
  function wireHeader() {
    const header = $(".site-header");
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  // Fades cards and sections in as they enter the screen (skipped for reduced motion).
  function setupMotion() {
    const targets = $$(
      ".section-head, .card, .plan, .faq details, .facts, .split > div, .contact-grid > div, .contact-actions > a"
    );
    targets.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.setProperty("--d", `${(i % 4) * 90}ms`);
    });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    targets.forEach((el) => observer.observe(el));
  }

  function init() {
    fillText();
    renderOffer();
    renderServices();
    renderPlans();
    wireContactLinks();
    wireMenu();
    wireHeader();
    setupMotion();   // after plans and services are rendered, so their cards animate too
  }

  init();
})();
