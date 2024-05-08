import type { IntegrationTypes } from '@decipad/editor-types';
import { materializeResult } from '@decipad/computer';
import { tryImport } from '@decipad/import';
import { pushResultToComputer } from '@decipad/live-connect';
import { useComputer } from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate-common';
import { useEffect, useCallback } from 'react';
import { useIntegrationOptions } from '../hooks';

export const GoogleSheetIntegration: React.FC<
  IntegrationTypes.IntegrationBlock<'gsheets'> & {
    element: IntegrationTypes.IntegrationBlock;
  }
> = ({ integrationType, id, children, latestResult }) => {
  const computer = useComputer();
  const varName = getNodeString(children[0]);

  const importResult = useCallback(
    async (rawResult: string | undefined): Promise<void> => {
      const googleSheetImport = await tryImport(
        {
          provider: 'gsheets',
          computer,
          url: new URL(integrationType.spreadsheetUrl),
          proxy: new URL(integrationType.externalDataLink),
        },
        {
          useRawResult: rawResult,
          externalDataLinkId: integrationType.externalDataLinkId,
        }
      );

      if (googleSheetImport.length !== 1) {
        throw new Error('not implemented yet. Multiple imported');
      }

      const importedResult = googleSheetImport[0];
      if (
        importedResult == null ||
        importedResult.rawResult == null ||
        importedResult.result == null
      ) {
        throw new Error('No result was imported');
      }

      const result = await materializeResult(importedResult.result);
      pushResultToComputer(computer, id, varName, result);
    },
    [
      computer,
      id,
      integrationType.externalDataLink,
      integrationType.externalDataLinkId,
      integrationType.spreadsheetUrl,
      varName,
    ]
  );

  useEffect(() => {
    importResult(latestResult);

    return () => {
      pushResultToComputer(computer, id, varName, undefined);
    };
  }, [computer, id, importResult, latestResult, varName]);

  useIntegrationOptions({
    onRefresh() {
      importResult(undefined);
    },
    onShowSource() {
      // todo
    },
    onDelete() {
      pushResultToComputer(computer, id, varName, undefined);
    },
  });

  return null;
};
