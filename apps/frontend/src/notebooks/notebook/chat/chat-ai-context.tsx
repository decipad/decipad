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

type ChatAIContextProps = ComponentPropsWithoutRef<'div'>;

export const ChatAIContext: FC<ChatAIContextProps> = (props) => {
  const [deleteContextItem, aiContext] = useNotebookWithIdState(
    (s) => [s.deleteContextItem, s.aiContext] as const
  );

  return (
    <div className="flex flex-wrap gap-2 w-full" {...props}>
      {Array.from(aiContext.entries()).map(([key, value]) => (
        <Pill
          variant="secondary"
          key={key}
          title={value}
          onClose={() => deleteContextItem(key)}
        >
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>{key}</TooltipTrigger>
              <TooltipContent className="mx-2">
                <ScrollArea className="w-sm h-[300px] text-muted-foreground">
                  <MarkdownContent
                    className="w-sm"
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
      ))}
    </div>
  );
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
