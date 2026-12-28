// Keep each enhancement independent of the page's links and content.
const theme = document.querySelector(".theme-toggle");
const root = document.documentElement;
theme.hidden = false;
theme.setAttribute("aria-pressed", root.dataset.theme === "dark");
theme.addEventListener("click", () => {
  const dark = root.dataset.theme !== "dark";
  root.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", dark);
  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch {
    // The theme still works for this page if storage is unavailable.
  }
});

const links = [...document.querySelectorAll(".nav-links a")];
const sections = links.map(link => document.querySelector(link.hash));
const header = document.querySelector(".top-nav");
let current;

function updateNavigation() {
  const threshold = header.offsetHeight + 40;
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= threshold) index = i;
  });
  if (window.scrollY + window.innerHeight >= root.scrollHeight - 2) index = links.length - 1;
  if (current === links[index]) return;
  current?.removeAttribute("aria-current");
  current = links[index];
  current.setAttribute("aria-current", "location");
}

updateNavigation();
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
window.addEventListener("load", updateNavigation);

const starLabel = document.querySelector(".repo-stars span");
if (starLabel) {
  const repo = "NJU-PCALab/RAG-Diffusion";
  const refreshInterval = 5 * 60 * 1000;
  let lastAttempt = 0;

  async function refreshStars() {
    if (document.hidden || Date.now() - lastAttempt < refreshInterval) return;
    lastAttempt = Date.now();
    const sources = [
      [`https://api.github.com/repos/${repo}`, "stargazers_count"],
      [`https://img.shields.io/github/stars/${repo}.json`, "message"],
    ];
    for (const [url, field] of sources) {
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
        if (!response.ok) continue;
        const data = await response.json();
        if (data.isError || !/^\d+$/.test(data[field])) continue;
        const count = Number(data[field]);
        starLabel.textContent = `${count.toLocaleString("en-US")} GitHub ${count === 1 ? "star" : "stars"}`;
        return;
      } catch {
        // Keep the last count or the plain stargazers link when offline.
      }
    }
  }

  refreshStars();
  setInterval(refreshStars, refreshInterval);
  document.addEventListener("visibilitychange", refreshStars);
}

const filters = document.querySelector(".filters");
const groups = document.querySelectorAll(".publication-group");
for (const group of groups) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = group.querySelector("h3").textContent;
  button.setAttribute("aria-pressed", "false");
  filters.append(button);
}
filters.hidden = false;
filters.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const selected = [...filters.children].indexOf(button);
  for (const item of filters.children) item.setAttribute("aria-pressed", item === button);
  groups.forEach((group, i) => group.hidden = selected !== 0 && selected !== i + 1);
  updateNavigation();
});

const preview = document.querySelector(".preview");
if (preview.showModal) {
  const figure = preview.querySelector("img");
  for (const image of document.querySelectorAll("#publications .publication-image")) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "zoom";
    button.setAttribute("aria-label", "Enlarge " + image.alt);
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg>';
    image.replaceWith(button);
    button.prepend(image);
    button.addEventListener("click", () => {
      figure.src = image.src;
      figure.alt = image.alt;
      preview.showModal();
    });
  }
  preview.addEventListener("click", event => {
    if (event.target === preview) preview.close();
  });
}
