const billingToggle = document.getElementById("billing-toggle");
const toggleThumb = document.getElementById("toggle-thumb");
const proPrice = document.getElementById("pro-price");
const proBilling = document.getElementById("pro-billing");
const signupForm = document.getElementById("signup-form");
const emailInput = document.getElementById("email");
const formMessage = document.getElementById("form-message");
const testimonialTrack = document.getElementById("testimonial-track");
const mobileMenuButton = document.getElementById("mobile-menu-button");
const mobileMenu = document.getElementById("mobile-menu");
const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");
const counterElements = document.querySelectorAll("[data-counter]");
const mouseGlow = document.getElementById("mouse-glow");

const pricing = {
  monthly: { value: "$9", unit: "/mo" },
  yearly: { value: "$79", unit: "/yr" }
};

let isYearly = false;
let testimonialIndex = 0;
let testimonialInterval = null;
let menuOpen = false;
let countersAnimated = false;

function updatePricingUI() {
  const selected = isYearly ? pricing.yearly : pricing.monthly;
  proPrice.textContent = selected.value;
  proBilling.textContent = selected.unit;
  billingToggle.setAttribute("aria-checked", String(isYearly));
  billingToggle.classList.toggle("bg-gradient-to-r", isYearly);
  billingToggle.classList.toggle("from-electric", isYearly);
  billingToggle.classList.toggle("to-neon", isYearly);
  billingToggle.classList.toggle("bg-slate-700", !isYearly);
  toggleThumb.style.transform = isYearly ? "translateX(28px)" : "translateX(0)";
}

function handleToggleClick() {
  isYearly = !isYearly;
  updatePricingUI();
}

function showFormMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.classList.toggle("text-rose-300", isError);
  formMessage.classList.toggle("text-neon", !isError);
}

function handleSignup(event) {
  event.preventDefault();
  const email = emailInput.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!valid) {
    showFormMessage("Please enter a valid email address.", true);
    emailInput.focus();
    return;
  }
  showFormMessage("You are on the list. Check your inbox to launch FlowDesk.");
  signupForm.reset();
}

function toggleMobileMenu(forceOpen) {
  menuOpen = typeof forceOpen === "boolean" ? forceOpen : !menuOpen;
  mobileMenu.classList.toggle("hidden", !menuOpen);
  mobileMenuButton.setAttribute("aria-expanded", String(menuOpen));
}

function animateCounters() {
  if (countersAnimated || !counterElements.length) return;
  countersAnimated = true;

  counterElements.forEach((counter) => {
    const target = Number(counter.getAttribute("data-target") || 0);
    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.floor(target * eased).toLocaleString();
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  });
}

function observeCounters() {
  if (!counterElements.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounters();
          observer.disconnect();
        }
      });
    },
    { threshold: 0.35 }
  );
  counterElements.forEach((el) => observer.observe(el));
}

function initMouseGlow() {
  if (!mouseGlow) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  window.addEventListener("mousemove", (event) => {
    const x = event.clientX;
    const y = event.clientY;
    mouseGlow.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  });
}

function applyMobileTestimonialsLayout() {
  if (!testimonialTrack) return;

  const cards = Array.from(testimonialTrack.children);
  const mobileView = window.matchMedia("(max-width: 767px)").matches;

  if (!mobileView) {
    cards.forEach((card) => {
      card.style.display = "";
    });
    if (testimonialInterval) {
      clearInterval(testimonialInterval);
      testimonialInterval = null;
    }
    return;
  }

  cards.forEach((card, i) => {
    card.style.display = i === testimonialIndex ? "block" : "none";
  });

  if (!testimonialInterval) {
    testimonialInterval = setInterval(() => {
      testimonialIndex = (testimonialIndex + 1) % cards.length;
      cards.forEach((card, i) => {
        card.style.display = i === testimonialIndex ? "block" : "none";
      });
    }, 3800);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }

  updatePricingUI();
  billingToggle.addEventListener("click", handleToggleClick);
  signupForm.addEventListener("submit", handleSignup);
  applyMobileTestimonialsLayout();
  window.addEventListener("resize", applyMobileTestimonialsLayout);
  observeCounters();
  initMouseGlow();

  if (mobileMenuButton && mobileMenu) {
    mobileMenuButton.addEventListener("click", () => toggleMobileMenu());
    mobileNavLinks.forEach((link) => link.addEventListener("click", () => toggleMobileMenu(false)));
    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 768px)").matches) {
        toggleMobileMenu(false);
      }
    });
  }
});
