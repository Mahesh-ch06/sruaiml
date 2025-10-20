// Utility to reset events to default state
export const resetEventsToDefault = () => {
  if (typeof window !== 'undefined') {
    // Clear existing events from localStorage
    localStorage.removeItem('development_events');
    localStorage.removeItem('development_events_timestamp');
    
    console.log('✅ Events reset to default. Refresh the page to see the updated events.');
    
    // Force a page reload to reinitialize with default events
    window.location.reload();
  }
};

// Run this function to reset events
if (typeof window !== 'undefined') {
  (window as any).resetEvents = resetEventsToDefault;
  console.log('📝 To reset events, run: resetEvents() in the browser console');
}