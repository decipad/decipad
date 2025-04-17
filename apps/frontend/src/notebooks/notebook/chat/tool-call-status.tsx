import { Check, OctagonX } from 'lucide-react';
import { cn, Loading } from '@decipad/ui';
import { ReactNode } from 'react';
import { Button } from 'libs/ui/src/ui/button';
import { Number as NumberIcon } from 'libs/ui/src/icons';

interface ToolCallStatusProps {
  state: 'partial-call' | 'call' | 'result';
  successMessage: ReactNode;
  loadingMessage: ReactNode;
  className?: string;
  toolCallId: string;
  addToolResult: (params: { toolCallId: string; result: string }) => void;
  icon?: typeof Check | typeof NumberIcon;
}

export function ToolCallStatus({
  state,
  successMessage,
  loadingMessage,
  className = '',
  toolCallId,
  addToolResult,
  icon: Icon,
}: ToolCallStatusProps) {
  const isLoading = state === 'call' || state === 'partial-call';

  const handleCancel = () => {
    addToolResult({ toolCallId, result: 'Cancelled by the user!' });
  };

  return (
    <div
      className={cn(
        'flex items-center gap-2 text-xs py-2 px-3 rounded-md bg-gray-50',
        className
      )}
    >
      {isLoading ? (
        Icon ? (
          <Icon className="min-w-4 size-4 animate-pulse" />
        ) : (
          <Loading className="min-w-4 size-4" />
        )
      ) : Icon ? (
        <Icon className="min-w-4 size-4" />
      ) : (
        <Check className="min-w-4 size-4" />
      )}

      <div
        className={cn('flex gap-1 items-center flex-grow flex-wrap', {
          'animate-pulse': isLoading,
        })}
      >
        {isLoading ? loadingMessage : successMessage}{' '}
        {isLoading && <Loading className="min-w-4 size-4" />}
      </div>

      {isLoading && (
        <Button
          onClick={handleCancel}
          aria-label="Cancel tool call"
          variant="ghost"
          size="iconSm"
        >
          <OctagonX className="size-4 text-gray-500" />
        </Button>
      )}
    </div>
  );
}
