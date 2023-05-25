import { IntegrationTypes } from '@decipad/editor-types';
import { useWorker } from 'libs/editor-components/src/JavaScriptBlock/useWorker';
import { memo, useCallback } from 'react';

interface CodeIntegrationProps {
  id: string;
  varName: string;
  blockOptions: IntegrationTypes.CodeBlockIntegration;
}

export const CodeIntegration = memo(function CodeIntegration(
  props: CodeIntegrationProps
) {
  const worker = useWorker(
    useCallback((m) => console.log(m), []),
    useCallback((m) => console.log(m), [])
  );

  return (
    <button
      onClick={() => {
        worker?.execute('return 10 + 30');
      }}
    >
      Click me
    </button>
  );
});
