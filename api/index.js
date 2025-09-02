// Simple API endpoint for testing
module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    console.log('API Index called:', req.method, req.url);
    
    // Test endpoint
    if (req.url === '/api/test' || req.url === '/test') {
      return res.status(200).json({ 
        message: 'API is working!', 
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
      });
    }

    // Redirect to main API handler
    return res.status(200).json({ 
      message: 'API Index - use /api/[...path] for full functionality',
      availableRoutes: [
        '/api/test',
        '/api/profiles',
        '/api/profile/:uid',
        '/api/activity/:uid',
        '/api/hall-ticket/check/:hallTicket',
        '/api/redemptions',
        '/api/redemptions/user/:userId',
        '/api/admin/redemptions/stats'
      ]
    });

  } catch (error) {
    console.error('API Index Error:', error);
    return res.status(500).json({ error: error.message });
  }
};
