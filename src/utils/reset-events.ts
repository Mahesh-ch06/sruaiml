import { localStore } from '@/lib/local-store';

// Utility to reset local events to default state
export const resetEventsToDefault = () => {
  if (typeof window !== 'undefined') {
    localStore.resetEvents();
    window.location.reload();
  }
};

if (typeof window !== 'undefined') {
  (window as any).resetEvents = resetEventsToDefault;
}
