import React from 'react';

interface DropdownMenuItemProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  danger?: boolean;
}

const DropdownMenuItem: React.FC<DropdownMenuItemProps> = ({
  children,
  onClick,
  className = '',
  disabled = false,
  danger = false
}) => {
  const baseClasses = 'w-full text-left px-3 py-2 text-sm flex items-center space-x-2 transition-colors cursor-pointer';
  const colorClasses = danger
    ? 'text-red-600 hover:bg-red-50'
    : 'text-gray-700 hover:bg-gray-100';
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : '';

  const handleClick = () => {
    if (!disabled && onClick) {
      onClick();
    }
  };

  return (
    <button
      className={`${baseClasses} ${colorClasses} ${disabledClasses} ${className}`}
      onClick={handleClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default DropdownMenuItem;
