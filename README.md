# Day 2 – Rick & Morty Explorer: Aesthetic CSS Micro-effects

A responsive character explorer built with HTML, CSS, and vanilla JavaScript. It consumes the public Rick and Morty API and demonstrates asynchronous data fetching alongside polished UI micro-interactions.

## Features
- Fetches character data from the public Rick and Morty API.
- Displays character portraits, names, status, species, and origin.
- Search characters by name.
- Load more results using API pagination.
- Skeleton placeholders while requests are running.
- Duplicate-request protection and disabled/loading button states.
- Animated card entrance, hover lift, and image zoom effects.
- Reusable success, information, and error toast notifications.
- Toast close button, automatic dismissal, and a maximum of three visible notifications.
- Smooth search focus and button interactions.
- Responsive card grid and reduced-motion accessibility support.

## Run locally
1. Open this folder in VS Code.
2. Open `index.html` in a browser. For the best development experience, use the VS Code Live Server extension.
3. An internet connection is required to retrieve character data.

No API key, Node.js, or package installation is required.

## API
https://rickandmortyapi.com/documentation

## Concepts demonstrated
- `fetch()` and `async/await` for asynchronous HTTP requests.
- `response.ok` and `response.json()` for response handling.
- `try/catch/finally` for error handling and cleanup.
- Request locking to prevent overlapping fetch operations.
- DOM methods to render cards and skeleton placeholders safely.
- CSS keyframes, transitions, hover/focus states, and `prefers-reduced-motion`.
- A reusable JavaScript `showToast()` function for notification panels.

## Screenshots
Add your local screenshots to the `screenshots/` folder with these filenames:

- `day2-main-page.png`
- `day2-search-results.png`
- `day2-load-more.png`

### Main Page
![Main Page](screenshots/day2-main-page.png)

### Search Results
![Search Results](screenshots/day2-search-results.png)

### Load More
![Load More](screenshots/day2-load-more.png)
