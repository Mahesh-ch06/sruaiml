// Client-side API service for making HTTP requests to our backend
const API_BASE_URL = '/api';

// Simple cache to reduce API calls
const cache = new Map();
const CACHE_DURATION = 30000; // 30 seconds

// Rate limiting helper
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1000; // 1 second between requests

async function throttledFetch(url: string, options?: RequestInit): Promise<Response> {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise(resolve => setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest));
  }
  
  lastRequestTime = Date.now();
  return fetch(url, options);
}

function getCachedData(key: string): any {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
}

function setCachedData(key: string, data: any): void {
  cache.set(key, { data, timestamp: Date.now() });
}

export class EventApiService {
  static async getEvents(limit: number = 20): Promise<any[]> {
    const cacheKey = `events_${limit}`;
    const cachedData = getCachedData(cacheKey);
    
    if (cachedData) {
      return cachedData;
    }

    try {
      const response = await throttledFetch(`${API_BASE_URL}/events?limit=${limit}`);
      
      if (response.status === 429) {
        console.warn('Rate limited. Using cached data or returning empty array.');
        return getCachedData(cacheKey) || [];
      }
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setCachedData(cacheKey, data);
      return data;
    } catch (error) {
      console.error('Error fetching events:', error);
      // Return cached data if available, otherwise return empty array
      return getCachedData(cacheKey) || [];
    }
  }

  static async getUpcomingEvents(limit: number = 10): Promise<any[]> {
    const cacheKey = `upcoming_events_${limit}`;
    const cachedData = getCachedData(cacheKey);
    
    if (cachedData) {
      return cachedData;
    }

    try {
      const response = await throttledFetch(`${API_BASE_URL}/events?upcoming=true&limit=${limit}`);
      
      if (response.status === 429) {
        console.warn('Rate limited. Using cached data or returning empty array.');
        return getCachedData(cacheKey) || [];
      }
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setCachedData(cacheKey, data);
      return data;
    } catch (error) {
      console.error('Error fetching upcoming events:', error);
      // Return cached data if available, otherwise return empty array
      return getCachedData(cacheKey) || [];
    }
  }

  static async createEvent(eventData: any): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  }

  static async deleteEvent(eventId: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error deleting event:', error);
      throw error;
    }
  }
}
