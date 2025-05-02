import { FC, type ComponentPropsWithoutRef } from 'react';
import { Pill } from 'libs/ui/src/ui/pill';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from 'libs/ui/src/ui/tooltip';
import { ScrollArea, ScrollBar } from 'libs/ui/src/ui/scroll-area';
import { MarkdownContent } from 'libs/ui/src/ui/markdown-content';
import { css } from '@emotion/react';
import { cn } from 'libs/lib/utils';

type ChatAIContextProps = ComponentPropsWithoutRef<'div'>;

export const ChatAIContext: FC<ChatAIContextProps> = ({
  className,
  ...props
}) => {
  const [deleteContextItem, aiContext] = useNotebookWithIdState(
    (s) => [s.deleteContextItem, s.aiContext] as const
  );

  const entries = Array.from(aiContext.entries());
  return entries.length > 0 ? (
    <div className={cn('flex flex-wrap gap-2', className)} {...props}>
      {entries.map(([key, value]) => {
        let label: string = key;

        if (key === 'tool') {
          label = `Tool: ${value}`;
        }

        return (
          <Pill
            variant="secondary"
            key={key}
            title={value}
            onClose={() => deleteContextItem(key)}
          >
            <TooltipProvider>
              <Tooltip delayDuration={200}>
                <TooltipTrigger>{label}</TooltipTrigger>
                <TooltipContent className="mx-2">
                  <ScrollArea className="w-sm h-[300px] text-muted-foreground">
                    <MarkdownContent
                      className="w-sm flex flex-col justify-stretch gap-2"
                      css={tooltipMarkdownStyles}
                      id={key}
                      content={value}
                    />
                    <ScrollBar orientation="vertical" />
                  </ScrollArea>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </Pill>
        );
      })}
    </div>
  ) : null;
};

const tooltipMarkdownStyles = css`
  * {
    font-size: 10px;
  }
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    font-size: 12px;
  }
  hr {
    margin-top: 8px;
    margin-bottom: 16px;
  }
`;
