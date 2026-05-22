# Assessment Answers

## 1. How to run

To run this project on a fresh machine:
1. Ensure Node.js (v16+) is installed.
2. In the project root, run `npm install` to install Vite (the only dev dependency).
3. Run `npm run dev`.
4. Open the provided localhost link (e.g., `http://localhost:5173`) in your browser.

No API keys or environment variables are required.

---

## 2. Stack choice

I chose **Vanilla JavaScript, HTML, and CSS served by Vite**. 

**Why this stack:**
- **Simplicity & Speed:** The assessment requires a focused, useful tool. Vanilla JS removes the overhead of setting up state management libraries or complex routing, allowing me to focus on the core logic: API error handling and DOM updates.
- **Vite:** I used Vite simply as a dev server. It provides instantaneous hot-module replacement and a clean path to building for production without the heavy configuration of Webpack.

**What would have been a worse choice:**
Using a heavy meta-framework like **Next.js or Nuxt** would have been a significantly worse choice for this specific task. Given that there is no backend database, no need for SEO (since the data is dynamic user comparison), and no authentication, a Server-Side Rendering (SSR) framework would introduce unnecessary architecture, slower local cold starts, and a more complex review process for the grader, violating the assessment's "keep it simple" philosophy.

---

## 3. One real edge case

**Edge Case:** A country has no capital city, or the geocoding data for the capital is missing, causing the Open-Meteo weather API call to fail if not handled.
**File:** `src/main.js`
**Line:** ~225 (inside `loadWeather(country)` function)

**Explanation:** 
Not all territories returned by the REST Countries API have a capital (e.g., Bouvet Island or Macau), or sometimes the `capitalInfo.latlng` array is missing.
I handle this by first checking if `latlng` exists and has at least two elements before ever attempting the fetch. 
```javascript
const latlng = country.capitalInfo?.latlng;
if (!latlng || latlng.length < 2) {
  weatherContainer.innerHTML = `<div class="weather-no-data">Weather unavailable (No coordinates)</div>`;
  return;
}
```
**Without this handling:** The application would attempt to call `fetchWeather(undefined, undefined)`, resulting in a malformed API request to Open-Meteo, which would throw an unhandled promise rejection, break the async flow, and potentially leave the weather widget in an infinite "Loading..." state or crash the rendering of subsequent cards.

---

## 4. AI usage

I used an AI companion (Claude/Gemini) primarily for brainstorming, architecture validation, and edge-case discovery. 

- **Brainstorming:** I asked the AI to propose 5 project ideas using keyless public APIs. *Output accepted:* The Country Comparison concept using REST Countries + Open-Meteo.
- **Implementation Strategy:** I asked the AI for the cleanest way to implement retries for the fetch API. 
  - *Prompt:* "Write a robust fetch wrapper in vanilla JS that handles timeouts and retries."
  - *Modification:* I modified the AI's output to specifically exclude retrying on `404 Not Found` status codes. The AI initially retried all failed statuses, but a 404 from REST Countries just means the user typed a non-existent country, so retrying is a waste of bandwidth and slows down the UX. I added a fast-fail for 404s in `src/api.js`.

---

## 5. Honest gap

**What is missing:**
The accessibility (a11y) of the custom search dropdown and pill removal buttons is not good enough. Currently, keyboard users cannot easily navigate the autocomplete dropdown using the Up/Down arrow keys, and screen readers might not announce when a new country is added to the comparison board.

**How I would improve it with another day:**
I would implement proper ARIA live regions for the search results and status messages. I would also add keyboard event listeners (`keydown`) on the search input to allow users to arrow down through the `<li>` results and press `Enter` to select a country, ensuring the application is fully usable without a mouse.
