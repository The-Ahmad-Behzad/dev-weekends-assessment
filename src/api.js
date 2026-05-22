/**
 * Custom fetch wrapper with timeout and retry logic.
 * Essential for handling slow APIs and network flakiness.
 */
async function fetchWithRetry(url, options = {}, retries = 2, timeout = 5000) {
  for (let i = 0; i <= retries; i++) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(id);
      
      if (!response.ok) {
        // If 404, we don't need to retry, it just means not found.
        if (response.status === 404) {
          throw new Error('Not found');
        }
        throw new Error(`API error: ${response.status}`);
      }
      
      return await response.json();
    } catch (err) {
      clearTimeout(id);
      // Don't retry on 404s
      if (err.message === 'Not found') throw err;
      
      // If it's the last attempt, throw the error
      if (i === retries) {
        if (err.name === 'AbortError') {
          throw new Error('Request timed out. The API might be slow.');
        }
        throw new Error(`Failed to fetch after ${retries + 1} attempts.`);
      }
      // Wait before retrying (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
    }
  }
}

/**
 * Searches for countries by name using the REST Countries API.
 * Uses field filtering to keep payloads small and fast.
 */
export async function searchCountries(query) {
  if (!query || query.trim().length < 2) return [];
  
  const encodedQuery = encodeURIComponent(query.trim());
  // Using ?fields= to minimize data transfer - a good performance practice
  const url = `https://restcountries.com/v3.1/name/${encodedQuery}?fields=name,cca3,flags,capital,capitalInfo,population,area,region,languages,currencies,timezones,borders`;
  
  try {
    const data = await fetchWithRetry(url, {}, 1, 6000);
    return data;
  } catch (error) {
    if (error.message === 'Not found') {
      return []; // Return empty array for no results instead of throwing
    }
    console.error('Error fetching countries:', error);
    throw error;
  }
}

/**
 * Fetches current weather for a given latitude and longitude using Open-Meteo.
 * Requires no API key and is completely free for non-commercial use.
 */
export async function fetchWeather(lat, lon) {
  if (lat == null || lon == null) {
    throw new Error('Coordinates are required for weather data.');
  }
  
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
  
  try {
    const data = await fetchWithRetry(url, {}, 2, 4000);
    return data.current_weather;
  } catch (error) {
    console.error('Error fetching weather:', error);
    throw new Error('Weather data currently unavailable.');
  }
}
