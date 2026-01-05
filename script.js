const API_BASE = "";

// Mobile menu toggle
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", () => {
    mobileMenu.style.display =
      mobileMenu.style.display === "flex" ? "none" : "flex";
  });
}

// Simple scroll reveal effect
const revealElements = document.querySelectorAll(".reveal");

const handleScrollReveal = () => {
  const triggerBottom = window.innerHeight * 0.86;

  revealElements.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < triggerBottom) {
      el.classList.add("visible");
    }
  });
};

window.addEventListener("scroll", handleScrollReveal);
window.addEventListener("load", handleScrollReveal);

// Smooth scroll buttons
const viewNoticesBtn = document.getElementById("viewNoticesBtn");
const ctaDemoBtn = document.getElementById("ctaDemoBtn");
const getStartedBtn = document.getElementById("getStartedBtn");
const getStartedBtnMobile = document.getElementById("getStartedBtnMobile");
const ctaAdminPanelBtn = document.getElementById("ctaAdminPanelBtn");

const scrollToSection = (id) => {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth" });
  }
};

viewNoticesBtn?.addEventListener("click", () => scrollToSection("live-notices"));
ctaDemoBtn?.addEventListener("click", () => openLoginModal());
ctaAdminPanelBtn?.addEventListener("click", () => openLoginModal());
getStartedBtn?.addEventListener("click", () => openLoginModal());
getStartedBtnMobile?.addEventListener("click", () => openLoginModal());

// Admin login modal
const adminLoginBtn = document.getElementById("adminLoginBtn");
const adminLoginBtnMobile = document.getElementById("adminLoginBtnMobile");
const loginModalBackdrop = document.getElementById("loginModalBackdrop");
const closeLoginBtn = document.getElementById("closeLoginBtn");
const loginForm = document.getElementById("loginForm");
const loginStatus = document.getElementById("loginStatus");

const openLoginModal = () => {
  if (loginModalBackdrop) loginModalBackdrop.style.display = "flex";
};

const closeLoginModal = () => {
  if (loginModalBackdrop) loginModalBackdrop.style.display = "none";
  if (loginStatus) loginStatus.textContent = "";
};

adminLoginBtn?.addEventListener("click", openLoginModal);
adminLoginBtnMobile?.addEventListener("click", openLoginModal);
closeLoginBtn?.addEventListener("click", closeLoginModal);

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginStatus.textContent = "Logging in...";
    loginStatus.className = "form-status";

    const formData = new FormData(loginForm);
    const email = formData.get("email");
    const password = formData.get("password");

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (data && data.success && data.token) {
        loginStatus.textContent = "Login successful. Redirecting...";
        loginStatus.classList.add("success");
        localStorage.setItem("noticenow_token", data.token);
        setTimeout(() => {
          window.location.href = "/admin.html";
        }, 700);
      } else {
        loginStatus.textContent = data.message || "Invalid credentials.";
        loginStatus.classList.add("error");
      }
    } catch (err) {
      console.error(err);
      loginStatus.textContent = "Error connecting to server.";
      loginStatus.classList.add("error");
    }
  });
}

// Fetch and render notices (public)
const noticeList = document.getElementById("noticeList");
const noNoticesMsg = document.getElementById("noNoticesMsg");
const categoryFilter = document.getElementById("categoryFilter");
const audienceFilter = document.getElementById("audienceFilter");
const clearFiltersBtn = document.getElementById("clearFiltersBtn");

async function fetchNotices() {
  if (!noticeList) return;

  const params = new URLSearchParams();
  if (categoryFilter?.value) params.append("category", categoryFilter.value);
  if (audienceFilter?.value) params.append("audience", audienceFilter.value);

  const query = params.toString() ? `?${params.toString()}` : "";

  try {
    const res = await fetch(`${API_BASE}/api/notices${query}`);
    const data = await res.json();

    noticeList.innerHTML = "";
    if (!data || !Array.isArray(data) || data.length === 0) {
      if (noNoticesMsg) noNoticesMsg.style.display = "block";
      return;
    } else if (noNoticesMsg) {
      noNoticesMsg.style.display = "none";
    }

    data.forEach((notice) => {
      const card = document.createElement("div");
      card.className = "notice-card";

      const created = notice.created_at
        ? new Date(notice.created_at).toLocaleString()
        : "";
      const expires = notice.expires_at
        ? new Date(notice.expires_at).toLocaleDateString()
        : "No expiry";

      card.innerHTML = `
        <div class="notice-header">
          <div>
            <div class="notice-title">${notice.title || ""}</div>
            <div class="notice-body">${(notice.body || "").slice(0, 160)}${
        (notice.body || "").length > 160 ? "..." : ""
      }</div>
          </div>
          <div>
            <span class="notice-pill">${notice.category || "General"}</span>
          </div>
        </div>
        <div class="notice-meta">
          <span>${notice.audience || "Everyone"}</span>
          <span>Created: ${created}</span>
          <span>Expires: ${expires}</span>
        </div>
        ${
          notice.attachment_url
            ? `<div class="notice-attachment">
              <a href="${notice.attachment_url}" target="_blank" rel="noopener noreferrer">
                View attachment
              </a>
            </div>`
            : ""
        }
      `;
      noticeList.appendChild(card);
    });
  } catch (err) {
    console.error("Error fetching notices", err);
    if (noNoticesMsg) {
      noNoticesMsg.textContent = "Error loading notices. Check if backend is running.";
      noNoticesMsg.style.display = "block";
    }
  }
}

categoryFilter?.addEventListener("change", fetchNotices);
audienceFilter?.addEventListener("change", fetchNotices);
clearFiltersBtn?.addEventListener("click", () => {
  if (categoryFilter) categoryFilter.value = "";
  if (audienceFilter) audienceFilter.value = "";
  fetchNotices();
});

window.addEventListener("load", fetchNotices);
