import React from 'react';

interface JsonIconProps {
  className?: string;
}

export const JsonIcon: React.FC<JsonIconProps> = ({ className = 'w-8 h-8 text-yellow-600' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
    <path d="M8 8h4v1H8V8zm0 3h4v1H8v-1zm0 3h4v1H8v-1z" />
  </svg>
);

