import React from 'react';

interface OpenIconProps {
  className?: string;
}

export const OpenIcon: React.FC<OpenIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l2-2a1 1 0 001.414-1.414L11.414 5H9a1 1 0 000 2h.586l-1.293 1.293z" clipRule="evenodd" />
  </svg>
);

