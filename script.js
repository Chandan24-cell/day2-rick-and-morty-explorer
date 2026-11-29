const API_URL = "https://rickandmortyapi.com/api/character";

const grid = document.getElementById("character-grid");
const message = document.getElementById("message");
const resultCount = document.getElementById("result-count");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const loadMoreButton = document.getElementById("load-more");

let nextPageUrl = null;
let totalShown = 0;

function showMessage(text, isError = false, loading = false) {
  message.hidden = false;
  message.classList.toggle("error", isError);
  message.innerHTML = loading
    ? '<span class="loader"></span><p></p>'
    : `<p>${text}</p>`;
  if (loading) message.querySelector("p").textContent = text;
}

function hideMessage() {
  message.hidden = true;
}

function createCharacterCard(character) {
  const card = document.createElement("article");
  card.className = "character-card";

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

async function fetchCharacters(url, append = false) {
  loadMoreButton.disabled = true;
  loadMoreButton.hidden = true;
  showMessage("Fetching characters from the API...", false, true);

  try {
    // fetch() sends the HTTP request; await waits for the response.
    const response = await fetch(url);

    // fetch() does not reject automatically for HTTP errors such as 404.
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    if (!append) {
      grid.replaceChildren();
      totalShown = 0;
    }

    data.results.forEach((character) => {
      grid.appendChild(createCharacterCard(character));
    });

    totalShown += data.results.length;
    nextPageUrl = data.info.next;
    resultCount.textContent = `Showing ${totalShown} character${totalShown === 1 ? "" : "s"}`;
    loadMoreButton.hidden = !nextPageUrl;
    hideMessage();
  } catch (error) {
    console.error("Unable to fetch characters:", error);
    showMessage("Could not load characters. Please check your internet connection and try again.", true);
    resultCount.textContent = "Something went wrong";
  } finally {
    loadMoreButton.disabled = false;
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const searchTerm = searchInput.value.trim();
  const url = searchTerm
    ? `${API_URL}/?name=${encodeURIComponent(searchTerm)}`
    : API_URL;
  fetchCharacters(url);
});

loadMoreButton.addEventListener("click", () => {
  if (nextPageUrl) fetchCharacters(nextPageUrl, true);
});

// Load the first page when the application starts.
fetchCharacters(API_URL);
