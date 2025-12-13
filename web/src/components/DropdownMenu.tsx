import React, { useState, useEffect, useRef } from 'react';

interface DropdownMenuProps {
  trigger: React.ReactElement<{ onClick?: React.MouseEventHandler }>;
  children: React.ReactNode;
  className?: string;
  align?: 'left' | 'right';
  closeOnAction?: boolean;
}

const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  children,
  className = '',
  align = 'right',
  closeOnAction = true
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  const handleItemClick = () => {
    if (closeOnAction) {
      closeMenu();
    }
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

  // Clone children to add onAction prop
  const childrenWithAction = React.Children.map(children, (child) => {
    if (React.isValidElement(child)) {
      // Add onAction prop to any valid React element
      return React.cloneElement(child as React.ReactElement<any>, {
        onAction: handleItemClick,
      });
    }
    return child;
  });

  return (
    <div className={`relative ${className}`} ref={menuRef}>
      {triggerWithClick}

      {isOpen && (
        <div className={`absolute top-full ${alignmentClasses} mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-[100]`}>
          <div className="py-1">
            {childrenWithAction}
          </div>
        </div>
      )}
    </div>
  );
};

export default DropdownMenu;
