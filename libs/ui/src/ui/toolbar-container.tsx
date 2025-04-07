import React from 'react';
import { cn } from '../utils';

interface ToolbarContainerProps {
  children?: React.ReactNode;
  className?: string;
}

export const ToolbarContainer: React.FC<ToolbarContainerProps> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-background flex h-12 min-h-12 border-b border-border border-solid items-center px-3 relative z-10',
        className
      )}
    >
      {children}
    </div>
  );
};
