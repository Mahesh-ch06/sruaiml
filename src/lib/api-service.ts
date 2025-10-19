// Client-side API service for making HTTP requests to our backend
const API_BASE_URL = '/api';

// Development mode detection
const isDevelopment = import.meta.env.DEV;

// Simple cache to reduce API calls
const cache = new Map();
const CACHE_DURATION = 30000; // 30 seconds

// Rate limiting helper
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1000; // 1 second between requests

// Development storage management with localStorage persistence
const DEVELOPMENT_STORAGE_KEY = 'dev_events_storage';

// Initialize development events from localStorage or default data
function initializeDevelopmentEvents(): any[] {
  if (!isDevelopment) return [];
  
  try {
    const stored = localStorage.getItem(DEVELOPMENT_STORAGE_KEY);
    if (stored) {
      const events = JSON.parse(stored);
      console.log('📦 Loaded', events.length, 'events from localStorage');
      return events;
    }
  } catch (error) {
    console.error('Error loading events from localStorage:', error);
  }
  
  // Default sample events if nothing in storage
  const defaultEvents = [
    {
      _id: 'dev-1',
      title: 'AI Workshop Series',
      description: 'Learn the fundamentals of Artificial Intelligence and Machine Learning in this comprehensive workshop series.',
      category: 'workshop',
      startDate: '2025-10-25T10:00:00.000Z',
      date: '2025-10-25T10:00:00.000Z',
      venue: 'Main Auditorium',
      location: 'Main Auditorium',
      maxParticipants: 50,
      registeredParticipants: [],
      registrationLink: 'https://example.com/register',
      status: 'upcoming',
      createdBy: 'admin',
      organizer: 'AIML Club',
      createdAt: '2025-10-19T12:00:00.000Z',
      updatedAt: '2025-10-19T12:00:00.000Z'
    },
    {
      _id: 'dev-2',
      title: 'Machine Learning Bootcamp',
      description: 'Intensive 3-day bootcamp covering supervised and unsupervised learning algorithms.',
      category: 'academic',
      startDate: '2025-10-30T09:00:00.000Z',
      date: '2025-10-30T09:00:00.000Z',
      venue: 'Computer Lab 1',
      location: 'Computer Lab 1',
      maxParticipants: 30,
      registeredParticipants: [],
      status: 'upcoming',
      createdBy: 'admin',
      organizer: 'AIML Club',
      createdAt: '2025-10-19T12:00:00.000Z',
      updatedAt: '2025-10-19T12:00:00.000Z'
    }
  ];
  
  saveDevelopmentEvents(defaultEvents);
  console.log('🆕 Initialized with default sample events');
  return defaultEvents;
}

// Save events to localStorage
function saveDevelopmentEvents(events: any[]): boolean {
  if (!isDevelopment) {
    console.log('🚫 Not in development mode, skipping localStorage save');
    return false;
  }
  
  try {
    if (typeof localStorage === 'undefined') {
      console.error('❌ localStorage is not available');
      return false;
    }
    
    const serialized = JSON.stringify(events);
    localStorage.setItem(DEVELOPMENT_STORAGE_KEY, serialized);
    console.log('💾 Saved', events.length, 'events to localStorage');
    return true;
  } catch (error) {
    console.error('❌ Error saving events to localStorage:', error);
    return false;
  }
}

// Get current development events
function getDevelopmentEvents(): any[] {
  if (!isDevelopment) {
    console.log('🚫 Not in development mode, returning empty array');
    return [];
  }
  
  try {
    console.log('📖 Getting events from localStorage key:', DEVELOPMENT_STORAGE_KEY);
    const stored = localStorage.getItem(DEVELOPMENT_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      console.log('📚 Found', parsed.length, 'stored events');
      return parsed;
    } else {
      console.log('🆕 No stored events, initializing with sample data');
      return initializeDevelopmentEvents();
    }
  } catch (error) {
    console.error('❌ Error getting development events:', error);
    return initializeDevelopmentEvents();
  }
}

// Add event to development storage
function addDevelopmentEvent(event: any): boolean {
  try {
    console.log(`📝 Adding event ${event._id || event.title} to development storage`);
    const events = getDevelopmentEvents();
    events.unshift(event);
    const saved = saveDevelopmentEvents(events);
    if (saved) {
      console.log(`✅ Added event ${event._id} to development storage`);
      return true;
    } else {
      console.error('❌ Failed to save events to localStorage');
      return false;
    }
  } catch (error) {
    console.error('❌ Error adding event to development storage:', error);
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
    console.log(`🗑️ Removed event ${eventId} from development storage`);
    return true;
  }
  
  console.warn(`⚠️ Event ${eventId} not found in development storage`);
  return false;
}

// Initialize development events on module load - no longer needed as we use localStorage directly
// let developmentEvents = initializeDevelopmentEvents();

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
    console.log(`🔍 Getting events (limit: ${limit})`);
    
    try {
      const response = await throttledFetch(`${API_BASE_URL}/events?limit=${limit}`);
      
      if (response.status === 429) {
        console.warn('Rate limited. Using development fallback.');
        throw new Error('Rate limited');
      }
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Got events from API:', data.length);
      return data;
    } catch (error) {
      console.warn('API not available, using development data:', error.message);
      
      // In development mode, return fresh development data
      if (isDevelopment) {
        const events = getDevelopmentEvents();
        const limitedEvents = events.slice(0, limit);
        console.log('🚧 Development mode: returning', limitedEvents.length, 'events');
        return limitedEvents;
      }
      
      // Return empty array if no development fallback
      console.error('No API and not in development mode');
      return [];
    }
  }

  static async getUpcomingEvents(limit: number = 10): Promise<any[]> {
    console.log(`🔍 Getting upcoming events (limit: ${limit})`);
    
    try {
      const response = await throttledFetch(`${API_BASE_URL}/events?upcoming=true&limit=${limit}`);
      
      if (response.status === 429) {
        console.warn('Rate limited. Using development fallback.');
        throw new Error('Rate limited');
      }
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Got upcoming events from API:', data.length);
      return data;
    } catch (error) {
      console.warn('API not available, using development data:', error.message);
      
      // In development mode, return fresh development data (only upcoming events)
      if (isDevelopment) {
        const now = new Date();
        const events = getDevelopmentEvents();
        const upcomingEvents = events
          .filter(event => new Date(event.startDate || event.date) > now)
          .slice(0, limit);
        console.log('🚧 Development mode: returning', upcomingEvents.length, 'upcoming events');
        return upcomingEvents;
      }
      
      // Return empty array if no development fallback
      console.error('No API and not in development mode');
      return [];
    }
  }

  static async createEvent(eventData: any): Promise<any> {
    console.log('📝 Creating event:', eventData.title);
    
    try {
      const response = await throttledFetch(`${API_BASE_URL}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      });
      
      if (response.status === 429) {
        console.warn('Rate limited. Event will be created locally in development mode.');
        throw new Error('Rate limited');
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Event created via API:', data);
      return data;
    } catch (error) {
      console.warn('API not available, storing event locally:', error.message);
      
      // In development mode, store locally using persistent storage
      if (isDevelopment) {
        console.log('🚧 Development mode detected, creating local event');
        console.log('📋 Event data received:', eventData);
        
        const newEvent = {
          _id: `dev-${Date.now()}`,
          ...eventData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          registeredParticipants: [],
          isLocal: true
        };
        
        console.log('🏗️ New event prepared:', newEvent);
        
        const success = addDevelopmentEvent(newEvent);
        if (success) {
          console.log('✅ Event created locally:', newEvent);
          return newEvent;
        } else {
          console.error('❌ Failed to add event to development storage');
          throw new Error('Failed to create event locally');
        }
      }
      
      throw error;
    }
  }

  static async deleteEvent(eventId: string): Promise<void> {
    console.log('🗑️ Deleting event:', eventId);
    
    try {
      const response = await throttledFetch(`${API_BASE_URL}/events/${eventId}`, {
        method: 'DELETE',
      });
      
      if (response.status === 429) {
        console.warn('Rate limited. Event will be deleted locally in development mode.');
        throw new Error('Rate limited');
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      console.log('✅ Event deleted via API');
    } catch (error) {
      console.warn('API not available, deleting event locally:', error.message);
      
      // In development mode, delete from persistent storage
      if (isDevelopment) {
        const success = removeDevelopmentEvent(eventId);
        if (success) {
          console.log('✅ Event deleted from local storage');
          return;
        } else {
          throw new Error(`Event with ID ${eventId} not found in local storage`);
        }
      }
      
      throw error;
    }
  }

  static async registerForEvent(eventId: string, userInfo?: any): Promise<any> {
    console.log('📝 Registering for event:', eventId);
    
    try {
      const response = await throttledFetch(`${API_BASE_URL}/events/${eventId}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userInfo || {}),
      });
      
      if (response.status === 429) {
        console.warn('Rate limited. Registration will be processed locally in development mode.');
        throw new Error('Rate limited');
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Registered for event via API:', data);
      return data;
    } catch (error) {
      console.warn('API not available, registering locally:', error.message);
      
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
            console.log('✅ Registered for event locally:', registration);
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
    console.log('✏️ Updating event:', eventId);
    
    try {
      const response = await throttledFetch(`${API_BASE_URL}/events/${eventId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      });
      
      if (response.status === 429) {
        console.warn('Rate limited. Event will be updated locally in development mode.');
        throw new Error('Rate limited');
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Event updated via API:', data);
      return data;
    } catch (error) {
      console.warn('API not available, updating event locally:', error.message);
      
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
            console.log('✅ Event updated locally:', updatedEvent);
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
}
