import React, { useState } from 'react';
import { AIChatbot } from './ai-chatbot';
import { Button } from './button';
import { Bot } from 'lucide-react';

export const FloatingAIChatbot: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
    if (!isVisible) {
      setIsMinimized(false);
    }
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  const handleClose = () => {
    setIsVisible(false);
    setIsMinimized(false);
  };

  if (!isVisible) {
    return (
      <div className="fixed bottom-5 right-5 z-40">
        <Button
          onClick={toggleVisibility}
          aria-label="Open AI Assistant"
          title="AI Club Assistant"
          className="h-12 w-12 rounded-full bg-slate-950 hover:bg-slate-800 text-white shadow-lg border border-slate-700/60"
          size="icon"
        >
          <Bot className="h-5 w-5" />
        </Button>
      </div>
    );
  }

  if (isMinimized) {
    return (
      <div className="fixed bottom-5 right-5 z-40">
        <Button
          onClick={toggleMinimize}
          aria-label="Expand AI Assistant"
          className="h-12 w-12 rounded-full bg-slate-950 hover:bg-slate-800 text-white shadow-lg border border-slate-700/60"
          size="icon"
        >
          <Bot className="h-5 w-5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 w-96 max-w-[calc(100vw-2rem)]">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
        <AIChatbot
          isMinimized={isMinimized}
          onToggleMinimize={toggleMinimize}
          onClose={handleClose}
        />
      </div>
    </div>
  );
};

export default FloatingAIChatbot;
