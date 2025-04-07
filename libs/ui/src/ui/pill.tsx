import { X } from 'lucide-react';
import { Badge, BadgeProps } from './badge';
import { Button } from './button';
import { cn } from '../utils/cn';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './tooltip';

export function Pill({
  children,
  onClose,
  className,
  title,
  ...props
}: {
  onClose?: () => void;
  title: string;
} & BadgeProps) {
  return (
    <Badge
      className={cn(
        'flex items-center gap-1 px-2',
        { 'pr-1 pl-2': onClose },
        className
      )}
      {...props}
    >
      {children}

      {onClose && (
        <Button
          variant="ghost"
          size="icon"
          className="h-3 w-3 p-0 hover:bg-transparent hover:text-muted-foreground"
          onClick={onClose}
        >
          <X className="h-2 w-2" />
        </Button>
      )}
    </Badge>
  );
}
