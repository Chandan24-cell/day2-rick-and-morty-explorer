# Day 2 – Rick & Morty Explorer

A responsive character explorer built with HTML, CSS, and vanilla JavaScript. It demonstrates asynchronous API requests using `fetch()` and `async/await`.

## Features
- Fetches character data from the public Rick and Morty API.
- Displays character portraits, names, status, species, and origin.
- Search characters by name.
- Load more results using API pagination.
- Loading and error states.
- Responsive card grid.

## Run locally
1. Download and extract the project.
2. Open the project folder in VS Code.
3. Open `index.html` in a browser. For the best development experience, use the VS Code Live Server extension.

No API key or package installation is required.

## API
https://rickandmortyapi.com/documentation

## Concepts demonstrated
- `fetch()` to make an HTTP request.
- `async/await` to handle asynchronous operations.
- `response.ok` to check HTTP status.
- `response.json()` to parse JSON.
- `try/catch/finally` for error and loading-state handling.
- DOM methods to render cards safely.

## Screenshots

### Main Page
![Main Page](screenshots/day2-main-page.png)

### Search Results
![Search Results](screenshots/day2-search-results.png)

### Load More
![Load More](screenshots/day2-load-more.png)
