import { localStore, LocalEvent } from '@/lib/local-store';

// Local-only Event API service backed by browser localStorage (no Render or MongoDB)
export class EventApiService {
  static async getEvents(limit: number = 20): Promise<LocalEvent[]> {
    return localStore.getEvents(limit);
  }

  static async getUpcomingEvents(limit: number = 10): Promise<LocalEvent[]> {
    return localStore.getUpcomingEvents(limit);
  }

  static async createEvent(
    eventData: Partial<LocalEvent> & { title: string; description: string }
  ): Promise<LocalEvent> {
    return localStore.createEvent(eventData);
  }

  static async deleteEvent(eventId: string): Promise<void> {
    localStore.deleteEvent(eventId);
  }

  static async registerForEvent(
    eventId: string,
    userInfo?: Record<string, unknown>
  ): Promise<{
    success: boolean;
    registration: Record<string, unknown>;
    event: LocalEvent;
    totalRegistrations: number;
  }> {
    return localStore.registerForEvent(eventId, userInfo);
  }

  static async updateEvent(
    eventId: string,
    eventData: Partial<LocalEvent>
  ): Promise<LocalEvent> {
    return localStore.updateEvent(eventId, eventData);
  }

  static resetToDefaultEvents(): LocalEvent[] {
    return localStore.resetEvents();
  }
}