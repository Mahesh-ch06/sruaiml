// Simple script to reset localStorage events
// Run this in browser console at http://localhost:8080

console.log('🔄 Resetting development events...');

// Clear existing events
localStorage.removeItem('dev_events_storage');
console.log('🗑️ Cleared existing events');

// Reload the page to trigger initialization with new default events
window.location.reload();

console.log('✅ Events reset complete! New default events should now be loaded.');