import { FC, ReactNode } from 'react';
import { ErrorBoundary } from '@sentry/react';
import { organisms } from '@decipad/ui';
import { useTEditorState } from '@decipad/editor-types';
import { removeNodes } from '@udecode/plate';

interface FallbackProps {
  error: Error;
  componentStack: string | null;
}

const Fallback: FC<FallbackProps> = ({ error }: FallbackProps) => {
  const editor = useTEditorState();

  return (
    <organisms.ErrorBlock
      type="error"
      onDelete={() => {
        removeNodes(editor, {
          at: [1, 0],
        });
      }}
    />
  );
};

export function BlockErrorBoundary({
  children,
}: {
  children: ReactNode;
}): ReturnType<FC> {
  return (
    <ErrorBoundary
      fallback={(props) => <Fallback {...props} />}
      showDialog={false}
    >
      {children}
    </ErrorBoundary>
  );
}
