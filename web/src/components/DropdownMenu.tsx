import React, { useState, useEffect, useRef } from 'react';

interface DropdownMenuProps {
  trigger: React.ReactElement<{ onClick?: React.MouseEventHandler }>;
  children: React.ReactNode;
  className?: string;
  align?: 'left' | 'right';
}

const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  children,
  className = '',
  align = 'right'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const alignmentClasses = align === 'left' ? 'left-0' : 'right-0';

  const originalOnClick = trigger.props.onClick;
  const triggerWithClick = React.cloneElement(trigger, {
    onClick: (e: React.MouseEvent) => {
      if (originalOnClick) {
        originalOnClick(e);
      }
      toggleMenu();
    }
  });

  return (
    <div className={`relative ${className}`} ref={menuRef}>
      {triggerWithClick}

      {isOpen && (
        <div className={`absolute top-full ${alignmentClasses} mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-[100]`}>
          <div className="py-1">
            {children}
          </div>
        </div>
      )}
    </div>
  );
};

export default DropdownMenu;
