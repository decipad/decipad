import { FC, ReactNode } from 'react';
import { ErrorBoundary } from '@sentry/react';
import { MyElement, useTEditorRef } from '@decipad/editor-types';
import { ErrorBlock } from '@decipad/ui';
import { createRemoveNodes } from '@decipad/editor-ops';
import { findNodePath } from '@udecode/plate';

interface FallbackProps {
  error: Error;
  componentStack: string | null;
  element: MyElement;
  resetError: () => void;
}

const Fallback: FC<FallbackProps> = ({
  error,
  element,
  resetError,
}: FallbackProps) => {
  console.error(error);
  const editor = useTEditorRef();

  return (
    <ErrorBlock
      type={editor.undoManager?.canUndo?.() ? 'warning' : 'error'}
      onDelete={() => {
        const removeNodes = createRemoveNodes('BlockErrorBoundary');

        const path = findNodePath(editor, element);
        if (path) {
          removeNodes(editor, {
            at: [path[0]],
          });
          resetError();
        }
      }}
      onUndo={() => {
        editor.undo();
        resetError();
      }}
    />
  );
};

export function BlockErrorBoundary({
  children,
  element,
}: {
  children: ReactNode;
  element: MyElement;
}): ReturnType<FC> {
  return (
    <ErrorBoundary
      fallback={(props) => <Fallback {...props} element={element} />}
      showDialog={false}
    >
      {children}
    </ErrorBoundary>
  );
}
