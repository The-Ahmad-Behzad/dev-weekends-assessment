# 🌍 Country Compare Dashboard

<div align="center">
  <img src="demo.gif" alt="Country Compare Dashboard Demo" width="100%" style="border-radius: 8px; margin-bottom: 20px; box-shadow: 0 4px 8px rgba(0,0,0,0.2);" />
</div>

A modern, fast, and responsive web application built for the **Dev Weekends Fellowship 2026** assessment. 

It allows users to search for and compare up to 3 countries side-by-side, visualizing key demographic statistics (Population and Area) and displaying live weather conditions for their capital cities.

## ✨ Features
- **Keyless APIs**: Uses REST Countries and Open-Meteo APIs (no API keys required).
- **Side-by-Side Comparison**: Visually compares Population and Area using relative progress bars based on the selected group.
- **Live Weather**: Asynchronously fetches and displays the live weather for each country's capital.
- **Robust Error Handling**: Implements a custom `fetchWithRetry` wrapper to handle network timeouts, slow responses, and 404s gracefully.
- **Debounced Search**: Efficient, type-ahead autocomplete without spamming the API.

---

## 🚀 How to Run (Fresh Machine)

This project uses **Vite** for a blazingly fast development server. 

### Prerequisites
- [Node.js](https://nodejs.org/) installed (v16 or higher recommended).

### Setup Steps
1. Open your terminal and navigate to the project directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the local URL provided in your terminal (usually `http://localhost:5173`) in your web browser.

---

## 🛠️ Stack Choices
- **Vanilla JavaScript**: No frameworks (React/Vue/etc.) were used to demonstrate raw DOM manipulation, state management, and async JS concepts without unnecessary abstraction overhead.
- **Vite**: Used purely as a build tool/dev server to provide ES modules, CSS hot-reloading, and a clean developer experience.
- **Vanilla CSS**: Employs CSS Variables (Custom Properties), Flexbox, Grid, and CSS transitions for a lightweight, dependency-free dark theme.

*(For detailed justifications, see `ANSWERS.md`)*
