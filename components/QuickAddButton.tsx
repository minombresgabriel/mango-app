
import React from 'react';

interface QuickAddButtonProps {
  onClick: () => void;
}

const QuickAddButton: React.FC<QuickAddButtonProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-28 right-6 z-40 h-16 w-16 rounded-full bg-gradient-to-br from-mango-vibrant to-mango-orange text-white flex items-center justify-center shadow-[0_12px_30px_rgba(255,191,0,0.4)] hover:shadow-[0_15px_35px_rgba(255,191,0,0.6)] transition-all duration-300 transform hover:scale-110 active:scale-95 focus:outline-none focus:ring-4 focus:ring-mango-vibrant/30"
      aria-label="Quick add transaction"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-9 w-9" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
      </svg>
    </button>
  );
};

export default QuickAddButton;
