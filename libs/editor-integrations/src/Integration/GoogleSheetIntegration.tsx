import { IntegrationTypes } from '@decipad/editor-types';
import { tryImport } from '@decipad/import';
import { useComputer } from '@decipad/react-contexts';
import { FC, useEffect } from 'react';

export const GoogleSheetIntegration: FC<
  IntegrationTypes.IntegrationBlock<'gsheet'> & {
    element: IntegrationTypes.IntegrationBlock;
  }
> = ({ integrationType }) => {
  const computer = useComputer();

  useEffect(() => {
    const googleSheetImport = await tryImport({
      provider: 'gsheets',
      computer,
      url: new URL(integrationType.spreadsheetUrl),
      proxy: new URL(
        `${window.location.origin}/api/externaldatasources/${source.id}/data`
      ),
    });
  }, []);
};
