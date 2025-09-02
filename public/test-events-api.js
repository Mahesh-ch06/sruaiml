// Test the Events API endpoints
// You can run this in the browser console to test the API

async function testEventsAPI() {
  try {
    console.log('🔍 Testing Events API...');
    
    // Test getting events
    console.log('📥 Fetching events...');
    const events = await fetch('/api/events?upcoming=true&limit=5');
    const eventsData = await events.json();
    console.log('✅ Events fetched:', eventsData);
    
    // Test creating an event (uncomment to test)
    /*
    console.log('📝 Creating test event...');
    const newEvent = {
      title: "Test Event API",
      description: "This is a test event created via API",
      category: "Technical",
      startDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      endDate: new Date(Date.now() + 25 * 60 * 60 * 1000), // Tomorrow + 1 hour
      venue: "Test Venue",
      organizer: "API Test",
      maxParticipants: 50,
      registrationLink: "https://example.com/register",
      pointsReward: 100
    };
    
    const createResponse = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newEvent)
    });
    
    const createdEvent = await createResponse.json();
    console.log('✅ Event created:', createdEvent);
    */
    
    console.log('🎉 API test completed successfully!');
  } catch (error) {
    console.error('❌ API test failed:', error);
  }
}

// Uncomment to run the test
// testEventsAPI();

console.log('📋 Events API Test Functions Available:');
console.log('- testEventsAPI() - Run complete API test');
console.log('- Use the Network tab to monitor API calls');
