// Client-side API service for making HTTP requests to our backend
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Event interface for client-side usage
interface Event {
  id: string;
  title: string;
  description: string;
  startDate: string;
  startTime: string;
  endDate?: string;
  endTime?: string;
  venue: string;
  category: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  maxParticipants?: number;
  registrationLink?: string;
  registeredParticipants?: string[];
  createdAt: string;
  updatedAt: string;
  isLocal?: boolean;
}

// Development mode detection
const isDevelopment = import.meta.env.DEV;

// Production mode detection
const isProduction = import.meta.env.PROD;

// Simple cache to reduce API calls
const cache = new Map();
const CACHE_DURATION = 30000; // 30 seconds

// Rate limiting helper
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1000; // 1 second between requests

// Development storage management with localStorage persistence
const DEVELOPMENT_STORAGE_KEY = 'dev_events_storage';

// Initialize development events from localStorage or default data
function loadEventsFromStorage(): Event[] {
  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(DEVELOPMENT_STORAGE_KEY);
      if (stored) {
        const events = JSON.parse(stored);
        return events;
      }
    }
  } catch (error) {
    // Silent error handling
  }
  return [];
}

// Save events to localStorage
function saveDevelopmentEvents(events: any[]): boolean {
  if (!isDevelopment) {
    return false;
  }
  
  try {
    if (typeof localStorage === 'undefined') {
      return false;
    }
    
    const serialized = JSON.stringify(events);
    localStorage.setItem(DEVELOPMENT_STORAGE_KEY, serialized);
    return true;
  } catch (error) {
    return false;
  }
}

// Get current development events
function getDevelopmentEvents(): any[] {
  if (!isDevelopment) {
    return [];
  }
  
  try {
    const stored = localStorage.getItem(DEVELOPMENT_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed;
    } else {
      return [];
    }
  } catch (error) {
    return [];
  }
}

// Reset development events to default
function resetDevelopmentEvents(): any[] {
  if (!isDevelopment) {
    return [];
  }
  
  try {
    localStorage.removeItem(DEVELOPMENT_STORAGE_KEY);
    return [];
  } catch (error) {
    return [];
  }
}

// Add event to development storage
function addDevelopmentEvent(event: any): boolean {
  try {
    const events = getDevelopmentEvents();
    events.unshift(event);
    const saved = saveDevelopmentEvents(events);
    return saved;
  } catch (error) {
    return false;
  }
}

// Remove event from development storage
function removeDevelopmentEvent(eventId: string): boolean {
  const events = getDevelopmentEvents();
  const initialLength = events.length;
  const filteredEvents = events.filter(event => event._id !== eventId);
  
  if (filteredEvents.length !== initialLength) {
    saveDevelopmentEvents(filteredEvents);
    return true;
  }
  
  return false;
}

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
    try {
      const response = await throttledFetch(`${API_BASE_URL}/events?limit=${limit}`);
      
      if (response.status === 429) {
        throw new Error('Rate limited');
      }
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      // Only use localStorage fallback in development mode
      if (isDevelopment) {
        const events = getDevelopmentEvents();
        const limitedEvents = events.slice(0, limit);
        return limitedEvents;
      }
      
      // In production, return empty array for silent operation
      return [];
    }
  }

  static async getUpcomingEvents(limit: number = 10): Promise<any[]> {
    try {
      const response = await throttledFetch(`${API_BASE_URL}/events?upcoming=true&limit=${limit}`);
      
      if (response.status === 429) {
        throw new Error('Rate limited');
      }
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      // Silently handle API errors and return development/fallback data
      if (isDevelopment) {
        const now = new Date();
        const events = getDevelopmentEvents();
        const upcomingEvents = events
          .filter(event => new Date(event.startDate || event.date) > now)
          .slice(0, limit);
        return upcomingEvents;
      }
      
      // Return empty array for silent operation
      return [];
    }
  }

  static async createEvent(eventData: any): Promise<any> {
    try {
      const response = await throttledFetch(`${API_BASE_URL}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      });
      
      if (response.status === 429) {
        throw new Error('Rate limited');
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      // Only allow local storage in development mode
      if (isDevelopment) {
        const newEvent = {
          _id: `dev-${Date.now()}`,
          ...eventData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          registeredParticipants: [],
          isLocal: true
        };
        
        const success = addDevelopmentEvent(newEvent);
        if (success) {
          return newEvent;
        } else {
          throw new Error('Failed to create event locally');
        }
      }
      
      // In production, always require API to be working
      throw new Error('Event creation failed. Please try again later.');
    }
  }

  static async deleteEvent(eventId: string): Promise<void> {
    try {
      const response = await throttledFetch(`${API_BASE_URL}/events/${eventId}`, {
        method: 'DELETE',
      });
      
      if (response.status === 429) {
        throw new Error('Rate limited');
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      // In development mode, delete from persistent storage
      if (isDevelopment) {
        const success = removeDevelopmentEvent(eventId);
        if (success) {
          return;
        } else {
          throw new Error(`Event with ID ${eventId} not found in local storage`);
        }
      }
      
      throw error;
    }
  }

  static async registerForEvent(eventId: string, userInfo?: any): Promise<any> {
    try {
      const response = await throttledFetch(`${API_BASE_URL}/events/${eventId}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userInfo || {}),
      });
      
      if (response.status === 429) {
        throw new Error('Rate limited');
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      // In development mode, update local storage
      if (isDevelopment) {
        const events = getDevelopmentEvents();
        const eventIndex = events.findIndex(event => event._id === eventId);
        
        if (eventIndex !== -1) {
          const event = events[eventIndex];
          
          // Check if already at capacity
          if (event.maxParticipants && event.registeredParticipants?.length >= event.maxParticipants) {
            throw new Error('Event is at full capacity');
          }
          
          // Initialize registeredParticipants if it doesn't exist
          if (!event.registeredParticipants) {
            event.registeredParticipants = [];
          }
          
          // Add registration (simple increment for now)
          const registration = {
            id: `reg_${Date.now()}`,
            registeredAt: new Date().toISOString(),
            ...userInfo
          };
          
          event.registeredParticipants.push(registration);
          events[eventIndex] = event;
          
          const saved = saveDevelopmentEvents(events);
          if (saved) {
            return { 
              success: true, 
              registration,
              event: event,
              totalRegistrations: event.registeredParticipants.length 
            };
          } else {
            throw new Error('Failed to save registration locally');
          }
        } else {
          throw new Error(`Event with ID ${eventId} not found`);
        }
      }
      
      throw error;
    }
  }

  static async updateEvent(eventId: string, eventData: any): Promise<any> {
    try {
      const response = await throttledFetch(`${API_BASE_URL}/events/${eventId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      });
      
      if (response.status === 429) {
        throw new Error('Rate limited');
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      // In development mode, update local storage
      if (isDevelopment) {
        const events = getDevelopmentEvents();
        const eventIndex = events.findIndex(event => event._id === eventId);
        
        if (eventIndex !== -1) {
          const updatedEvent = {
            ...events[eventIndex],
            ...eventData,
            updatedAt: new Date().toISOString(),
          };
          
          events[eventIndex] = updatedEvent;
          
          const saved = saveDevelopmentEvents(events);
          if (saved) {
            return updatedEvent;
          } else {
            throw new Error('Failed to save updated event locally');
          }
        } else {
          throw new Error(`Event with ID ${eventId} not found`);
        }
      }
      
      throw error;
    }
  }

  static resetToDefaultEvents(): any[] {
    return resetDevelopmentEvents();
  }
}