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
Using a heavy meta-framework like **Next.js or Nuxt** would have been a significantly worse choice for this specific task. Given that there is no backend database, no need for SEO (since the data is dynamic user comparison), and no authentication, a Server-Side Rendering (SSR) framework would introduce unnecessary architecture and slower local cold starts which is not what we want in a fast and interactive application.

---

## 3. One real edge case

**Edge Case:** Variations in Capital Cities (Missing Capitals & Multiple Capitals)
**File:** `src/main.js`
**Line:** ~198 (Displaying Capitals), ~221 (Weather Fetching), ~277 (Weather Fetching)

**Explanation:** 
Handling capitals from the REST Countries API presents two distinct edge cases that break naive implementations:

1. **Multiple Capitals:** Countries like South Africa have multiple capitals (Pretoria, Bloemfontein, Cape Town), so the API returns an array of strings. Instead of naively grabbing the first index `[0]`, I check if the array exists and safely join them (`country.capital.join(', ')`) so all are displayed gracefully in the UI.
2. **Missing Capitals:** Territories like Bouvet Island have *no* capital, meaning `capitalInfo.latlng` is missing. Without handling, this would result in an API call to `fetchWeather(undefined, undefined)`, which crashes the promise chain. I explicitly check if `latlng` exists and has 2 coordinates before fetching; otherwise, I render a safe fallback message without breaking the async flow.

---

## 4. AI usage

I used an AI companion (Claude/Gemini) primarily for consulting and co-working on the following parts: Brainstorming, implementation strategy, stack choice, and edge-case discovery. 

- **Prompt Engineering:** Prior to starting the project, I used ChatGPT's prompt engineer to iteratively refine my initial prompt. This ensured my prompt was well-structured, laid out strict constraints (e.g., "Do NOT prematurely lock me into a stack"), and maximized the quality and practicality of the AI's output during the actual development process.
- **Brainstorming:** I asked the AI to propose 5 project ideas using keyless public APIs. *Output accepted:* The Country Comparison concept using REST Countries + Open-Meteo.
- **Implementation Strategy:** I asked the AI for the cleanest way to implement retries for the fetch API. 
  - *Prompt:* "Write a robust fetch wrapper in vanilla JS that handles timeouts and retries."
  - *Modification:* I modified the AI's output to specifically exclude retrying on `404 Not Found` status codes. The AI initially retried all failed statuses, but a 404 from REST Countries just means the user typed a non-existent country, so retrying is a waste of bandwidth and slows down the UX. I added a fast-fail for 404s in `src/api.js`.
- **Edge Case Identification:** I caught an oversight where the application only displayed the first capital city for a country.
  - *Prompt:* "for the edge case, does this application also handle countries with multiple capital cities like south africa, bolivia and netherlands? if not can we do it?"
  - *Modification:* The AI originally just grabbed `country.capital?.[0]`. After I pointed out the edge case, I guided the AI to replace this with a `join(', ')` operation so all administrative capitals are correctly displayed in the UI, and updated the documentation to reflect this specific edge case handling.

---

## 5. Honest gap

**What is missing:**
The accessibility (a11y) of the custom search dropdown and pill removal buttons is not good enough. Currently, keyboard users cannot easily navigate the autocomplete dropdown using the Up/Down arrow keys, and screen readers might not announce when a new country is added to the comparison board.

**How I would improve it with another day:**
I would implement proper ARIA live regions for the search results and status messages. I would also add keyboard event listeners (`keydown`) on the search input to allow users to arrow down through the `<li>` results and press `Enter` to select a country, ensuring the application is fully usable without a mouse.
