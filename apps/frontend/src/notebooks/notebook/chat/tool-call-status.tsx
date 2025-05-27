import { Check, OctagonX } from 'lucide-react';
import { cn, Loading } from '@decipad/ui';
import { ReactNode, useEffect, useState } from 'react';
import { Button } from 'libs/ui/src/ui/button';
import { Number as NumberIcon } from 'libs/ui/src/icons';
import { AnimatePresence, motion } from 'framer-motion';

interface ToolCallStatusProps {
  state: 'partial-call' | 'call' | 'result';
  successMessage: ReactNode;
  loadingMessage: ReactNode;
  className?: string;
  toolCallId: string;
  addToolResult: (params: { toolCallId: string; result: string }) => void;
  icon?: typeof Check | typeof NumberIcon;
  autoHide?: boolean;
  initialHide?: boolean;
}

export function ToolCallStatus({
  state,
  successMessage,
  loadingMessage,
  className = '',
  toolCallId,
  addToolResult,
  icon: Icon,
  autoHide = true,
  initialHide = false,
}: ToolCallStatusProps) {
  const isLoading = state === 'call' || state === 'partial-call';

  const [isHidden, setIsHidden] = useState(initialHide);

  const handleCancel = () => {
    addToolResult({ toolCallId, result: 'Cancelled by the user!' });
  };

  useEffect(() => {
    let timeout: NodeJS.Timeout;

    if (autoHide) {
      timeout = setTimeout(() => setIsHidden(true), 2000);
    }

    return () => clearTimeout(timeout);
  }, [autoHide, state, toolCallId]);

  return (
    <AnimatePresence>
      {!isHidden && (
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={
            state !== 'result'
              ? { y: 0, opacity: 1, scale: 1, marginTop: 0, marginBottom: 0 }
              : {
                  y: 0,
                  opacity: 1,
                  scale: 1,
                  // marginTop: -20,
                }
          }
          exit={{ y: -16, opacity: 0 }}
          className={cn(
            'relative z-10 flex items-center gap-2 text-xs py-2 px-3 rounded-md bg-gray-50 origin-top-left',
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
        </motion.div>
      )}
    </AnimatePresence>
  );
}
