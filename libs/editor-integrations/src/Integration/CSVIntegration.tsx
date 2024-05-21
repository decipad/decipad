import { IntegrationTypes } from '@decipad/editor-types';
import { ImportParams, tryImport } from '@decipad/import';
import { pushResultToComputer } from '@decipad/live-connect';
import { useComputer } from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate-common';
import { useCallback, useEffect } from 'react';

export const CSVIntegration: React.FC<
  IntegrationTypes.IntegrationBlock<'csv'> & {
    element: IntegrationTypes.IntegrationBlock;
  }
> = (props) => {
  const computer = useComputer();
  const varName = getNodeString(props.children[0]);

  const importResult = useCallback(async () => {
    const params: ImportParams = {
      provider: 'csv',
      computer,
      url: new URL(props.integrationType.csvUrl),
    };

    // TODO: use the worker to import the CSV
    const imported = await tryImport(params, { useFirstRowAsHeader: true });

    const csvResult = imported[0].result;
    if (csvResult == null) {
      throw new Error('Bruh');
    }

    pushResultToComputer(computer, props.id, varName, csvResult);
  }, [computer, props.id, props.integrationType.csvUrl, varName]);

  useEffect(() => {
    importResult();
  }, [importResult]);

  return null;
};
