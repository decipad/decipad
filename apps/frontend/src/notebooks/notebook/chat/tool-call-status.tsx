import { Check, X, Stop } from 'lucide-react';
import { cn, Loading } from '@decipad/ui';
import { ReactNode } from 'react';

interface ToolCallStatusProps {
  state: 'partial-call' | 'call' | 'result';
  successMessage: ReactNode;
  loadingMessage: ReactNode;
  className?: string;
  toolCallId: string;
  addToolResult: (params: { toolCallId: string; result: string }) => void;
}

export function ToolCallStatus({
  state,
  successMessage,
  loadingMessage,
  className = '',
  toolCallId,
  addToolResult,
}: ToolCallStatusProps) {
  const isLoading = state === 'call' || state === 'partial-call';

  const handleCancel = () => {
    addToolResult({ toolCallId, result: 'Cancelled by the user!' });
  };

  return (
    <div
      className={cn(
        'flex items-center gap-2 text-xs p-2 rounded-md bg-gray-50',
        className
      )}
    >
      {isLoading ? (
        <Loading className="min-w-4 size-4" />
      ) : (
        <Check className="min-w-4 size-4" />
      )}
      <div className="flex flex-col gap-1 flex-grow">
        {isLoading ? loadingMessage : successMessage}
      </div>
      {isLoading && (
        <button
          onClick={handleCancel}
          className="ml-auto p-1 rounded-full hover:bg-gray-200 transition-colors"
          aria-label="Cancel tool call"
        >
          <Stop className="size-4 text-gray-500" />
        </button>
      )}
    </div>
  );
}
