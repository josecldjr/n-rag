import React from 'react';

interface ImageIconProps {
  className?: string;
}

export const ImageIcon: React.FC<ImageIconProps> = ({ className = 'w-8 h-8 text-purple-600' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
  </svg>
);

