import './style.css';
import { searchCountries, fetchWeather } from './api.js';

// Application State
const state = {
  selectedCountries: [],
  maxCountries: 3,
  searchResults: []
};

// DOM Elements
const elements = {
  searchInput: document.getElementById('country-search'),
  searchResults: document.getElementById('search-results'),
  searchSpinner: document.getElementById('search-spinner'),
  pillsContainer: document.getElementById('selected-countries-pills'),
  messageContainer: document.getElementById('message-container'),
  comparisonBoard: document.getElementById('comparison-board'),
  emptyState: document.getElementById('empty-state'),
  cardsContainer: document.getElementById('cards-container')
};

// --- Utilities ---

/**
 * Debounce function to limit API calls while typing
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function showMessage(msg, isError = false) {
  elements.messageContainer.textContent = msg;
  elements.messageContainer.style.color = isError ? 'var(--danger)' : 'var(--warning)';
  setTimeout(() => {
    if (elements.messageContainer.textContent === msg) {
      elements.messageContainer.textContent = '';
    }
  }, 5000);
}

function getWeatherEmoji(code) {
  // WMO Weather interpretation codes (https://open-meteo.com/en/docs)
  if (code === 0) return '☀️'; // Clear
  if (code === 1 || code === 2 || code === 3) return '⛅'; // Partly cloudy
  if (code >= 45 && code <= 48) return '🌫️'; // Fog
  if (code >= 51 && code <= 57) return '🌧️'; // Drizzle
  if (code >= 61 && code <= 67) return '☔'; // Rain
  if (code >= 71 && code <= 77) return '❄️'; // Snow
  if (code >= 80 && code <= 82) return '🌦️'; // Rain showers
  if (code >= 85 && code <= 86) return '🌨️'; // Snow showers
  if (code >= 95 && code <= 99) return '⛈️'; // Thunderstorm
  return '☁️'; // Default
}

// --- Search & Autocomplete ---

async function handleSearch(e) {
  const query = e.target.value;
  
  if (query.trim().length < 2) {
    elements.searchResults.innerHTML = '';
    elements.searchResults.classList.add('hidden');
    return;
  }

  try {
    elements.searchSpinner.classList.remove('hidden');
    const results = await searchCountries(query);
    state.searchResults = results;
    renderSearchResults(results);
  } catch (error) {
    showMessage(error.message, true);
    elements.searchResults.classList.add('hidden');
  } finally {
    elements.searchSpinner.classList.add('hidden');
  }
}

function renderSearchResults(results) {
  elements.searchResults.innerHTML = '';
  
  if (results.length === 0) {
    elements.searchResults.innerHTML = '<li class="text-muted">No countries found</li>';
    elements.searchResults.classList.remove('hidden');
    return;
  }

  // Only show top 10 results to prevent massive dropdowns
  const topResults = results.slice(0, 10);
  
  topResults.forEach(country => {
    const li = document.createElement('li');
    li.innerHTML = `
      <img src="${country.flags.svg}" alt="${country.name.common} flag" class="flag-icon">
      <span>${country.name.common}</span>
    `;
    li.addEventListener('click', () => selectCountry(country));
    elements.searchResults.appendChild(li);
  });
  
  elements.searchResults.classList.remove('hidden');
}

// --- Selection Management ---

function selectCountry(country) {
  // Check if already selected
  if (state.selectedCountries.some(c => c.cca3 === country.cca3)) {
    showMessage(`${country.name.common} is already selected.`);
    return;
  }

  // Check limit
  if (state.selectedCountries.length >= state.maxCountries) {
    showMessage(`You can only compare up to ${state.maxCountries} countries at once.`);
    return;
  }

  state.selectedCountries.push(country);
  
  // Reset search
  elements.searchInput.value = '';
  elements.searchResults.classList.add('hidden');
  elements.searchInput.focus();
  
  updateUI();
}

function removeCountry(cca3) {
  state.selectedCountries = state.selectedCountries.filter(c => c.cca3 !== cca3);
  updateUI();
}

function updateUI() {
  renderPills();
  // We'll call the comparison rendering function here later
  
  if (state.selectedCountries.length === 0) {
    elements.emptyState.classList.remove('hidden');
    elements.cardsContainer.classList.add('hidden');
  } else {
    elements.emptyState.classList.add('hidden');
    elements.cardsContainer.classList.remove('hidden');
    renderCards();
  }
}

function renderPills() {
  elements.pillsContainer.innerHTML = '';
  
  state.selectedCountries.forEach(country => {
    const pill = document.createElement('div');
    pill.className = 'pill';
    pill.innerHTML = `
      <img src="${country.flags.svg}" alt="flag" style="width: 16px; height: 12px; object-fit: cover;">
      <span>${country.name.common}</span>
      <button aria-label="Remove ${country.name.common}" data-id="${country.cca3}">&times;</button>
    `;
    
    // Add remove listener
    pill.querySelector('button').addEventListener('click', (e) => {
      removeCountry(e.target.dataset.id);
    });
    
    elements.pillsContainer.appendChild(pill);
  });
}

function renderCards() {
  elements.cardsContainer.innerHTML = '';
  
  // Calculate max values for visual bars
  const maxPop = Math.max(...state.selectedCountries.map(c => c.population || 0), 1);
  const maxArea = Math.max(...state.selectedCountries.map(c => c.area || 0), 1);
  
  state.selectedCountries.forEach(country => {
    const pop = country.population || 0;
    const area = country.area || 0;
    
    // Formatters
    const popFormat = new Intl.NumberFormat('en-US').format(pop);
    const areaFormat = new Intl.NumberFormat('en-US').format(area);
    
    // Relative percentages for bars
    const popPct = (pop / maxPop) * 100;
    const areaPct = (area / maxArea) * 100;
    
    // Safely extract nested/object data
    const capital = country.capital && country.capital.length > 0 
      ? country.capital.join(', ') 
      : '<span class="missing-data">None</span>';
      
    const langs = country.languages ? Object.values(country.languages).join(', ') : '<span class="missing-data">None</span>';
    const currencies = country.currencies 
      ? Object.values(country.currencies).map(c => `${c.name} (${c.symbol})`).join(', ') 
      : '<span class="missing-data">None</span>';
      
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-header">
        <img src="${country.flags.svg}" alt="${country.name.common} flag">
        <div>
          <h2>${country.name.common}</h2>
          <div class="region">${country.region || 'Unknown Region'}</div>
        </div>
      </div>
      
      <div class="stat-group">
        <div class="stat-item">
          <span class="label">🏙️ Capital</span>
          <span class="value">${capital}</span>
        </div>
        
        <div>
          <div class="stat-item">
            <span class="label">👥 Population</span>
            <span class="value">${popFormat}</span>
          </div>
          <div class="stat-bar-container">
            <div class="stat-bar" style="width: 0%" data-width="${popPct}%"></div>
          </div>
        </div>
        
        <div>
          <div class="stat-item">
            <span class="label">📏 Area (km²)</span>
            <span class="value">${areaFormat}</span>
          </div>
          <div class="stat-bar-container">
            <div class="stat-bar" style="width: 0%" data-width="${areaPct}%"></div>
          </div>
        </div>
        
        <div class="stat-item">
          <span class="label">🗣️ Languages</span>
          <span class="value">${langs}</span>
        </div>
        <div class="stat-item">
          <span class="label">💰 Currency</span>
          <span class="value">${currencies}</span>
        </div>
        <!-- Weather Container (Phase 4) -->
        <div class="weather-container" id="weather-${country.cca3}">
          <!-- Weather will be injected here -->
        </div>
      </div>
    `;
    
    elements.cardsContainer.appendChild(card);
    
    // Animate bars after a short delay for a nice effect
    setTimeout(() => {
      card.querySelectorAll('.stat-bar').forEach(bar => {
        bar.style.width = bar.dataset.width;
      });
    }, 50);
    
    // Fetch and render weather independently to prevent blocking UI
    loadWeather(country);
  });
}

async function loadWeather(country) {
  const weatherContainer = document.getElementById(`weather-${country.cca3}`);
  if (!weatherContainer) return;
  
  const latlng = country.capitalInfo?.latlng;
  if (!latlng || latlng.length < 2) {
    weatherContainer.innerHTML = `<div class="weather-no-data">Weather unavailable (No coordinates)</div>`;
    return;
  }
  
  weatherContainer.innerHTML = `<div class="weather-loading"><div class="spinner" style="position:relative; right:auto; transform:none;"></div> Loading weather...</div>`;
  
  try {
    const weather = await fetchWeather(latlng[0], latlng[1]);
    const emoji = getWeatherEmoji(weather.weathercode);
    
    weatherContainer.innerHTML = `
      <div class="weather-info">
        <div class="weather-main">
          <span class="weather-icon">${emoji}</span>
          <span class="weather-temp">${weather.temperature}°C</span>
        </div>
        <div class="weather-details">
          <span>Wind: ${weather.windspeed} km/h</span>
          <span>Capital live data</span>
        </div>
      </div>
    `;
  } catch (error) {
    weatherContainer.innerHTML = `<div class="weather-error">⚠️ ${error.message}</div>`;
  }
}

// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
  // Setup debounced search listener
  const debouncedSearch = debounce(handleSearch, 300);
  elements.searchInput.addEventListener('input', debouncedSearch);
  
  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!elements.searchInput.contains(e.target) && !elements.searchResults.contains(e.target)) {
      elements.searchResults.classList.add('hidden');
    }
  });
});
