const API_URL = "https://rickandmortyapi.com/api/character";
const MAX_TOASTS = 3;
const TOAST_DURATION = 3200;

const grid = document.getElementById("character-grid");
const message = document.getElementById("message");
const resultCount = document.getElementById("result-count");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-button");
const loadMoreButton = document.getElementById("load-more");
const toastRegion = document.getElementById("toast-region");

let nextPageUrl = null;
let totalShown = 0;
let isLoading = false;
const toastTimers = new WeakMap();

function showMessage(text, { isError = false } = {}) {
  message.hidden = false;
  message.classList.toggle("error", isError);
  message.replaceChildren();
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  message.appendChild(paragraph);
}

function hideMessage() {
  message.hidden = true;
  message.classList.remove("error");
}

function removeToastImmediately(toast) {
  const timers = toastTimers.get(toast);
  if (timers?.auto) window.clearTimeout(timers.auto);
  if (timers?.fallback) window.clearTimeout(timers.fallback);
  toast.remove();
  toastTimers.delete(toast);
}

function dismissToast(toast) {
  const timers = toastTimers.get(toast);
  if (timers?.auto) window.clearTimeout(timers.auto);
  if (!toast.isConnected || toast.classList.contains("is-leaving")) return;

  toast.classList.add("is-leaving");
  const finish = () => {
    const currentTimers = toastTimers.get(toast);
    if (currentTimers?.fallback) window.clearTimeout(currentTimers.fallback);
    toast.removeEventListener("animationend", finish);
    toast.remove();
    toastTimers.delete(toast);
  };

  toast.addEventListener("animationend", finish, { once: true });
  const fallback = window.setTimeout(finish, 300);
  toastTimers.set(toast, { auto: null, fallback });
}

function showToast(text, type = "success", duration = TOAST_DURATION) {
  const safeType = ["success", "error", "info"].includes(type) ? type : "info";

  // Keep the notification stack small and remove the oldest toast when full.
  while (toastRegion.children.length >= MAX_TOASTS) {
    removeToastImmediately(toastRegion.firstElementChild);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${safeType}`;
  toast.setAttribute("role", safeType === "error" ? "alert" : "status");

  const icon = document.createElement("span");
  icon.className = "toast-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = safeType === "error" ? "!" : safeType === "info" ? "i" : "✓";

  const textElement = document.createElement("span");
  textElement.className = "toast-text";
  textElement.textContent = text;

  const closeButton = document.createElement("button");
  closeButton.className = "toast-close";
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Dismiss notification");
  closeButton.textContent = "×";
  closeButton.addEventListener("click", () => dismissToast(toast));

  toast.append(icon, textElement, closeButton);
  toastRegion.appendChild(toast);

  const auto = window.setTimeout(() => dismissToast(toast), duration);
  toastTimers.set(toast, { auto, fallback: null });
}

function setButtonLoading(button, loading, loadingLabel, normalLabel) {
  button.disabled = loading;
  button.classList.toggle("is-loading", loading);
  button.setAttribute("aria-busy", String(loading));
  button.textContent = loading ? loadingLabel : normalLabel;
}

function removeSkeletons() {
  grid.querySelectorAll(".skeleton-card").forEach((skeleton) => skeleton.remove());
}

function renderSkeletons(count = 8, append = false) {
  if (!append) grid.replaceChildren();

  for (let index = 0; index < count; index += 1) {
    const card = document.createElement("div");
    card.className = "skeleton-card";
    card.setAttribute("aria-hidden", "true");

    const image = document.createElement("div");
    image.className = "skeleton-block skeleton-image";

    const details = document.createElement("div");
    details.className = "skeleton-details";

    const name = document.createElement("div");
    name.className = "skeleton-block skeleton-line skeleton-name";
    const status = document.createElement("div");
    status.className = "skeleton-block skeleton-line skeleton-short";
    const origin = document.createElement("div");
    origin.className = "skeleton-block skeleton-line skeleton-origin";

    details.append(name, status, origin);
    card.append(image, details);
    grid.appendChild(card);
  }
}

function createCharacterCard(character, index) {
  const card = document.createElement("article");
  card.className = "character-card";
  card.style.setProperty("--card-index", String(Math.min(index, 8)));

  const image = document.createElement("img");
  image.src = character.image;
  image.alt = `Portrait of ${character.name}`;
  image.loading = "lazy";

  const content = document.createElement("div");
  content.className = "card-content";

  const name = document.createElement("h2");
  name.textContent = character.name;

  const status = document.createElement("p");
  status.className = "meta";
  const dot = document.createElement("span");
  const statusClass = ["Alive", "Dead"].includes(character.status)
    ? character.status.toLowerCase()
    : "unknown";
  dot.className = `dot ${statusClass}`;
  status.append(dot, document.createTextNode(`${character.status} · ${character.species}`));

  const origin = document.createElement("p");
  origin.className = "meta";
  origin.textContent = `Origin: ${character.origin.name}`;

  content.append(name, status, origin);
  card.append(image, content);
  return card;
}

async function fetchCharacters(url, { append = false, source = "search" } = {}) {
  // Guard against repeated clicks or form submissions while a request is active.
  if (isLoading) return;
  isLoading = true;

  setButtonLoading(searchButton, true, "Searching...", "Search");
  if (append) {
    setButtonLoading(loadMoreButton, true, "Loading...", "Load more");
    renderSkeletons(4, true);
  } else {
    nextPageUrl = null;
    loadMoreButton.hidden = true;
    loadMoreButton.disabled = true;
    renderSkeletons(8, false);
  }

  grid.setAttribute("aria-busy", "true");
  resultCount.textContent = append ? `Loading more characters...` : "Fetching characters...";
  hideMessage();

  try {
    const response = await fetch(url);
    if (!response.ok) {
      const error = new Error(`Request failed: ${response.status} ${response.statusText}`);
      error.status = response.status;
      throw error;
    }

    const data = await response.json();
    removeSkeletons();

    if (!append) {
      grid.replaceChildren();
      totalShown = 0;
    }

    data.results.forEach((character, index) => {
      const cardIndex = append ? grid.querySelectorAll(".character-card").length + index : index;
      grid.appendChild(createCharacterCard(character, cardIndex));
    });

    totalShown += data.results.length;
    nextPageUrl = data.info.next;
    resultCount.textContent = `Showing ${totalShown} character${totalShown === 1 ? "" : "s"}`;
    hideMessage();

    if (source === "initial") {
      showToast(`${data.results.length} characters loaded successfully.`, "success");
    } else if (source === "more") {
      showToast("More characters loaded successfully.", "success");
    } else if (data.results.length > 0) {
      showToast(`Found ${data.results.length} matching characters.`, "success");
    } else {
      showToast("No matching characters found.", "info");
    }
  } catch (error) {
    console.error("Unable to fetch characters:", error);
    removeSkeletons();

    if (error.status === 404) {
      if (!append) {
        grid.replaceChildren();
        totalShown = 0;
        nextPageUrl = null;
      }
      resultCount.textContent = "No results";
      showMessage("No characters found. Try another name.");
      showToast("No matching characters found.", "info");
    } else {
      if (!append && grid.querySelectorAll(".character-card").length === 0) {
        resultCount.textContent = "Unable to load characters";
      }
      showMessage("Could not load characters. Check your internet connection and try again.", { isError: true });
      showToast("Something went wrong while loading characters.", "error");
    }
  } finally {
    isLoading = false;
    grid.setAttribute("aria-busy", "false");
    setButtonLoading(searchButton, false, "Searching...", "Search");
    setButtonLoading(loadMoreButton, false, "Loading...", "Load more");
    loadMoreButton.hidden = !nextPageUrl;
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (isLoading) return;

  const searchTerm = searchInput.value.trim();
  const searchUrl = new URL(API_URL);
  if (searchTerm) searchUrl.searchParams.set("name", searchTerm);

  fetchCharacters(searchUrl.toString(), { append: false, source: "search" });
});

loadMoreButton.addEventListener("click", () => {
  if (isLoading || !nextPageUrl) return;
  fetchCharacters(nextPageUrl, { append: true, source: "more" });
});

// Fetch the first page when the application starts.
fetchCharacters(API_URL, { append: false, source: "initial" });
