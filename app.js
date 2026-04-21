// ── STATE ──
let activeCategory = "All";

// ── BOOT ──
document.addEventListener("DOMContentLoaded", () => {
  initHero();
  initFilters();
  renderFeatured();
  renderAllPosts();
  initAbout();
  initFooter();
  initNav();
  handleRoute();
});

window.addEventListener("hashchange", handleRoute);

// ── ROUTING ──
function handleRoute() {
  const hash = window.location.hash;
  if (hash === "#about") { showPage("about"); return; }
  if (hash.startsWith("#post-")) {
    const slug = hash.replace("#post-", "");
    const post = BLOG_DATA.posts.find((p) => p.slug === slug);
    if (post) { renderPost(post); showPage("post"); return; }
  }
  showPage("home");
}

function showPage(name) {
  ["home", "post", "about"].forEach((p) => {
    document.getElementById(`page-${p}`).classList.toggle("hidden", p !== name);
  });
  updateNavActive(name);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function navigate(dest) {
  if (dest === "home") { window.location.hash = ""; showPage("home"); return; }
  if (dest === "about") { window.location.hash = "#about"; showPage("about"); return; }
}

function openPost(slug) {
  window.location.hash = `#post-${slug}`;
}

// ── NAV ──
function initNav() {
  const avail = document.getElementById("nav-avail");
  avail.textContent = BLOG_DATA.site.available ? "Available" : "Unavailable";
}

function updateNavActive(page) {
  document.querySelectorAll(".nav-link").forEach((a) => {
    a.classList.toggle("active", a.dataset.page === page);
  });
}

// ── HERO ──
function initHero() {
  document.getElementById("hero-posts-count").textContent = BLOG_DATA.posts.length;
  document.getElementById("hero-tagline").textContent = BLOG_DATA.site.tagline;
  document.getElementById("hero-desc").textContent = BLOG_DATA.site.bio;
  document.title = BLOG_DATA.site.name;
}

// ── FILTERS ──
function initFilters() {
  const wrap = document.getElementById("category-filters");
  BLOG_DATA.categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = "filter-btn" + (cat === activeCategory ? " active" : "");
    btn.textContent = cat;
    btn.onclick = () => {
      activeCategory = cat;
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderFeatured();
      renderAllPosts();
    };
    wrap.appendChild(btn);
  });
}

// ── FEATURED ──
function renderFeatured() {
  const wrap = document.getElementById("featured-posts");
  const section = document.getElementById("featured-section");
  const posts = BLOG_DATA.posts.filter(
    (p) => p.featured && (activeCategory === "All" || p.category === activeCategory)
  );
  wrap.innerHTML = "";
  section.classList.toggle("hidden", posts.length === 0);
  posts.forEach((post, i) => {
    const el = document.createElement("div");
    el.className = "glass-card featured-card anim";
    el.style.animationDelay = `${i * 0.1}s`;
    el.innerHTML = `
      <div class="card-cat">${esc(post.category)}</div>
      <div class="card-title">${esc(post.title)}</div>
      <div class="card-excerpt">${esc(post.excerpt)}</div>
      <div class="card-footer">
        <div class="card-tags">${post.tags.map((t) => `<span class="card-tag">${esc(t)}</span>`).join("")}</div>
        <span class="card-date">${fmtDate(post.date)}</span>
      </div>`;
    el.onclick = () => openPost(post.slug);
    wrap.appendChild(el);
  });
}

// ── ALL POSTS ──
function renderAllPosts() {
  const wrap = document.getElementById("all-posts");
  const noResults = document.getElementById("no-results");
  const posts = BLOG_DATA.posts.filter(
    (p) => !p.featured && (activeCategory === "All" || p.category === activeCategory)
  );
  wrap.innerHTML = "";
  noResults.classList.toggle("hidden", posts.length > 0);
  posts.forEach((post, i) => {
    const el = document.createElement("div");
    el.className = "post-row anim";
    el.style.animationDelay = `${i * 0.06}s`;
    el.innerHTML = `
      <span class="post-row-category">${esc(post.category)}</span>
      <span class="post-row-title">${esc(post.title)}</span>
      <div class="post-row-meta">
        <span>${fmtDate(post.date)}</span>
        <span>${post.readTime}</span>
      </div>
      <span class="post-row-arrow">→</span>`;
    el.onclick = () => openPost(post.slug);
    wrap.appendChild(el);
  });
}

// ── POST PAGE ──
function renderPost(post) {
  const el = document.getElementById("post-content");
  el.innerHTML = `
    <div class="anim">
      <div class="post-cat">${esc(post.category)}</div>
      <h1 class="post-title">${esc(post.title)}</h1>
      <div class="post-meta-row">
        <span>${fmtDate(post.date)}</span>
        <span>·</span>
        <span>${post.readTime}</span>
      </div>
      <div class="post-tags">${post.tags.map((t) => `<span class="post-tag">${esc(t)}</span>`).join("")}</div>
    </div>
    <div class="post-divider"></div>
    <div class="post-body anim" style="animation-delay:0.1s">${post.content}</div>`;
}

// ── ABOUT PAGE ──
function initAbout() {
  const s = BLOG_DATA.site;
  const a = BLOG_DATA.about;

  // Profile hero
  document.getElementById("profile-avatar").textContent = s.avatar;
  document.getElementById("profile-name").textContent = s.author;
  document.getElementById("profile-role").textContent = s.role;
  document.getElementById("profile-location-text").textContent = s.location;
  document.getElementById("profile-intro").textContent = a.intro;
  document.getElementById("profile-avail").textContent = s.available ? "Available for work" : "Not available";

  // Socials
  const socialWrap = document.getElementById("profile-socials");
  Object.entries(s.socials).forEach(([label, url]) => {
    const a = document.createElement("a");
    a.className = "profile-social-btn";
    a.href = url;
    a.target = "_blank";
    a.textContent = cap(label);
    socialWrap.appendChild(a);
  });

  // Skills
  const skillsWrap = document.getElementById("skills-grid");
  a.skills.forEach((group) => {
    const card = document.createElement("div");
    card.className = "skill-card";
    card.innerHTML = `
      <div class="skill-card-title">${esc(group.category)}</div>
      <div class="skill-items">${group.items.map((i) => `<span class="skill-item">${esc(i)}</span>`).join("")}</div>`;
    skillsWrap.appendChild(card);
  });

  // Projects
  const projWrap = document.getElementById("projects-grid");
  a.projects.forEach((p) => {
    const statusClass = p.status === "Shipped" ? "status-shipped" : "status-progress";
    const card = document.createElement("div");
    card.className = "project-card";
    card.innerHTML = `
      <div class="project-header">
        <div class="project-name">${esc(p.name)}</div>
        <span class="project-status ${statusClass}">${esc(p.status)}</span>
      </div>
      <div class="project-desc">${esc(p.desc)}</div>
      <div class="project-tags">${p.tags.map((t) => `<span class="project-tag">${esc(t)}</span>`).join("")}</div>
      <a href="${p.link}" class="project-link">View Project →</a>`;
    projWrap.appendChild(card);
  });

  // Timeline
  const tlWrap = document.getElementById("timeline");
  a.timeline.forEach((item) => {
    const el = document.createElement("div");
    el.className = "timeline-item";
    el.innerHTML = `
      <div class="timeline-year">${esc(item.year)}</div>
      <div class="timeline-title">${esc(item.title)}</div>
      <div class="timeline-desc">${esc(item.desc)}</div>`;
    tlWrap.appendChild(el);
  });
}

// ── FOOTER ──
function initFooter() {
  const s = BLOG_DATA.site;
  document.getElementById("footer-copy").textContent = `© ${new Date().getFullYear()} ${s.name}`;
  const links = document.getElementById("footer-links");
  Object.entries(s.socials).forEach(([label, url]) => {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.textContent = cap(label);
    links.appendChild(a);
  });
}

// ── UTILS ──
function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function fmtDate(d) {
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }