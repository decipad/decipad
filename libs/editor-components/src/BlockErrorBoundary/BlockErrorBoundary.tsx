import { FC, ReactNode } from 'react';
import { ErrorBoundary } from '@sentry/react';
import { organisms } from '@decipad/ui';
import { MyElement, useTEditorRef } from '@decipad/editor-types';
import { findNodePath, getNodeString, removeNodes } from '@udecode/plate';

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

  const delPath = findNodePath(editor, element);
  if (delPath === undefined)
    return <organisms.ErrorBlock type="complete-error" />;

  return (
    <organisms.ErrorBlock
      type="warning"
      onDelete={() => {
        resetError();
        removeNodes(editor, {
          at: [delPath[0]],
        });
      }}
      onUndo={() => {
        editor.undo();
        console.log(editor.children);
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
  console.log(getNodeString(element));
  return (
    <ErrorBoundary
      fallback={(props) =>
        console.log(props) || <Fallback {...props} element={element} />
      }
      showDialog={false}
    >
      {children}
    </ErrorBoundary>
  );
}
