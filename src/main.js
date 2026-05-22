import './style.css';
import { searchCountries } from './api.js';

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
    // TODO: renderCards();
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
