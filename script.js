let currentIndex = 0;
let siteTools = [];

const staticToolsDB = [
  { name: "مولد النصوص AI", page: "tools.html", icon: "🤖", desc: "اكتب مقالات ومنشورات", category: "الأدوات" },
  { name: "مولد الصور", page: "tools.html", icon: "🖼️", desc: "حول النص لصورة", category: "الأدوات" },
  { name: "تحليل البيانات", page: "tools.html", icon: "📊", desc: "ارفع ملف Excel", category: "الأدوات" },
  { name: "أدوات مساعدة", page: "tools.html", icon: "⚙️", desc: "تحويلات وحاسبات", category: "الأدوات" },
  { name: "ChatGPT", page: "ai.html", icon: "✍️", desc: "للكتابة والبرمجة", category: "أدوات الذكاء" },
  { name: "Midjourney", page: "ai.html", icon: "🎨", desc: "لتوليد الصور", category: "أدوات الذكاء" },
  { name: "Suno AI", page: "ai.html", icon: "🎵", desc: "لإنشاء الموسيقى", category: "أدوات الذكاء" },
  { name: "Runway", page: "ai.html", icon: "🎬", desc: "لتوليد الفيديو", category: "أدوات الذكاء" }
];

function escapeHtml(str) {
  return String(str || "").replace(/[&<>"']/g, m => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

function moveSlide(step) {
  const slides = document.getElementById("slides");
  if (!slides || !slides.children.length) return;
  const total = slides.children.length;
  currentIndex = (currentIndex + step + total) % total;
  slides.style.transform = `translateX(-${currentIndex * 100}%)`;
}

setInterval(() => moveSlide(1), 4000);

function applySavedTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "light") {
    document.documentElement.setAttribute("data-theme", "light");
    document.body.setAttribute("data-theme", "light");
  } else {
    document.documentElement.removeAttribute("data-theme");
    document.body.removeAttribute("data-theme");
  }
}

function toggleTheme() {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  if (isLight) {
    document.documentElement.removeAttribute("data-theme");
    document.body.removeAttribute("data-theme");
    localStorage.setItem("theme", "dark");
  } else {
    document.documentElement.setAttribute("data-theme", "light");
    document.body.setAttribute("data-theme", "light");
    localStorage.setItem("theme", "light");
  }
}

function resolvePage(tool) {
  if (tool.sectionPage) return tool.sectionPage;
  const c = (tool.category || "").toLowerCase();
  if (c.includes("ذكاء") || c.includes("ai")) return "ai.html";
  if (c.includes("اختبار") || c.includes("إختبار") || c.includes("test")) return "tests.html";
  if (c.includes("مشروع") || c.includes("مشاريع") || c.includes("project")) return "projects.html";
  return "tools.html";
}

function getToolHref(tool) {
  if (tool.link && tool.link.trim() !== "" && tool.link.trim() !== "#") {
    return tool.link.trim();
  }
  return resolvePage(tool);
}

function isExternalUrl(url) {
  return /^https?:\/\//i.test(url);
}

function openDestination(url) {
  if (isExternalUrl(url)) {
    window.open(url, "_blank", "noopener,noreferrer");
  } else {
    window.location.href = url;
  }
}

function buildToolCard(tool) {
  const href = getToolHref(tool);
  const card = document.createElement("div");
  card.className = "tool-card dynamic-tool";
  card.style.cursor = "pointer";
  card.onclick = () => openDestination(href);

  const desc = tool.description || tool.desc || "";
  card.innerHTML = `
    <div class="tool-icon">${escapeHtml(tool.icon || "🔧")}</div>
    <h3>${escapeHtml(tool.name)}</h3>
    ${desc ? `<p>${escapeHtml(desc)}</p>` : ""}
    <a href="${escapeHtml(href)}" ${isExternalUrl(href) ? 'target="_blank" rel="noopener noreferrer"' : ""} onclick="event.stopPropagation()" style="display:inline-block;margin-top:8px;color:var(--accent);text-decoration:none;font-size:14px">فتح ←</a>
  `;
  return card;
}

function buildProjectCard(item) {
  const href = getToolHref(item);
  const card = document.createElement("div");
  card.className = "project-card dynamic-tool";
  const desc = item.description || item.desc || "";
  card.innerHTML = `
    <h3>${escapeHtml((item.icon ? item.icon + " " : "") + item.name)}</h3>
    ${desc ? `<p>${escapeHtml(desc)}</p>` : ""}
    <a href="${escapeHtml(href)}" ${isExternalUrl(href) ? 'target="_blank" rel="noopener noreferrer"' : ""}>فتح</a>
  `;
  return card;
}

function renderToolsForCurrentPage() {
  if (!Array.isArray(siteTools) || !siteTools.length) return;

  const path = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  const toolsGrid = document.querySelector(".tools-grid");
  const projectsGrid = document.querySelector(".projects-grid");

  document.querySelectorAll(".dynamic-tool").forEach(el => el.remove());

  if (path === "" || path === "index.html") {
    if (!toolsGrid) return;
    const latest = [...siteTools].slice(-6);
    latest.forEach(t => toolsGrid.prepend(buildToolCard(t)));
    return;
  }

  if (path === "tools.html") {
    if (!toolsGrid) return;
    siteTools.forEach(t => toolsGrid.prepend(buildToolCard(t)));
    return;
  }

  if (path === "ai.html") {
    if (!toolsGrid) return;
    siteTools
      .filter(t => resolvePage(t) === "ai.html")
      .forEach(t => toolsGrid.prepend(buildToolCard(t)));
    return;
  }

  if (path === "tests.html") {
    if (!toolsGrid) return;
    siteTools
      .filter(t => resolvePage(t) === "tests.html")
      .forEach(t => toolsGrid.prepend(buildToolCard(t)));
    return;
  }

  if (path === "projects.html") {
    const targetGrid = projectsGrid || toolsGrid;
    if (!targetGrid) return;
    siteTools
      .filter(t => resolvePage(t) === "projects.html")
      .forEach(t => {
        if (projectsGrid) {
          targetGrid.prepend(buildProjectCard(t));
        } else {
          targetGrid.prepend(buildToolCard(t));
        }
      });
  }
}

function searchTools() {
  const input = document.getElementById("searchInput");
  const results = document.getElementById("searchResults");
  if (!input || !results) return;

  const q = input.value.trim().toLowerCase();
  results.innerHTML = "";
  if (q.length < 1) {
    results.style.display = "none";
    return;
  }

  const normalizedRemote = siteTools.map(t => ({
    name: t.name || "",
    desc: t.description || t.desc || "",
    keywords: t.keywords || "",
    category: t.category || "",
    icon: t.icon || "🔧",
    page: getToolHref(t)
  }));

  const combined = [...normalizedRemote, ...staticToolsDB];
  const filtered = combined.filter(t =>
    t.name.toLowerCase().includes(q) ||
    t.desc.toLowerCase().includes(q) ||
    t.keywords.toLowerCase().includes(q) ||
    t.category.toLowerCase().includes(q)
  );

  if (filtered.length > 0) {
    filtered.slice(0, 10).forEach(t => {
      const div = document.createElement("div");
      div.className = "search-item";
      div.onclick = () => openDestination(t.page);
      div.innerHTML = `${escapeHtml(t.icon)} <b>${escapeHtml(t.name)}</b>${t.category ? `<div style="font-size:12px;opacity:.75">${escapeHtml(t.category)}</div>` : ""}`;
      results.appendChild(div);
    });
    results.style.display = "block";
  } else {
    results.innerHTML = `<div class="search-item">لا توجد نتائج</div>`;
    results.style.display = "block";
  }
}

document.addEventListener("click", e => {
  const input = document.getElementById("searchInput");
  const results = document.getElementById("searchResults");
  if (input && results && !results.contains(e.target) && e.target !== input) {
    results.style.display = "none";
  }
});

async function loadToolsJson() {
  try {
    const res = await fetch("tools.json?v=" + Date.now());
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        siteTools = data;
        renderToolsForCurrentPage();
      }
    }
  } catch (err) {
    console.warn("تعذر تحميل tools.json:", err);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  applySavedTheme();
  loadToolsJson();
});