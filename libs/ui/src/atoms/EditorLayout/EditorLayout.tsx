import { FC, forwardRef, ReactNode } from 'react';
import { slimBlockWidth } from '../../styles/editor-layout';

export const EditorLayout = forwardRef<HTMLDivElement, { children: ReactNode }>(
  ({ children }, ref): ReturnType<FC> => {
    return (
      <div
        ref={ref}
        style={{
          position: 'relative',
        }}
        css={{
          '.slate-SelectionArea': {
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: '30px',
          },

          '[data-slate-editor]': {
            width: '100%',
            maxWidth: slimBlockWidth,
            margin: '50px auto',
            zIndex: 1,
          },
        }}
        data-stop-animate-query
      >
        {children}
      </div>
    );
  }
);
