// Simple Firebase error suppression for clean development
if (import.meta.env.DEV) {
  const originalError = console.error;
  const originalWarn = console.warn;
  
  const firebasePatterns = [
    'firestore.googleapis.com',
    'Listen/channel',
    '400 (',
    'Failed to load resource'
  ];
  
  const shouldSuppress = (message: string) => {
    return firebasePatterns.some(pattern => 
      message.includes(pattern)
    );
  };

  console.error = (...args) => {
    const message = args.join(' ');
    if (!shouldSuppress(message)) {
      originalError.apply(console, args);
    }
  };

  console.warn = (...args) => {
    const message = args.join(' ');
    if (!shouldSuppress(message)) {
      originalWarn.apply(console, args);
    }
  };
}

export {};
