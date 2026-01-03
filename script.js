// Strict mode for better error handling
"use strict";

document.addEventListener("DOMContentLoaded", function () {
  // Configuration
  const CONFIG = {
    navbarOffset: 30,
    activeNavOffset: 100,
    scrollThreshold: 50,
    backToTopThreshold: 300,
    toastDelay: 3000,
  };

  // ==================== 1. BOOTSTRAP COMPONENTS INIT ====================
  function initBootstrapComponents() {
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(
      document.querySelectorAll('[data-bs-toggle="tooltip"]')
    );
    tooltipTriggerList.map((el) => new bootstrap.Tooltip(el));

    // Initialize popovers
    const popoverTriggerList = [].slice.call(
      document.querySelectorAll('[data-bs-toggle="popover"]')
    );
    popoverTriggerList.map((el) => new bootstrap.Popover(el));

    // Smooth scroll for internal links
    const navbarHeight = document.querySelector(".navbar")?.offsetHeight || 0;

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", function (e) {
        const targetId = this.getAttribute("href");
        if (targetId === "#") return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          const offset = navbarHeight + CONFIG.navbarOffset;

          window.scrollTo({
            top: targetElement.offsetTop - offset,
            behavior: "smooth",
          });

          // Update active nav link
          document.querySelectorAll(".nav-link").forEach((link) => link.classList.remove("active"));
          this.classList.add("active");
        }
      });
    });
  }

  // ==================== 2. NAVBAR SCROLL EFFECT ====================
  function initNavbarScroll() {
    const navbar = document.querySelector(".navbar");
    if (!navbar) return;

    function handleScroll() {
      if (window.scrollY > CONFIG.scrollThreshold) {
        navbar.classList.add("scrolled", "shadow");
      } else {
        navbar.classList.remove("scrolled", "shadow");
      }
    }

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Initial check
  }

  // ==================== 3. FORM HANDLING ====================
  function initForms() {
    // Set default date for reservation
    const dateInput = document.getElementById("bookingDate");
    if (dateInput) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split("T")[0];
      const todayStr = new Date().toISOString().split("T")[0];

      dateInput.value = tomorrowStr;
      dateInput.min = todayStr;
    }

    // Bootstrap validation
    const forms = document.querySelectorAll(".needs-validation");
    Array.from(forms).forEach((form) => {
      form.addEventListener(
        "submit",
        function (e) {
          if (!form.checkValidity()) {
            e.preventDefault();
            e.stopPropagation();
          } else {
            e.preventDefault();
            const successMsg =
              form.id === "contactForm" ? "Pesan berhasil dikirim!" : "Reservasi berhasil dikirim!";
            handleFormSubmit(this, successMsg);
          }
          form.classList.add("was-validated");
        },
        false
      );
    });
  }

  function handleFormSubmit(form, successMessage = "Form berhasil dikirim!") {
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;

    // Show loading state
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Memproses...';
    submitBtn.disabled = true;
    submitBtn.classList.add("is-loading");

    // Simulate API call
    setTimeout(() => {
      showBootstrapToast(successMessage, "success");
      form.reset();

      // Reset date input if exists
      const dateInput = form.querySelector('input[type="date"]');
      if (dateInput) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.value = tomorrow.toISOString().split("T")[0];
      }

      form.classList.remove("was-validated");

      // Restore button
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
      submitBtn.classList.remove("is-loading");
    }, 1500);
  }

  // ==================== 4. CART FUNCTIONALITY ====================
  function initAddToCart() {
    document.querySelectorAll(".add-to-cart").forEach((button) => {
      button.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();

        const card = this.closest(".card");
        const itemName = card.querySelector(".card-title").textContent;
        const itemPrice =
          card.querySelector(".menu-price-badge strong")?.textContent ||
          card.querySelector("strong").textContent;

        showBootstrapToast(`${itemName} ditambahkan ke keranjang - ${itemPrice}`, "success");

        const originalHTML = this.innerHTML;
        const originalClass = this.className;

        this.innerHTML = '<i class="bi bi-check-circle me-2"></i>Ditambahkan';
        this.className = "btn btn-success w-100";
        this.disabled = true;

        setTimeout(() => {
          this.innerHTML = originalHTML;
          this.className = originalClass;
          this.disabled = false;
        }, 2000);
      });
    });
  }

  // ==================== 5. TOAST NOTIFICATIONS ====================
  function showBootstrapToast(message, type = "success") {
    // Remove existing toasts
    document.querySelectorAll(".toast-container").forEach((container) => container.remove());

    const toastContainer = document.createElement("div");
    toastContainer.className = "toast-container position-fixed top-0 end-0 p-3";

    const toastId = "toast-" + Date.now();
    const icon = type === "success" ? "bi-check-circle-fill" : "bi-exclamation-circle-fill";
    const bgClass = type === "success" ? "bg-success" : "bg-warning";

    toastContainer.innerHTML = `
      <div id="${toastId}" class="toast align-items-center text-white ${bgClass} border-0" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="d-flex">
          <div class="toast-body">
            <i class="bi ${icon} me-2"></i>${message}
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>
    `;

    document.body.appendChild(toastContainer);

    const toastEl = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastEl, {
      animation: true,
      autohide: true,
      delay: CONFIG.toastDelay,
    });
    toast.show();

    toastEl.addEventListener("hidden.bs.toast", () => toastContainer.remove());
  }

  // ==================== 6. BACK TO TOP ====================
  function initBackToTop() {
    const backToTop = document.createElement("a");
    backToTop.href = "#home";
    backToTop.className = "back-to-top";
    backToTop.innerHTML = '<i class="bi bi-chevron-up"></i>';
    backToTop.setAttribute("aria-label", "Kembali ke atas");
    document.body.appendChild(backToTop);

    window.addEventListener("scroll", () => {
      if (window.scrollY > CONFIG.backToTopThreshold) {
        backToTop.classList.add("show");
      } else {
        backToTop.classList.remove("show");
      }
    });
  }

  // ==================== 7. ACTIVE NAV SCROLL SPY ====================
  function initActiveNavOnScroll() {
    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll(".nav-link");
    const navbarHeight = document.querySelector(".navbar")?.offsetHeight || 0;

    window.addEventListener("scroll", () => {
      let current = "";

      sections.forEach((section) => {
        const sectionTop = section.offsetTop;
        if (window.scrollY >= sectionTop - navbarHeight - CONFIG.activeNavOffset) {
          current = section.getAttribute("id");
        }
      });

      navLinks.forEach((link) => {
        link.classList.remove("active");
        if (link.getAttribute("href") === `#${current}`) {
          link.classList.add("active");
        }
      });
    });
  }

  // ==================== 8. UTILS ====================
  function updateFooterYear() {
    const yearElement = document.getElementById("current-year");
    if (yearElement) {
      yearElement.textContent = new Date().getFullYear();
    }
  }

  function initScrollAnimations() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("fade-in");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );

    document.querySelectorAll(".card, section").forEach((el) => observer.observe(el));
  }

  // ==================== INITIALIZATION ====================
  function initialize() {
    initBootstrapComponents();
    initNavbarScroll();
    initForms();
    initAddToCart();
    initBackToTop();
    initActiveNavOnScroll();
    initScrollAnimations();
    updateFooterYear();

    console.log("🚀 AA Restaurant - Optimized & Ready!");
  }

  initialize();
});
