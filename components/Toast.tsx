
import React, { useState, useEffect } from 'react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, onDismiss }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        // Allow time for fade-out animation before dismissing
        setTimeout(onDismiss, 300);
      }, 4000); // Show for 4 seconds

      return () => clearTimeout(timer);
    }
  }, [message, onDismiss]);
  
  if (!message) return null;

  return (
    <div 
      className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 w-auto max-w-sm transition-all duration-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}
      role="alert"
      aria-live="assertive"
    >
      <div className="bg-slate-800 text-white font-semibold py-3 px-6 rounded-full shadow-lg">
        {message}
      </div>
    </div>
  );
};

export default Toast;
