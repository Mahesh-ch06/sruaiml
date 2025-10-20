import React, { useState } from 'react';
import { ContactSection } from '@/components/ui/contact';
import { ShoppingCart, History, Users, HelpCircle } from 'lucide-react';

/**
 * Enhanced Demo component to showcase the ContactSection with full navigation.
 * This demonstrates all the navigation features and interactive elements.
 */
const DemoContactSection: React.FC = () => {
  const [currentView, setCurrentView] = useState<string>('contact');

  const handleFormSubmit = (data: any) => {
    alert("Demo: Support request submitted! Check console for data.");
    console.log("Demo support request data:", data);
    // In a real application, you'd send this data to your support system
  };

  const handleNavigation = (view: string) => {
    setCurrentView(view);
    console.log(`Navigation: Switched to ${view}`);
  };

  if (currentView !== 'contact') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-300 dark:from-gray-900 dark:to-black flex items-center justify-center">
        <div className="text-center p-8 bg-white/90 backdrop-blur-lg rounded-xl shadow-2xl">
          <h1 className="text-2xl font-bold mb-4">Demo Navigation</h1>
          <p className="text-gray-600 mb-6">You navigated to: <strong>{currentView}</strong></p>
          <button 
            onClick={() => setCurrentView('contact')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Contact Support
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <ContactSection
        title="Need Help with the Rewards Store?"
        mainMessage="We're here to help! 🎯"
        contactEmail="sruaimlclub@gmail.com"
        contactPhone="+91 7013295712"
        onSubmit={handleFormSubmit}
        onBack={() => handleNavigation('rewards-store')}
        showBreadcrumb={true}
        // Enhanced navigation with proper callbacks
        navigationItems={[
          { 
            id: 'store', 
            label: 'Rewards Store', 
            icon: <ShoppingCart className="h-4 w-4" />, 
            onClick: () => handleNavigation('rewards-store')
          },
          { 
            id: 'orders', 
            label: 'My Orders', 
            icon: <History className="h-4 w-4" />, 
            onClick: () => handleNavigation('my-orders')
          },
          { 
            id: 'profile', 
            label: 'Profile', 
            icon: <Users className="h-4 w-4" />, 
            onClick: () => handleNavigation('profile')
          },
          { 
            id: 'help', 
            label: 'Help & Support', 
            icon: <HelpCircle className="h-4 w-4" />, 
            onClick: () => handleNavigation('help'),
            active: true 
          },
        ]}
        // Custom social links for SRU AI-ML Club
        socialLinks={[
          { 
            id: '1', 
            name: 'Instagram', 
            iconSrc: 'https://cdn.jsdelivr.net/npm/simple-icons@v5/icons/instagram.svg', 
            href: 'https://instagram.com/sruaimlclub' 
          },
          { 
            id: '2', 
            name: 'LinkedIn', 
            iconSrc: 'https://cdn.jsdelivr.net/npm/simple-icons@v5/icons/linkedin.svg', 
            href: 'https://linkedin.com/company/sruaimlclub' 
          },
          { 
            id: '3', 
            name: 'GitHub', 
            iconSrc: 'https://cdn.jsdelivr.net/npm/simple-icons@v5/icons/github.svg', 
            href: 'https://github.com/sruaimlclub' 
          },
        ]}
        // Professional background image
        backgroundImageSrc="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2071&q=80"
      />
    </div>
  );
};

export default DemoContactSection;