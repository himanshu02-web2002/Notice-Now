const API_BASE = "";

// Check auth token
const token = localStorage.getItem("noticenow_token");
if (!token) {
  alert("You must be logged in as admin to access this page.");
  window.location.href = "/";
}

const adminNoticeList = document.getElementById("adminNoticeList");
const adminNoNoticesMsg = document.getElementById("adminNoNoticesMsg");
const adminCategoryFilter = document.getElementById("adminCategoryFilter");
const adminAudienceFilter = document.getElementById("adminAudienceFilter");
const adminClearFiltersBtn = document.getElementById("adminClearFiltersBtn");
const adminNoticeForm = document.getElementById("adminNoticeForm");
const adminFormStatus = document.getElementById("adminFormStatus");
const backToSiteBtn = document.getElementById("backToSiteBtn");
const logoutBtn = document.getElementById("logoutBtn");

backToSiteBtn?.addEventListener("click", () => {
  window.location.href = "/";
});

logoutBtn?.addEventListener("click", () => {
  localStorage.removeItem("noticenow_token");
  window.location.href = "/";
});

async function fetchAdminNotices() {
  const params = new URLSearchParams();
  if (adminCategoryFilter?.value) params.append("category", adminCategoryFilter.value);
  if (adminAudienceFilter?.value) params.append("audience", adminAudienceFilter.value);

  const query = params.toString() ? `?${params.toString()}` : "";

  try {
    const res = await fetch(`${API_BASE}/api/notices/all${query}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.status === 401) {
      alert("Session expired. Please log in again.");
      localStorage.removeItem("noticenow_token");
      window.location.href = "/";
      return;
    }

    const data = await res.json();

    adminNoticeList.innerHTML = "";
    if (!data || !Array.isArray(data) || data.length === 0) {
      if (adminNoNoticesMsg) adminNoNoticesMsg.style.display = "block";
      return;
    } else if (adminNoNoticesMsg) {
      adminNoNoticesMsg.style.display = "none";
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
            <div class="notice-body">${notice.body || ""}</div>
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
        <div class="notice-meta" style="margin-top: 10px; justify-content: flex-end; gap: 8px;">
          <button class="btn btn-outline btn-sm" data-id="${notice.id}" data-action="delete">Delete</button>
        </div>
      `;
      adminNoticeList.appendChild(card);
    });
  } catch (err) {
    console.error("Error fetching admin notices", err);
    if (adminNoNoticesMsg) {
      adminNoNoticesMsg.textContent = "Error loading notices.";
      adminNoNoticesMsg.style.display = "block";
    }
  }
}

adminCategoryFilter?.addEventListener("change", fetchAdminNotices);
adminAudienceFilter?.addEventListener("change", fetchAdminNotices);
adminClearFiltersBtn?.addEventListener("click", () => {
  if (adminCategoryFilter) adminCategoryFilter.value = "";
  if (adminAudienceFilter) adminAudienceFilter.value = "";
  fetchAdminNotices();
});

// Create notice from admin
if (adminNoticeForm) {
  adminNoticeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    adminFormStatus.textContent = "Saving notice...";
    adminFormStatus.className = "form-status";

    const formData = new FormData(adminNoticeForm);

    try {
      const res = await fetch(`${API_BASE}/api/notices`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (data && data.success) {
        adminFormStatus.textContent = "Notice saved successfully.";
        adminFormStatus.classList.add("success");
        adminNoticeForm.reset();
        fetchAdminNotices();
      } else {
        adminFormStatus.textContent =
          data.message || "Failed to save notice.";
        adminFormStatus.classList.add("error");
      }
    } catch (err) {
      console.error(err);
      adminFormStatus.textContent = "Error connecting to server.";
      adminFormStatus.classList.add("error");
    }
  });
}

// Delete notice
adminNoticeList?.addEventListener("click", async (e) => {
  const target = e.target;
  if (target && target.dataset && target.dataset.action === "delete") {
    const id = target.dataset.id;
    if (!id) return;

    const confirmDelete = window.confirm("Delete this notice?");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`${API_BASE}/api/notices/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (data && data.success) {
        fetchAdminNotices();
      } else {
        alert(data.message || "Failed to delete notice.");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting notice.");
    }
  }
});

window.addEventListener("load", fetchAdminNotices);
