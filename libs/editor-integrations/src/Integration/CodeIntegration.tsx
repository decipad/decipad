import { IntegrationTypes } from '@decipad/editor-types';
import { useWorker } from 'libs/editor-components/src/JavaScriptBlock/useWorker';
import { FC, memo, useCallback, useEffect, useMemo } from 'react';

interface CodeIntegrationProps {
  id: string;
  varName: string;
  blockOptions: IntegrationTypes.CodeBlockIntegration;
}

export const CodeIntegration = memo(function CodeIntegration(
  props: CodeIntegrationProps
) {
  console.log('Render');
  console.log(props);
  return null;
});
